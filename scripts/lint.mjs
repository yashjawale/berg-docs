/**
 * Static checks for the theme: the files must be valid, consistent with each other, and keep the promises the
 * theme makes to the Staticberg plugin (see README.md, "The contract with the plugin").
 *
 * It needs no WordPress. Run it with `npm run lint`; it exits non-zero when any check fails.
 */

import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';

const root = join( dirname( fileURLToPath( import.meta.url ) ), '..' );
const failures = [];

/**
 * Records a failed check.
 *
 * @param {string} file    Theme-relative file the problem is in.
 * @param {string} message What is wrong.
 */
function fail( file, message ) {
	failures.push( `${ file }: ${ message }` );
}

/**
 * Reads a theme file as text.
 *
 * @param {string} path Theme-relative path.
 * @return {string} Contents.
 */
function read( path ) {
	return readFileSync( join( root, path ), 'utf8' );
}

/**
 * Lists the files below a theme directory, relative to the theme.
 *
 * @param {string} directory Theme-relative directory.
 * @return {string[]} Sorted file paths; empty when the directory does not exist.
 */
function list( directory ) {
	const absolute = join( root, directory );
	if ( ! existsSync( absolute ) ) {
		return [];
	}
	return readdirSync( absolute, { recursive: true } )
		.map( ( entry ) => join( directory, entry ) )
		.filter( ( entry ) => statSync( join( root, entry ) ).isFile() )
		.sort();
}

/**
 * Reads one header of a file's first comment, the way WordPress reads `style.css` and pattern headers.
 *
 * @param {string} source File contents.
 * @param {string} name   Header name such as `Slug`.
 * @return {string} Header value, or an empty string.
 */
function header( source, name ) {
	const match = source.slice( 0, 8192 ).match( new RegExp( `^[ \\t/*#@]*${ name }:(.*)$`, 'mi' ) );
	return match ? match[ 1 ].replace( /\s*\*\/.*/, '' ).trim() : '';
}

/**
 * Checks `theme.json` against the pinned WordPress 7.1 schema and the theme's own rules.
 *
 * @return {object|null} The parsed theme.json, or null when it cannot be read.
 */
function checkThemeJson() {
	let theme;
	try {
		theme = JSON.parse( read( 'theme.json' ) );
	} catch ( error ) {
		fail( 'theme.json', `is not valid JSON: ${ error.message }` );
		return null;
	}

	const schema = JSON.parse( read( 'schemas/theme-7.1.json' ) );
	// The schema uses keywords of its own (such as markdownDescription), so unknown ones are allowed.
	const ajv = new Ajv( { strict: false, allErrors: true } );
	const validate = ajv.compile( schema );
	if ( ! validate( theme ) ) {
		for ( const error of validate.errors.slice( 0, 20 ) ) {
			fail( 'theme.json', `${ error.instancePath || '/' } ${ error.message }` );
		}
	}

	if ( theme.$schema !== 'https://schemas.wp.org/wp/7.1/theme.json' ) {
		fail( 'theme.json', '$schema must be https://schemas.wp.org/wp/7.1/theme.json, the version the theme targets.' );
	}
	if ( theme.version !== 3 ) {
		fail( 'theme.json', '"version" must be 3, the version of the pinned schema.' );
	}

	// The alert keys are the contract with the plugin: it reads them as `--wp--custom--staticberg--alert--*`.
	const alert = theme.settings?.custom?.staticberg?.alert ?? {};
	for ( const key of [ 'note', 'tip', 'important', 'warning', 'caution', 'width' ] ) {
		if ( typeof alert[ key ] !== 'string' || alert[ key ] === '' ) {
			fail( 'theme.json', `settings.custom.staticberg.alert.${ key } is required.` );
		}
	}
	for ( const key of Object.keys( alert ) ) {
		if ( ! [ 'note', 'tip', 'important', 'warning', 'caution', 'width' ].includes( key ) ) {
			fail( 'theme.json', `settings.custom.staticberg.alert.${ key } is not a key the plugin reads.` );
		}
	}

	return theme;
}

