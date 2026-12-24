/**
 *  src/test/lib/00.01.initial.spec.js: grunt-check-outdated
 *
 *  Initial tests - to be run in advance to any other test.
 *
 *//*
 *  © 2021 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

// use nodes default assertions
const assert    = require( "assert" );
const constants = require( "./00.00.constants" );

// Root hooks: the environment variable DRYRUN switches on a dry run (#156). It is removed for the
// whole test run, so that no test depends on the shell that runs it, and restored afterwards.
let dryrunenv;
before( function () {
  dryrunenv = process.env.DRYRUN;
  delete process.env.DRYRUN;
});
after( function () {
  if ( dryrunenv === undefined ) { delete process.env.DRYRUN;      }
  else                           { process.env.DRYRUN = dryrunenv; }
});

describe( "00.01.initial.spec.js", function () {
  // mocha waits for the hook, so no test runs before the test environment is resolved (#64)
  before( function ( done ) {
    constants.env.then(() => { done(); })
                 .catch(( error ) => { done( error ); });
  });

  describe( "Testing for prerequisites.", function () {
    it( "Check for availability of assertion library 'expect.js'", function () {
        assert.doesNotThrow(() => {
           require( "expect.js" );
        }, undefined, "Missing assertion framework 'expect.js'" );
    });
    it( "Check for 'check-outdated'", function () {
        assert.doesNotThrow(() => {
           require( "check-outdated" );
        }, undefined, "Missing package 'check-outdated'" );
    });
    it( "The environment variable DRYRUN is not set while the tests run (#156)", function () {
        assert.strictEqual( process.env.DRYRUN, undefined );
    });
  });
  describe( "Testing the content of build/ (#76).", function () {
    const path     = require( "path" );
    const grunt    = require( "grunt" );
    const pkg      = require( "../../../package.json" );
    const copy     = require( "../../../.config/grunt/copy.js" );
    const config   = copy( grunt, { BUILDDIR: "build", DOCSDIR: "docs", TASKSDIR: "src/tasks" });
    const excluded = [ "AGENTS.md", "CODE_OF_CONDUCT.md" ];
    const internal = ( entry ) => entry === "AGENTS.md" || entry === "docs" || entry.startsWith( "docs/" );
    const always   = [ "package.json", "README.md", "LICENSE" ];

    /**
     *  Returns the paths, relative to build/, that copy:build writes.
     *
     *  @returns {Array<string>} the destination paths
     */
    function copiedPaths( ) {
      const paths = [ ];
      for ( const entry of config.build.files ) {
            const cwd   = entry.expand ? ( entry.cwd || "." ) : ".";
            const files = grunt.file.expand({ cwd, filter: entry.filter || "isFile" }, entry.src );
            for ( const file of files ) {
                  const name = entry.expand && entry.flatten ? path.basename( file ) : file;
                  paths.push( path.posix.relative( "build", path.posix.join( entry.dest, name )));
            }
      }
      return paths;
    }

    it( "copy:build copies something", function () {
        assert.ok( copiedPaths( ).length > 0, "copy:build copies nothing" );
    });
    it( "copy:build copies neither AGENTS.md nor CODE_OF_CONDUCT.md", function () {
        const copied = copiedPaths( ).filter(( file ) => excluded.includes( file ));
        assert.deepStrictEqual( copied, [ ], `Copied into build/: ${ copied.join( ", " )}` );
    });
    it( "'files' in package.json lists no contributor material (AGENTS.md, docs/) (#86)", function () {
        const listed = pkg.files.filter( internal );
        assert.deepStrictEqual( listed, [ ], `Listed in 'files' of package.json: ${ listed.join( ", " )}` );
    });
    it( "copy:build copies only what 'files' in package.json lists (#88)", function () {
        const unlisted = copiedPaths( ).filter(( file ) => {
              const top = file.split( "/" )[ 0 ];
              return !always.includes( top ) && !pkg.files.includes( top ) && !pkg.files.includes( file );
        });
        assert.deepStrictEqual( unlisted, [ ], `Copied into build/ but not listed in 'files': ${ unlisted.join( ", " )}` );
    });
    it( "copy:build copies no contributor material (AGENTS.md, docs/) (#86)", function () {
        const copied = copiedPaths( ).filter( internal );
        assert.deepStrictEqual( copied, [ ], `Copied into build/: ${ copied.join( ", " )}` );
    });
  });
  describe( "Testing the peer dependencies (#101, #142).", function () {
    const grunt    = require( "grunt" );
    const pkg      = require( "../../../package.json" );
    const jsonfile = require( "../../../.config/grunt/jsonfile.js" );
    const merge    = jsonfile( grunt, { BUILDDIR: "build" }).build.merge;

    it( "package.json declares check-outdated and grunt as peer dependencies, open upwards", function () {
        assert.deepStrictEqual( pkg.peerDependencies, { "check-outdated": ">=3.0.0", "grunt": ">=1.3.0" });
    });
    it( "check-outdated is a devDependency, not a dependency", function () {
        assert.strictEqual(( pkg.dependencies || { })[ "check-outdated" ], undefined );
        assert.strictEqual( typeof pkg.devDependencies[ "check-outdated" ], "string" );
    });
    it( "jsonfile:build keeps peerDependencies in build/package.json", function () {
        assert.ok( !Object.prototype.hasOwnProperty.call( merge, "peerDependencies" ),
                   "jsonfile:build removes peerDependencies" );
    });
    it( "jsonfile:build still removes scripts and devDependencies", function () {
        assert.ok( Object.prototype.hasOwnProperty.call( merge, "scripts" ));
        assert.strictEqual( merge.scripts, undefined );
        assert.ok( Object.prototype.hasOwnProperty.call( merge, "devDependencies" ));
        assert.strictEqual( merge.devDependencies, undefined );
    });
  });
});
