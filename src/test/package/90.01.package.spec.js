/**
 *  src/test/package/90.01.package.spec.js: grunt-check-outdated
 *
 *  Test of the packed plugin: 'grunt test_package' packs build/ into dist/
 *  and installs the tgz twice into an empty project below
 *  src/test/tmp/package/: with the current ("current") and with the lowest
 *  supported ("lowest") versions of the peer dependencies check-outdated and
 *  grunt. This test runs the plugin there through Grunt. It does not run
 *  with 'grunt test'.
 *
 *  Covers:
 *  - the installed plugin: tasks/tasks.js and lib/index.js
 *  - the peer dependencies: resolved inside the empty project, in the
 *    version of the stage
 *  - the README examples: the usage example (target 'always'), the option
 *    quiet from an environment variable (target 'quiet'), 'DRYRUN=true
 *    grunt check_outdated', the option dryrun that wins over DRYRUN (target
 *    'always' with NODRYRUN=true) and 'DRYRUN= grunt check_outdated'
 *  - the dry run by the option dryrun: it runs the check-outdated of the
 *    empty project with the flags of the options, but only prints the
 *    command line
 *  - an invalid option and a missing target, with their messages
 *
 *//*
 *  Issues:
 *  - #152 ci: test the packed plugin with the current and the lowest peer dependencies (test_package)
 *  - #156 feat: switch on dryrun with the environment variable DRYRUN
 *  - #272 test: compare the README examples with their tested copies
 *
 *  © 2021 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const fs                         = require( "fs"            );
const path                       = require( "path"          );
const { spawnSync }              = require( "child_process" );
const expect                     = require( "expect.js"     );
const { name, peerDependencies } = require( "../../../package.json" );

/**
 *  The directory of the empty projects, one per stage.
 *
 *  @type {string}
 */
const PACKAGEDIR  = path.resolve( __dirname, "../tmp/package" );

/**
 *  The files of the empty project: package.json, Gruntfile, the task
 *  configuration check_outdated.js and run.js.
 *
 *  @type {string}
 */
const TEMPLATEDIR = path.resolve( __dirname, "../templates/package" );

/**
 *  The output of check-outdated in the empty project, which has no
 *  dependencies: it shows that check-outdated ran.
 *
 *  @type {string}
 */
const UPTODATE    = "All dependencies are up-to-date.";

/**
 *  The start of the line that a dry run prints instead of running
 *  check-outdated.
 *
 *  @type {string}
 */
const WILLEXECUTE = ">> Will execute (stdio: 'inherit'): ";

/**
 *  Reads the version of a package below a node_modules directory. The
 *  package.json is read as a file: not every package exports it.
 *
 *  @param  {string} modules the node_modules directory
 *  @param  {string} peer    the name of the package
 *  @returns {string} the version of the package
 */
function versionOf( modules, peer ) {
  return JSON.parse( fs.readFileSync( path.join( modules, peer, "package.json" ), "utf8" )).version;
}

/**
 *  The expected version of a peer dependency per stage, as the task
 *  configuration call_npm installs it.
 *
 *  @type {Object<string, function(string): string>}
 */
const STAGES = {
  current: ( peer ) => versionOf( path.resolve( __dirname, "../../../node_modules" ), peer ),
  lowest:  ( peer ) => peerDependencies[ peer ].replace( /^>=/, "" )
};

/**
 *  Counts how often a text occurs in an output.
 *
 *  @param  {string} output the output
 *  @param  {string} text   the text to count
 *  @returns {number} the number of occurrences
 */
function count( output, text ) {
  return output.split( text ).length - 1;
}

/**
 *  Runs a target of the task check_outdated, or all targets, in an empty
 *  project.
 *
 *  The environment variables DRYRUN, QUIET, NODRYRUN and INVALID of the test
 *  run are not passed on; the caller sets them with 'vars'.
 *
 *  @param  {string} cwd    the directory of the empty project
 *  @param  {string} [target] the target of check_outdated; without it, all targets run
 *  @param  {Object<string, string>} [vars] environment variables for the run
 *  @returns {{status: number, output: string}} exit code and the output
 */
function runGrunt( cwd, target, vars = { }) {
  const env = { ...process.env };
  delete env.DRYRUN;
  delete env.QUIET;
  delete env.NODRYRUN;
  delete env.INVALID;
  Object.assign( env, vars );
  const result = spawnSync( process.execPath, [ "run.js", target ? `check_outdated:${ target }` : "check_outdated" ],
                            { cwd, env, encoding: "utf8" });
  return { status: result.status, output: `${ result.stdout }${ result.stderr }` };
}

