/**
 * Packages the theme as a ZIP that WordPress can install, from the committed files only.
 *
 * Development files (scripts, fixtures, tooling) are left out through the export-ignore rules of
 * .gitattributes, which also keep them out of the archives GitHub serves to `staticberg install-theme`.
 * The ZIP holds one folder, `berg-docs/`, as WordPress expects. Run it with `npm run package`.
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join( dirname( fileURLToPath( import.meta.url ) ), '..' );
const version = readFileSync( join( root, 'style.css' ), 'utf8' ).match( /^Version:\s*(\S+)/m )?.[ 1 ];
if ( ! version ) {
	throw new Error( 'style.css has no Version header.' );
}

// An uncommitted file would be silently missing from the package.
const dirty = execFileSync( 'git', [ 'status', '--porcelain' ], { cwd: root, encoding: 'utf8' } ).trim();
if ( dirty !== '' ) {
	throw new Error( `Commit or stash your changes first; the package is built from HEAD.\n${ dirty }` );
}

mkdirSync( join( root, 'dist' ), { recursive: true } );
const output = join( root, 'dist', `berg-docs-${ version }.zip` );
execFileSync( 'git', [ 'archive', '--format=zip', '--prefix=berg-docs/', '-o', output, 'HEAD' ], { cwd: root, stdio: 'inherit' } );
console.log( `Wrote ${ output }` );
