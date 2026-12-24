/**
 *  src/test/lib/10.01.plugin.e2e.spec.js: grunt-check-outdated
 *
 *  End-to-end tests: run the task check_outdated in a Grunt process of its own,
 *  with the configurations of src/test/templates/e2e/Gruntfile.js (#112).
 *
 *  Focus:
 *  - Options of the task level and of the target level
 *  - The command line of every option
 *  - Several targets in one run
 *  - An invalid option fails the run, with and without --force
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

const { spawnSync } = require( "child_process" );
const path          = require( "path" );
const expect        = require( "expect.js" );

describe( "10.01.plugin.e2e.spec.js", function () {
  // every run starts a Grunt process; the first one may read from a cold file cache
  this.timeout( 60000 );

  const gruntbin  = require.resolve( "grunt/bin/grunt" );
  const gruntfile = path.resolve( __dirname, "../templates/e2e/Gruntfile.js" );
  const script    = require.resolve( "check-outdated/check-outdated.js" );
  const columns   = "--columns name,current,wanted,latest";

  /**
   *  Runs targets of the task check_outdated in a Grunt process of its own.
   *
   *  @param  {Array<string>} targets names of the targets, in the order to run
   *  @param  {...string}     flags   command line flags of Grunt
   *  @return {Object} `status` (exit code), `output` (stdout of Grunt) and
   *                   `commands` (the command lines the task printed)
   */
  function run( targets, ...flags ) {
    const args   = [ gruntbin, "--no-color", "--gruntfile", gruntfile, ...flags,
                     ...targets.map(( target ) => `check_outdated:${ target }` )];
    const result = spawnSync( process.execPath, args, { encoding: "utf8" });
    if ( result.error ) { throw result.error; }
    const commands = result.stdout.split( /\r?\n/ )
                                  .filter(( line ) => line.startsWith( ">> Will execute" ))
                                  .map((    line ) => line.slice( ">> ".length ));
    return { status: result.status, output: result.stdout, commands };
  }

  describe( "Testing the command line of valid configurations (#112)", function () {
    const node    = process.execPath;
    const TARGETS = [
      [ "tasklevel",    "should use the options of the task level",
        "inherit", `${ node } ${ script } --ignore-dev-dependencies ${ columns } --depth 3` ],
      [ "targetlevel",  "should add the options of the target level to those of the task level",
        "ignore",  `${ node } ${ script } --ignore-dev-dependencies ${ columns } --depth 3` ],
      [ "replaced",     "should replace 'checkoutdated' of the task level as a whole",
        "inherit", `${ node } ${ script } ${ columns } --global` ],
      [ "reset",        "should reset 'checkoutdated' of the task level to the defaults with null",
        "inherit", `${ node } ${ script } ${ columns }` ],
      [ "executables",  "should use 'node.exec', 'node.options' and 'checkoutdated.exec'",
        "inherit", `/some/where/node --no-warnings --trace-exit /some/where/check-outdated.js ${ columns }` ],
      [ "alloptions",   "should pass on every option of 'checkoutdated'",
        "inherit", `${ node } ${ script } --ignore-pre-releases --ignore-dev-dependencies ` +
                   "--ignore-resolution-dependencies --ignore-linked-packages " +
                   "--ignore-packages webpack,rollup --columns name,latest --depth 0 " +
                   "--types minor,reverted --min-age 14 --min-age-patch 7 " +
                   "--global --prefer-wanted --new-option 5" ]
    ];
    let   result;

    before( function () { result = run( TARGETS.map(([ target ]) => target )); });

    it( "should run all targets and end with exit code 0", function () {
        expect( result.status   ).to.be( 0 );
        expect( result.commands ).to.have.length( TARGETS.length );
    });
    TARGETS.forEach(([ target, label, stdio, command ], index ) => {
      it( `${ label } (target '${ target }')`, function () {
          expect( result.commands[ index ]).to.be( `Will execute (stdio: '${ stdio }'): ${ command }` );
      });
    });
  });
  describe( "Testing an invalid configuration (#112)", function () {
    const errmsg = "Invalid value for option 'checkoutdated.columns': expected a non-empty array of non-empty strings, got 'name'";

    it( "should log the invalid option, fail with exit code 3 and not run the next target", function () {
        const result = run([ "invalid", "reset" ]);
        expect( result.status   ).to.be( 3 );
        expect( result.output   ).to.contain( errmsg );
        expect( result.commands ).to.eql([ ]);
    });
    it( "should log the invalid option and run the next target with --force", function () {
        const result = run([ "invalid", "reset" ], "--force" );
        expect( result.status   ).to.be( 0 );
        expect( result.output   ).to.contain( errmsg );
        expect( result.commands ).to.eql([ `Will execute (stdio: 'inherit'): ${ process.execPath } ${ script } ${ columns }` ]);
    });
  });
});