for ( const [ stage, expected ] of Object.entries( STAGES )) {
  describe( `90.01.package.spec.js - Testing the packed plugin with the ${ stage } versions (#152)`, function() {
    this.timeout( 60000 );

    const cwd     = path.join( PACKAGEDIR, stage );
    const plugin  = path.join( cwd, "node_modules", name );
    const command = path.join( cwd, "node_modules", "check-outdated", "check-outdated.js" );

    before(() => { fs.cpSync( TEMPLATEDIR, cwd, { recursive: true }); });

    it( "Plugin should be installed with 'tasks/tasks.js' and 'lib/index.js' (#152)", () => {
      expect( fs.existsSync( path.join( plugin, "tasks", "tasks.js" ))).to.be( true );
      expect( fs.existsSync( path.join( plugin, "lib",   "index.js" ))).to.be( true );
    });

    for ( const peer of Object.keys( peerDependencies )) {
      it( `'${ peer }' should resolve inside the empty project, in version ${ expected( peer ) } (#152)`, () => {
        const file = require.resolve( peer, { paths: [ plugin ]});
        expect( file.startsWith( path.join( cwd, "node_modules", peer ) + path.sep )).to.be( true );
        expect( versionOf( path.join( cwd, "node_modules" ), peer )).to.be( expected( peer ));
      });
    }

    it( "Target 'always' (README, usage) should run check-outdated (#152)", () => {
      const result = runGrunt( cwd, "always" );
      expect( result.status ).to.be( 0 );
      expect( result.output ).to.contain( UPTODATE );
      expect( result.output ).not.to.contain( WILLEXECUTE );
    });

    // the README example 'DRYRUN=true grunt check_outdated': the dry run
    // shows the check-outdated of the empty project and the flags of the
    // usage example (target 'always'); the targets are 'always', 'quiet' and
    // 'dryrun'
    it( "'DRYRUN=true grunt check_outdated' should only print the command lines of all targets (#152, #156, #272)", () => {
      const result = runGrunt( cwd, undefined, { DRYRUN: "true" });
      expect( result.status ).to.be( 0 );
      expect( count( result.output, "Will execute" )).to.be( 3 );
      expect( result.output ).to.contain( `${ WILLEXECUTE }${ process.execPath } ${ command } ` +
                                          "--ignore-packages webpack --columns name,current,wanted,latest" );
      expect( result.output ).not.to.contain( UPTODATE );
    });

    // the README example 'DRYRUN= grunt check_outdated': an environment that
    // sets DRYRUN for another tool empties it for the Grunt run; only the
    // target 'dryrun' does not run check-outdated
    it( "'DRYRUN= grunt check_outdated' should run check-outdated for 'always' and 'quiet' (#152, #156, #272)", () => {
      const result = runGrunt( cwd, undefined, { DRYRUN: "" });
      expect( result.status ).to.be( 0 );
      expect( count( result.output, UPTODATE       )).to.be( 2 );
      expect( count( result.output, "Will execute" )).to.be( 1 );
    });

    it( "Target 'always' with 'dryrun: false' (README, dry run) and DRYRUN=true should run check-outdated (#152, #156)", () => {
      const result = runGrunt( cwd, "always", { NODRYRUN: "true", DRYRUN: "true" });
      expect( result.status ).to.be( 0 );
      expect( result.output ).to.contain( UPTODATE );
      expect( result.output ).not.to.contain( WILLEXECUTE );
    });

    it( "Target 'dryrun' should only print the command line (#152)", () => {
      const result = runGrunt( cwd, "dryrun" );
      expect( result.status ).to.be( 0 );
      expect( result.output ).to.contain( `${ WILLEXECUTE }${ process.execPath } ${ command } ` +
                                          "--columns name,current,wanted,latest" );
      expect( result.output ).not.to.contain( UPTODATE );
    });

    it( "Target 'quiet' (README, option values) should show the output of check-outdated without QUIET (#152)", () => {
      const result = runGrunt( cwd, "quiet" );
      expect( result.status ).to.be( 0 );
      expect( result.output ).to.contain( UPTODATE );
    });

    it( "Target 'quiet' (README, option values) should hide the output of check-outdated with QUIET=true (#152)", () => {
      const result = runGrunt( cwd, "quiet", { QUIET: "true" });
      expect( result.status ).to.be( 0 );
      expect( result.output ).not.to.contain( UPTODATE );
    });

    // the targets that must fail check the message as well: a task can also
    // fail for a reason that nobody expected
    it( "Target 'invalid' (option checkoutdated.depth: \"deep\") should fail with the reason (#152)", () => {
      const result = runGrunt( cwd, "invalid", { INVALID: "true" });
      expect( result.status ).not.to.be( 0 );
      expect( result.output ).to.contain( "Invalid value for option 'checkoutdated.depth': " +
                                          "expected a non-negative integer or false, got 'deep'" );
    });

    it( "Target 'missing' should fail with the message of Grunt (#152)", () => {
      const result = runGrunt( cwd, "missing" );
      expect( result.status ).not.to.be( 0 );
      expect( result.output ).to.contain( "Required config property \"check_outdated.missing\" missing" );
    });
  });
}
