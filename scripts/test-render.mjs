/**
 * Render test: builds the showcase fixtures with this theme through the Staticberg plugin's `ci-build` and
 * checks the generated static sites.
 *
 * It needs Docker and a running wp-env site of a Staticberg checkout, and it WIPES that site, as the plugin's
 * own integration tests do (see scripts/build-site.sh). Point it at the checkout with STATICBERG_DIR
 * (default ../staticberg). Run it with `npm run test:render`.
 */

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join( dirname( fileURLToPath( import.meta.url ) ), '..' );
const plugin = process.env.STATICBERG_DIR ?? join( root, '..', 'staticberg' );
const scratch = mkdtempSync( join( tmpdir(), 'berg-docs-' ) );
const failures = [];

/**
 * Records a failed check unless the condition holds.
 *
 * @param {boolean} condition Expected to be true.
 * @param {string}  message   What was expected.
 */
function check( condition, message ) {
	if ( ! condition ) {
		failures.push( message );
	}
}

/**
 * Builds a fixture into a new directory with the plugin's `ci-build`.
 *
 * @param {string}   name        Name of the output directory.
 * @param {string}   destination Absolute URL the site is built for.
 * @param {string[]} extra       Extra arguments for build-site.sh.
 * @return {string} The output directory.
 */
function build( name, destination, extra = [] ) {
	const output = join( scratch, name );
	try {
		// The plugin warns about the links WordPress puts in every page's head (feeds, REST), which any theme has.
		// Its output is only shown when the build fails.
		execFileSync(
			join( root, 'scripts/build-site.sh' ),
			[ '--plugin', plugin, '--source', join( root, 'fixtures/showcase' ), '--destination', destination, '--output', output, ...extra ],
			{ stdio: 'pipe', encoding: 'utf8' }
		);
	} catch ( error ) {
		console.error( error.stdout, error.stderr );
		throw error;
	}
	return output;
}

/**
 * Reads a built page.
 *
 * @param {string} site Output directory.
 * @param {string} path Path of the page, such as `guide/installation/`.
 * @return {string} HTML, or an empty string (and a failure) when the page was not built.
 */
function page( site, path ) {
	const file = join( site, path, path.endsWith( '.html' ) ? '' : 'index.html' );
	check( existsSync( file ), `${ path } must be built.` );
	return existsSync( file ) ? readFileSync( file, 'utf8' ) : '';
}

/**
 * Lists every built HTML and CSS file.
 *
 * @param {string} directory Directory to walk.
 * @return {string[]} File paths.
 */
function files( directory ) {
	return readdirSync( directory, { recursive: true } )
		.map( ( entry ) => join( directory, entry ) )
		.filter( ( entry ) => statSync( entry ).isFile() && /\.(html|css)$/.test( entry ) );
}

/**
 * Checks what the documentation layout promises on a docs-only site.
 *
 * @param {string} site Output directory of the docs-only build.
 * @param {string} base Origin the site was built for.
 */
function checkDocs( site, base ) {
	const doc = page( site, 'guide/writing/markdown/' );
	check( doc.includes( '<aside class="wp-block-group docs-sidebar' ), 'A documentation page must use the sidebar layout (single-staticberg_doc).' );
	check( /<nav[^>]*docs-nav[^>]*>/.test( doc ), 'The sidebar must be a Navigation block.' );
	check( doc.includes( 'aria-current="page"' ) && doc.includes( 'current-menu-item' ), 'The sidebar must mark the current page.' );
	check( ( doc.match( /<h1[ >]/g ) ?? [] ).length === 1, 'A documentation page must have exactly one h1.' );
	check( doc.includes( 'wp-block-breadcrumbs' ), 'Breadcrumbs must be shown.' );
	check( doc.includes( 'wp-block-details docs-mobile-nav' ), 'The menu for small screens must be present.' );
	check( ! doc.includes( 'A hidden page' ), 'A page with visibility: hidden must stay out of the menu.' );
	check( doc.includes( 'class="wp-block-table"' ) && doc.includes( 'wp-block-code' ), 'The Markdown tables and code must be core blocks.' );
	check( ! /<script[^>]+src=[^>]*theme/i.test( doc ), 'The theme must not load scripts.' );

	// The plugin colors alerts from these properties, which only exist when theme.json sets them.
	const alerts = page( site, 'guide/installation/' );
	for ( const kind of [ 'note', 'tip', 'important', 'warning', 'caution' ] ) {
		check( alerts.includes( `--wp--custom--staticberg--alert--${ kind }:` ), `The alert color for ${ kind } must reach the page.` );
		check( alerts.includes( `markdown-alert-${ kind }` ), `The ${ kind } alert must be rendered.` );
	}
	check( alerts.includes( '--wp--custom--staticberg--alert--width: 5px' ), 'The alert border width must reach the page.' );

	const notFound = page( site, '404.html' );
	check( notFound.includes( 'Page not found' ), 'The 404 page must use the theme.' );

	// Nothing may be fetched from, or sent to, another site, except the credit link.
	for ( const file of files( site ) ) {
		const text = readFileSync( file, 'utf8' );
		for ( const match of text.matchAll( /\b(?:src|href)=["'](https?:\/\/[^"']+)["']/g ) ) {
			const url = match[ 1 ];
			const allowed = url.startsWith( base ) || url === 'https://github.com/yashjawale/staticberg';
			check( allowed, `${ file } loads or links to ${ url }.` );
		}
	}
	const styles = doc.match( /<style id="global-styles-inline-css">([\s\S]*?)<\/style>/ )?.[ 1 ] ?? '';
	check( styles !== '', 'The global styles must be inline in the page.' );
	check( ! /prefers-color-scheme/.test( styles ), 'The theme must not ship dark mode rules.' );
}

/**
 * Checks the theme on a site that has a blog and pages beside the documentation.
 *
 * @param {string} site Output directory of the mixed build.
 */
function checkMixed( site ) {
	check( page( site, '' ).includes( 'Build things quickly' ), 'The front page of the mixed site must render.' );
	const blog = page( site, 'blog/' );
	check( blog.includes( 'Release notes 3' ) && blog.includes( 'wp-block-query-pagination' ), 'The posts page must list posts and paginate.' );
	const post = page( site, 'post-3/' );
	check( post.includes( 'Release notes 3' ) && post.includes( 'wp-block-code' ), 'A post must render with its blocks.' );
	check( ! post.includes( '<aside class="wp-block-group docs-sidebar' ), 'A post must not use the documentation layout.' );
	const doc = page( site, 'guide/installation/' );
	check( doc.includes( '<aside class="wp-block-group docs-sidebar' ) && /wp-block-page-list/.test( doc ), 'Documentation must still use the sidebar, and the header must list the pages of the site.' );
}

try {
	const docs = build( 'docs', 'http://127.0.0.1:8765/' );
	checkDocs( docs, 'http://127.0.0.1:8765/' );
	// A project-path destination: every address must stay below it, which ci-build already validates.
	const project = build( 'project', 'https://example.org/project/' );
	check( page( project, 'guide/installation/' ).includes( 'https://example.org/project/guide/' ), 'Links in the sidebar must keep the project path.' );
	const mixed = build( 'mixed', 'http://127.0.0.1:8766/', [ '--mixed' ] );
	checkMixed( mixed );
} finally {
	rmSync( scratch, { recursive: true, force: true } );
}

if ( failures.length > 0 ) {
	console.error( `${ failures.length } problem(s):\n` + failures.map( ( failure ) => `  - ${ failure }` ).join( '\n' ) );
	process.exit( 1 );
}
console.log( 'Render test passed.' );