/**
 * Splits block markup into its delimiters and checks that they nest and that their attributes are JSON.
 *
 * @param {string} file   Theme-relative path, for messages.
 * @param {string} markup Template, part, or pattern markup.
 * @return {{name: string, attributes: object, closing: boolean}[]} Block openers, in order.
 */
function checkBlockMarkup( file, markup ) {
	// A pattern's PHP is replaced first, because its output can sit inside a block's attributes.
	const source = markup.replace( /<\?php[\s\S]*?\?>/g, 'x' );
	const delimiter = /<!--\s+(\/)?wp:([a-z][a-z0-9-]*(?:\/[a-z][a-z0-9-]*)?)(?:\s+(\{[\s\S]*?\}))?\s+(\/)?-->/g;
	const stack = [];
	const blocks = [];
	for ( const match of source.matchAll( delimiter ) ) {
		const [ , closing, rawName, json, selfClosing ] = match;
		const name = rawName.includes( '/' ) ? rawName : `core/${ rawName }`;
		let attributes = {};
		if ( json ) {
			try {
				attributes = JSON.parse( json );
			} catch ( error ) {
				fail( file, `attributes of wp:${ rawName } are not valid JSON: ${ error.message }` );
			}
		}
		if ( closing ) {
			const open = stack.pop();
			if ( open !== name ) {
				fail( file, `</wp:${ rawName }> closes ${ open ?? 'nothing' }.` );
			}
			continue;
		}
		blocks.push( { name, attributes } );
		if ( ! selfClosing ) {
			stack.push( name );
		}
	}
	for ( const open of stack ) {
		fail( file, `wp:${ open } is never closed.` );
	}
	return blocks;
}

/**
 * Checks that every template, part, and pattern is valid and that everything they refer to exists.
 *
 * @param {object|null} theme Parsed theme.json.
 */
function checkTemplates( theme ) {
	const parts = new Set( list( 'parts' ).map( ( file ) => file.replace( /^parts\/|\.html$/g, '' ) ) );
	const patterns = new Map();
	for ( const file of list( 'patterns' ) ) {
		const slug = header( read( file ), 'Slug' );
		if ( slug === '' ) {
			fail( file, 'has no "Slug:" header.' );
		}
		patterns.set( slug, file );
	}

	if ( ! existsSync( join( root, 'templates/index.html' ) ) ) {
		fail( 'templates/index.html', 'is required: the plugin refuses a theme without it.' );
	}

	const files = [ ...list( 'templates' ), ...list( 'parts' ), ...list( 'patterns' ) ];
	for ( const file of files ) {
		if ( ! /\.(html|php)$/.test( file ) ) {
			fail( file, 'is not a template, part, or pattern file.' );
			continue;
		}
		const markup = read( file );
		for ( const block of checkBlockMarkup( file, markup ) ) {
			if ( block.name === 'core/template-part' && ! parts.has( block.attributes.slug ) ) {
				fail( file, `refers to the missing template part "${ block.attributes.slug }".` );
			}
			if ( block.name === 'core/pattern' && ! patterns.has( block.attributes.slug ) ) {
				fail( file, `refers to the missing pattern "${ block.attributes.slug }".` );
			}
			// A template cannot ask for a menu by name; a "ref" would point at a database ID.
			if ( block.name === 'core/navigation' && 'ref' in block.attributes ) {
				fail( file, 'a Navigation block must not set "ref"; the plugin shows its menu to blocks that name none.' );
			}
		}
	}

	for ( const part of theme?.templateParts ?? [] ) {
		if ( ! parts.has( part.name ) ) {
			fail( 'theme.json', `templateParts lists "${ part.name }", which has no file in parts/.` );
		}
	}
	for ( const part of parts ) {
		if ( ! ( theme?.templateParts ?? [] ).some( ( entry ) => entry.name === part ) ) {
			fail( 'theme.json', `parts/${ part }.html is not listed in templateParts.` );
		}
	}

	// The documentation template is the heart of the theme; the plugin needs a title and a content block.
	const doc = 'templates/single-staticberg_doc.html';
	if ( ! existsSync( join( root, doc ) ) ) {
		fail( doc, 'is required: it is the layout of documentation pages.' );
	} else {
		const names = checkBlockMarkup( doc, read( doc ) ).map( ( block ) => block.name );
		for ( const required of [ 'core/post-title', 'core/post-content' ] ) {
			if ( ! names.includes( required ) ) {
				fail( doc, `must contain ${ required } (the plugin removes a first heading that repeats the title).` );
			}
		}
		// The sidebar is a part, so the template alone may not name the navigation; check the parts it uses.
		const usesNavigation = names.includes( 'core/navigation' ) || read( doc ).includes( 'docs-sidebar' );
		if ( ! usesNavigation ) {
			fail( doc, 'must show the documentation menu with a Navigation block.' );
		}
	}
}

/**
 * Checks the promises about what the theme does not contain: scripts, dark mode, and its own alert styles.
 */
function checkPromises() {
	const shipped = [ 'style.css', 'theme.json', ...list( 'templates' ), ...list( 'parts' ), ...list( 'patterns' ) ];
	for ( const file of shipped ) {
		const text = read( file );
		if ( /prefers-color-scheme/i.test( text ) ) {
			fail( file, 'light mode only: it must not use prefers-color-scheme.' );
		}
		if ( /markdown-alert/.test( text ) ) {
			fail( file, 'alerts are themed through settings.custom.staticberg.alert only; do not style markdown-alert classes.' );
		}
		if ( /<script/i.test( text ) ) {
			fail( file, 'the theme must not contain scripts.' );
		}
	}
	for ( const forbidden of [ 'functions.php', 'styles', 'assets/js' ] ) {
		if ( existsSync( join( root, forbidden ) ) ) {
			fail( forbidden, 'must not exist: there is no theme PHP logic, no style variations (light mode only) and no JavaScript.' );
		}
	}
	for ( const file of list( '.' ).filter( ( entry ) => /\.(js|mjs|ts)$/.test( entry ) && ! /^(scripts|node_modules)\//.test( entry ) ) ) {
		fail( file, 'the theme must not ship JavaScript.' );
	}
}

/**
 * Checks `style.css`'s header against what the plugin and WordPress require.
 */
function checkStyleCss() {
	const css = read( 'style.css' );
	const expected = {
		'Theme Name': ( value ) => value !== '',
		'Requires at least': ( value ) => value === '7.1',
		'Requires PHP': ( value ) => value === '8.4',
		License: ( value ) => value === 'GPL-2.0-or-later',
		'Text Domain': ( value ) => value === 'berg-docs',
	};
	for ( const [ name, ok ] of Object.entries( expected ) ) {
		if ( ! ok( header( css, name ) ) ) {
			fail( 'style.css', `header "${ name }" is missing or wrong (got "${ header( css, name ) }").` );
		}
	}
	// The plugin rejects child themes.
	if ( header( css, 'Template' ) !== '' ) {
		fail( 'style.css', 'must not have a "Template:" header: Staticberg does not support child themes.' );
	}
}

/**
 * Checks that every translated string in a pattern uses this theme's text domain.
 */
function checkTextDomain() {
	for ( const file of list( 'patterns' ) ) {
		const calls = read( file ).matchAll( /\b(?:esc_html_x|esc_html__|esc_attr_x|esc_attr__|esc_html_e|esc_attr_e|_x|__|_e)\s*\(([^;]*?)\)/g );
		for ( const call of calls ) {
			if ( ! /'berg-docs'/.test( call[ 1 ] ) ) {
				fail( file, `a translation call does not use the "berg-docs" text domain: ${ call[ 0 ].slice( 0, 60 ) }` );
			}
		}
		if ( ! /^<\?php\s*\/\*\*/.test( read( file ) ) ) {
			fail( file, 'must start with a docblock.' );
		}
	}
}

const theme = checkThemeJson();
checkStyleCss();
checkTemplates( theme );
checkPromises();
checkTextDomain();

if ( failures.length > 0 ) {
	console.error( `${ failures.length } problem(s):\n` + failures.map( ( failure ) => `  - ${ failure }` ).join( '\n' ) );
	process.exit( 1 );
}
console.log( `Lint passed (${ relative( process.cwd(), root ) || '.' }).` );
