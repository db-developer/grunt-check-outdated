/**
 *  src/test/lib/02.00.options.checkoutdated.spec.js: grunt-check-outdated
 *
 *  Tests for lib/options/checkoutdated.js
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

const util      = require( "util" );
const expect    = require( "expect.js" );
const constants = require( "./00.00.constants" );

describe( "02.00.options.checkoutdated.spec.js", function () {
  let env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#64)
  before( function ( done ) {
    constants.env.then(( value ) => { env = value; done(); })
                 .catch(( error ) => { done( error ); });
  });

  const chkoutdt = require( "../../lib/options/checkoutdated" );

  // runs 'fn' with the environment variable DRYRUN set to 'value' ('undefined': not set) (#156)
  function withDryrunEnv( value, fn ) {
    const original = process.env.DRYRUN;
    if ( value === undefined ) { delete process.env.DRYRUN;  }
    else                       { process.env.DRYRUN = value; }
    try     { return fn(); }
    finally {
      if ( original === undefined ) { delete process.env.DRYRUN;     }
      else                          { process.env.DRYRUN = original; }
    }
  }

  describe( "Testing exports of module 'options/checkoutdated'", function () {
    it( "Function 'getDryrun' should exist (#156)", function () {
        expect( chkoutdt.getDryrun      ).not.to.be( undefined  );
        expect( chkoutdt.getDryrun      ).not.to.be( null       );
        expect( chkoutdt.getDryrun      ).to.be.a(   "function" );
    });
    it( "Function 'getCheckOutdatedPath' should exist", function () {
        expect( chkoutdt.getCheckOutdatedPath ).not.to.be( undefined  );
        expect( chkoutdt.getCheckOutdatedPath ).not.to.be( null       );
        expect( chkoutdt.getCheckOutdatedPath ).to.be.a(   "function" );
    });
    it( "Function 'getOptions' should exist", function () {
        expect( chkoutdt.getOptions     ).not.to.be( undefined  );
        expect( chkoutdt.getOptions     ).not.to.be( null       );
        expect( chkoutdt.getOptions     ).to.be.a(   "function" );
    });
    it( "Function 'getTaskOptions' should exist", function () {
        expect( chkoutdt.getTaskOptions ).not.to.be( undefined  );
        expect( chkoutdt.getTaskOptions ).not.to.be( null       );
        expect( chkoutdt.getTaskOptions ).to.be.a(   "function" );
    });
    it( "Function 'toArgs' should exist", function () {
        expect( chkoutdt.toArgs         ).not.to.be( undefined  );
        expect( chkoutdt.toArgs         ).not.to.be( null       );
        expect( chkoutdt.toArgs         ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'getCheckOutdatedPath' of module 'options/checkoutdated'", function () {
    it( "should be callable without parameters", function () {
        expect(() => { chkoutdt.getCheckOutdatedPath(); }).not.to.throwException();
    });
    it( "should return a path {string}", function () {
        const value = chkoutdt.getCheckOutdatedPath();
        expect( value ).to.be.a( "string" );
    });
    // #110: a missing check-outdated ends with a message that says what to do
    [ undefined, null ].forEach(( resolve ) => {
      it( `should return the path of the installed check-outdated if 'resolve' is ${ resolve } (#110)`, function () {
          expect( chkoutdt.getCheckOutdatedPath( resolve )).to.be( require.resolve( "check-outdated/check-outdated.js" ));
      });
    });
    it( "should pass the module path to 'resolve' and return its result (#110)", function () {
        const calls = [ ];
        const value = chkoutdt.getCheckOutdatedPath(( id ) => { calls.push( id ); return "/some/where/check-outdated.js"; });
        expect( value ).to.be( "/some/where/check-outdated.js" );
        expect( calls ).to.eql([ "check-outdated/check-outdated.js" ]);
    });
    [ "MODULE_NOT_FOUND", "ERR_PACKAGE_PATH_NOT_EXPORTED" ].forEach(( code ) => {
      it( `should throw an error with message and cause if 'resolve' fails with ${ code } (#110)`, function () {
          const cause = Object.assign( new Error( "resolve failed" ), { code });
          expect(() => { chkoutdt.getCheckOutdatedPath(() => { throw cause; }); }).to.throwException(( error ) => {
            expect( error         ).to.be.an( Error );
            expect( error.message ).to.be( `Cannot resolve the peer dependency 'check-outdated' (${ code }). ` +
                                           "Please run: \"npm install --save-dev check-outdated\"" );
            expect( error.cause   ).to.be( cause );
          });
      });
    });
  });
  describe( "Testing 'toArgs' without an installed check-outdated (#110)", function () {
    const missing  = new Error( "check-outdated is missing" );
    const original = chkoutdt.getCheckOutdatedPath;

    before( function () { chkoutdt.getCheckOutdatedPath = () => { throw missing; }; });
    after( function () { chkoutdt.getCheckOutdatedPath = original; });

    it( "should throw the error of 'getCheckOutdatedPath' (#159)", function () {
        expect(() => { chkoutdt.toArgs( env.grunt, { options: () => ({ }) }); }).to.throwException(( error ) => {
          expect( error ).to.be( missing );
        });
    });
    it( "should not look for check-outdated if 'checkoutdated.exec' is set", function () {
        const exec  = "/some/where/check-outdated.js";
        const value = chkoutdt.toArgs( env.grunt, { options: () => ({ checkoutdated: { exec }}) });
        expect( value.args[ 0 ]).to.be( exec );
    });
  });
  describe( "Testing 'toArgs' with missing options (#111)", function () {
    [ undefined, null ].forEach(( value ) => {
      it( `should use the options of the task if 'options' is ${ value }`, function () {
          const task   = { options: () => ({ checkoutdated: { global: true }}) };
          const result = chkoutdt.toArgs( env.grunt, task, value );
          expect( result.args ).to.contain( "--global" );
      });
      it( `should throw a TypeError if 'options' is missing and the task has the options ${ value }`, function () {
          expect(() => { chkoutdt.toArgs( env.grunt, { options: () => value }); }).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
          });
      });
      it( `should throw a TypeError if 'getTaskOptions' returns ${ value }`, function () {
          const original = chkoutdt.getTaskOptions;
          chkoutdt.getTaskOptions = () => value;
          try {
            expect(() => { chkoutdt.toArgs( env.grunt, env.task ); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
            });
          }
          finally { chkoutdt.getTaskOptions = original; }
      });
    });
    it( "should throw a TypeError if 'options' is missing and the task has no function 'options'", function () {
        expect(() => { chkoutdt.toArgs( env.grunt, { }); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should throw a TypeError if 'options' is no result of 'getTaskOptions'", function () {
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, { }); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
  });
  describe( "Testing function 'getDryrun' of module 'options/checkoutdated' (#156)", function () {
    const MSG_OPTION     = "Invalid value for option 'dryrun': expected true or false, got";
    const MSG_ENV        = "Invalid value for environment variable 'DRYRUN': expected \"true\" or \"false\", got";
    // option values that count as not set, and invalid option values
    const UNSET_OPTION   = [ undefined, null ];
    const INVALID_OPTION = [ "true", "false", "", 0, 1, { }, [ ], new Boolean( true ) ];
    // values of DRYRUN that count as not set, and invalid values of DRYRUN
    const UNSET_ENV      = [ undefined, "" ];
    const INVALID_ENV    = [ "1", "0", "yes", "no", "TRUE", "False", " true" ];

    // expects 'fn' to throw a TypeError with message 'errmsg'
    function expectTypeError( fn, errmsg ) {
      expect( fn ).to.throwException(( error ) => {
        expect( error ).to.be.a( TypeError );
        expect( error.message ).to.be( errmsg );
      });
    }

    [ ...UNSET_ENV, "true", "false", ...INVALID_ENV ].forEach(( envvalue ) => {
      [ true, false ].forEach(( value ) => {
        it( `should return ${ value } for option ${ value } and DRYRUN ${ util.inspect( envvalue )}`, function () {
            expect( withDryrunEnv( envvalue, () => chkoutdt.getDryrun( value ))).to.be( value );
        });
      });
      INVALID_OPTION.forEach(( value ) => {
        it( `should throw for option ${ util.inspect( value )} and DRYRUN ${ util.inspect( envvalue )}`, function () {
            expectTypeError(() => { withDryrunEnv( envvalue, () => chkoutdt.getDryrun( value )); },
                            `${ MSG_OPTION } ${ util.inspect( value )}` );
        });
      });
    });
    UNSET_OPTION.forEach(( value ) => {
      UNSET_ENV.forEach(( envvalue ) => {
        it( `should return the default false for option ${ value } and DRYRUN ${ util.inspect( envvalue )}`, function () {
            expect( withDryrunEnv( envvalue, () => chkoutdt.getDryrun( value ))).to.be( false );
        });
      });
      it( `should return true for option ${ value } and DRYRUN "true"`, function () {
          expect( withDryrunEnv( "true", () => chkoutdt.getDryrun( value ))).to.be( true );
      });
      it( `should return false for option ${ value } and DRYRUN "false"`, function () {
          expect( withDryrunEnv( "false", () => chkoutdt.getDryrun( value ))).to.be( false );
      });
      INVALID_ENV.forEach(( envvalue ) => {
        it( `should throw for option ${ value } and DRYRUN ${ util.inspect( envvalue )}`, function () {
            expectTypeError(() => { withDryrunEnv( envvalue, () => chkoutdt.getDryrun( value )); },
                            `${ MSG_ENV } ${ util.inspect( envvalue )}` );
        });
      });
    });
    it( "should be callable without parameter and return the default false without DRYRUN", function () {
        expect( withDryrunEnv( undefined, () => chkoutdt.getDryrun())).to.be( false );
    });
  });
  describe( "Testing 'getTaskOptions' and 'toArgs' with the environment variable DRYRUN (#156)", function () {
    it( "should switch on the dry run if 'dryrun' is not set and DRYRUN is \"true\"", function () {
        const task = { options: () => ({ }) };
        expect( withDryrunEnv( "true", () => chkoutdt.getTaskOptions( task ).dryrun )).to.be( true );
    });
    it( "should let the option 'dryrun' false win over DRYRUN \"true\"", function () {
        const task = { options: () => ({ dryrun: false }) };
        expect( withDryrunEnv( "true", () => chkoutdt.getTaskOptions( task ).dryrun )).to.be( false );
    });
    it( "should let a target reset 'dryrun' with null, so that DRYRUN decides", function () {
        const task = { options: () => ({ dryrun: null }) };
        expect( withDryrunEnv( "true", () => chkoutdt.getTaskOptions( task ).dryrun )).to.be( true );
    });
    it( "should make 'toArgs' throw for an invalid DRYRUN before it builds any argument", function () {
        const task = { options: () => ({ }) };
        expect(() => { withDryrunEnv( "yes", () => chkoutdt.toArgs( env.grunt, task )); }).to.throwException(( error ) => {
          expect( error         ).to.be.a( TypeError );
          expect( error.message ).to.be( "Invalid value for environment variable 'DRYRUN': expected \"true\" or \"false\", got 'yes'" );
        });
    });
  });
  describe( "Testing function 'getOptions' of module 'options/checkoutdated'", function () {
    it( "should be callable without parameters", function () {
        expect(() => { chkoutdt.getOptions(); }).not.to.throwException();
    });
    describe( "should return a value which", function () {
      const value = chkoutdt.getOptions();
      it( "should be of type object", function () {
          expect( value ).to.be.an( "object" );
      });
    });
  });
  // #30: defaults of the options for the flags of check-outdated 3.0
  describe( "Testing function 'getChkOutdatedOptions' of module 'options/checkoutdated'", function () {
    it( "should return the defaults 'types' [ ], 'minage' false and 'minagepatch' false", function () {
        const value = chkoutdt.getChkOutdatedOptions();
        expect( value.types       ).to.eql( [ ] );
        expect( value.minage      ).to.be( false );
        expect( value.minagepatch ).to.be( false );
    });
  });
  describe( "Testing function 'getChkOutdatedIgnoreOptions' of module 'options/checkoutdated'", function () {
    it( "should return the defaults 'resolutiondependencies' false and 'linkedpackages' false", function () {
        const value = chkoutdt.getChkOutdatedIgnoreOptions();
        expect( value.resolutiondependencies ).to.be( false );
        expect( value.linkedpackages         ).to.be( false );
    });
  });
  describe( "Testing function 'getTaskOptions' of module 'options/checkoutdated'", function () {
    it( "should not be callable without parameters", function () {
        const errmsg = "Cannot read properties of undefined (reading 'options')";
        expect(() => { chkoutdt.getTaskOptions(); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
          expect( error.message ).to.be( errmsg );
        });
    });
    it( "should be callable with parameter 'task' {grunt.task}", function () {
        expect(() => { chkoutdt.getTaskOptions( env.task ); }).not.to.throwException();
    });
    describe( "should return a value which", function () {
      let value;

      before( function () { value = chkoutdt.getTaskOptions( env.task ); });
      // console.log( env.task.data )
      it( "should be of type object", function () {
          expect( value ).to.be.an( "object" );
      });
      it( "should provide property 'cwd'", function () {
          expect( value.cwd ).not.to.be( undefined );
          expect( value.cwd ).not.to.be( null );
          expect( value.cwd === process.cwd()).to.be.ok();
      });
    });
    // #96: a target without the option 'checkoutdated' runs with all defaults
    [[ "not set", { }],
     [ "undefined", { checkoutdated: undefined }],
     [ "null",      { checkoutdated: null      }]].forEach(([ label, taskopts ]) => {
      describe( `should return the defaults if 'checkoutdated' is ${ label } (#96)`, function () {
        const task = { options: () => taskopts };

        it( "with the default 'checkoutdated' options", function () {
            const value = chkoutdt.getTaskOptions( task );
            const ignore = chkoutdt.getChkOutdatedIgnoreOptions();
            expect( value.checkoutdated ).to.eql({ ...chkoutdt.getChkOutdatedOptions(), ignore });
        });
        it( "and 'toArgs' returns the default arguments", function () {
            const value = chkoutdt.toArgs( env.grunt, task );
            expect( value.args.slice( 1 )).to.eql([ "--columns", "name,current,wanted,latest" ]);
        });
      });
    });
    // #97: the options 'node.exec' and 'node.options' are taken over
    describe( "should take over the option 'node' (#97)", function () {
      const node = { exec: "/some/where/node", options: [ "--inspect", "--trace-warnings" ]};
      const task = { options: () => ({ node }) };

      it( "with 'node.exec' and 'node.options'", function () {
          const value = chkoutdt.getTaskOptions( task );
          expect( value.node ).to.eql( node );
      });
      it( "and 'toArgs' returns 'node.exec' and 'node.options' before the path of check-outdated", function () {
          const value = chkoutdt.toArgs( env.grunt, task );
          expect( value.opts.node.exec ).to.be( node.exec );
          expect( value.args.slice( 0, 3 )).to.eql([ ...node.options, chkoutdt.getCheckOutdatedPath() ]);
      });
      it( "and does not change the input", function () {
          chkoutdt.toArgs( env.grunt, task );
          expect( node ).to.eql({ exec: "/some/where/node", options: [ "--inspect", "--trace-warnings" ]});
      });
    });
    [[ "not set", { }],
     [ "undefined", { node: undefined }],
     [ "null",      { node: null      }]].forEach(([ label, taskopts ]) => {
      it( `should run 'process.execPath' without node options if 'node' is ${ label } (#97)`, function () {
          const task  = { options: () => taskopts };
          const value = chkoutdt.toArgs( env.grunt, task );
          expect( value.opts.node.exec ).to.be( process.execPath );
          expect( value.args[ 0 ]).to.be( chkoutdt.getCheckOutdatedPath());
      });
    });
  });
  describe( "Testing function 'toArgs' of module 'options/checkoutdated'", function () {
    // toArgs is synchronous: it returns { args, opts } or throws (#159)
    const errmsggrunt = "checkoutdated.js - Function 'toArgs': missing parameter 'grunt'.";
    const errmsgtask  = "checkoutdated.js - Function 'toArgs': missing parameter 'task'.";

    [ undefined, null ].forEach(( value ) => {
      it( `should throw if parameter 'grunt' is ${ value } (#159)`, function () {
          expect(() => { chkoutdt.toArgs( value, env.task ); }).to.throwException(( error ) => {
            expect( error         ).to.be.an( Error );
            expect( error.message ).to.be( errmsggrunt );
          });
      });
      it( `should throw if parameter 'task' is ${ value } (#159)`, function () {
          expect(() => { chkoutdt.toArgs( env.grunt, value ); }).to.throwException(( error ) => {
            expect( error         ).to.be.an( Error );
            expect( error.message ).to.be( errmsgtask );
          });
      });
    });
    it( "should return { args, opts } directly, not a Promise (#159)", function () {
        const value = chkoutdt.toArgs( env.grunt, env.task );
        expect( value      ).not.to.be.a( Promise );
        expect( value      ).to.be.an( "object" );
        expect( value.args ).to.be.an( "array" );
        expect( value.opts ).to.be.an( "object" );
    });
    it( "should throw the TypeError of 'getTaskOptions' for an invalid option value (#159)", function () {
        const task = { options: () => ({ dryrun: "yes" }) };
        expect(() => { chkoutdt.toArgs( env.grunt, task ); }).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and return an object", function () {
        const value = chkoutdt.toArgs( env.grunt, env.task );
        expect( value ).to.be.an( "object" );
    });
    /** *******************************************************************************************
     *
     *  Test options...
     *
     */// *****************************************************************************************
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object", function () {
        const options = chkoutdt.getTaskOptions( env.task );
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.cwd === `${ process.cwd()} ...`)", function () {
        const options = chkoutdt.getTaskOptions( env.task );
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.cwd.startsWith( process.cwd())).to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.dryrun === false)", function () {
        const options = chkoutdt.getTaskOptions( env.task );
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.dryrun === false ).to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.node.exec = '/some/where' )", function () {
        const arg     = "/some/where";
        const options = chkoutdt.getTaskOptions( env.task );
              options.node.exec = arg;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.node.exec === arg ).to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.node.options = [ 'fun' ])", function () {
        const arg     = "fun";
        const options = chkoutdt.getTaskOptions( env.task );
              options.node.options = [ arg ];
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.args.includes( arg )).to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.exec = '/some/path')", function () {
        const arg     = "/some/path/to/check-outdated";
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.exec = arg;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.checkoutdated.exec === arg ).to.be.ok();
        expect( value.args.includes( arg )).to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.ignore.prereleases = true)", function () {
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.ignore.prereleases = true;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.args.includes( "--ignore-pre-releases" )).to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.ignore.devdependencies  = true)", function () {
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.ignore.devdependencies  = true;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.args.includes( "--ignore-dev-dependencies" )).to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.ignore.packages = [ ])", function () {
        const arg     = [ ];
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.ignore.packages = arg;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.checkoutdated.ignore.packages === arg ).to.be.ok();
        expect( value.args.includes( "--ignore-packages" )).not.to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.ignore.packages = [ 'some-package' ])", function () {
        const pkg     = "some-package";
        const arg     = [ pkg ];
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.ignore.packages = arg;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.checkoutdated.ignore.packages === arg ).to.be.ok();
        expect( value.args.includes( pkg )).to.be.ok();
        expect( value.args.includes( "--ignore-packages" )).to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.ignore.packages = 'fun')", function () {
        const arg     = "fun";
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.ignore.packages = arg;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.checkoutdated.ignore.packages === arg ).to.be.ok();
        expect( value.args.includes( "--ignore-packages" )).not.to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.ignore = undefined)", function () {
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.ignore = undefined;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.checkoutdated.ignore === undefined ).to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.columns = [ 'example' ])", function () {
        const arg     = "example";
        const columns = [ arg ];
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.columns  = columns;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.checkoutdated.columns === columns ).to.be.ok();
        expect( value.args.includes( "--columns" )).to.be.ok();
        expect( value.args.includes( arg )).to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.columns = undefined)", function () {
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.columns  = undefined;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.checkoutdated.columns === undefined ).to.be.ok();
        expect( value.args.includes( "--columns" )).not.to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.depth = 5)", function () {
        const arg     = 5;
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.depth  = arg;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.checkoutdated.depth === arg ).to.be.ok();
        expect( value.args.includes( "--depth" )).to.be.ok();
        expect( value.args.includes( arg )).to.be.ok();
    });
    // #26: called directly with options that do not come from getTaskOptions,
    //      toArgs passes every value except false, undefined and null on
    //      unchanged; getTaskOptions rejects -1 (#98).
    [ 0, -1 ].forEach(( arg ) => {
      it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.depth = ${ arg })`, function () {
          const options = chkoutdt.getTaskOptions( env.task );
                options.checkoutdated.depth  = arg;
          const value   = chkoutdt.toArgs( env.grunt, env.task, options );
          const index   = value.args.indexOf( "--depth" );
          expect( index ).to.be.greaterThan( -1 );
          expect( value.args[ index + 1 ]).to.be( arg );
      });
    });
    [ false, undefined, null ].forEach(( arg ) => {
      it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object without '--depth' (options.checkoutdated.depth = ${ arg })`, function () {
          const options = chkoutdt.getTaskOptions( env.task );
                options.checkoutdated.depth  = arg;
          const value   = chkoutdt.toArgs( env.grunt, env.task, options );
          expect( value.args.includes( "--depth" )).not.to.be.ok();
      });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.global = true)", function () {
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.global  = true;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.checkoutdated.global === true ).to.be.ok();
        expect( value.args.includes( "--global" )).to.be.ok();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.preferwanted = true)", function () {
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.preferwanted = true;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.checkoutdated.preferwanted === true ).to.be.ok();
        expect( value.args.includes( "--prefer-wanted" )).to.be.ok();
    });
    // #30: flags of check-outdated 3.0 mapped to task options
    [[ "resolutiondependencies", "--ignore-resolution-dependencies" ],
     [ "linkedpackages",         "--ignore-linked-packages"         ]].forEach(([ name, flag ]) => {
      it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.ignore.${ name } = true)`, function () {
          const options = chkoutdt.getTaskOptions( env.task );
                options.checkoutdated.ignore[ name ] = true;
          const value   = chkoutdt.toArgs( env.grunt, env.task, options );
          expect( value.args.includes( flag )).to.be.ok();
      });
      [ false, undefined, null ].forEach(( arg ) => {
        it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object without '${ flag }' (options.checkoutdated.ignore.${ name } = ${ arg })`, function () {
            const options = chkoutdt.getTaskOptions( env.task );
                  options.checkoutdated.ignore[ name ] = arg;
            const value   = chkoutdt.toArgs( env.grunt, env.task, options );
            expect( value.args.includes( flag )).not.to.be.ok();
        });
      });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.types = [ 'minor', 'reverted' ])", function () {
        const arg     = [ "minor", "reverted" ];
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.types = arg;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        const index   = value.args.indexOf( "--types" );
        expect( index ).to.be.greaterThan( -1 );
        expect( value.args[ index + 1 ]).to.be( "minor,reverted" );
    });
    [ [ ], "minor", undefined, null ].forEach(( arg ) => {
      it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object without '--types' (options.checkoutdated.types = ${ JSON.stringify( arg ) })`, function () {
          const options = chkoutdt.getTaskOptions( env.task );
                options.checkoutdated.types = arg;
          const value   = chkoutdt.toArgs( env.grunt, env.task, options );
          expect( value.args.includes( "--types" )).not.to.be.ok();
      });
    });
    [[ "minage",      "--min-age"       ],
     [ "minagepatch", "--min-age-patch" ]].forEach(([ name, flag ]) => {
      [ 14, 0 ].forEach(( arg ) => {
        it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.${ name } = ${ arg })`, function () {
            const options = chkoutdt.getTaskOptions( env.task );
                  options.checkoutdated[ name ] = arg;
            const value   = chkoutdt.toArgs( env.grunt, env.task, options );
            const index   = value.args.indexOf( flag );
            expect( index ).to.be.greaterThan( -1 );
            expect( value.args[ index + 1 ]).to.be( arg );
        });
      });
      [ false, undefined, null ].forEach(( arg ) => {
        it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object without '${ flag }' (options.checkoutdated.${ name } = ${ arg })`, function () {
            const options = chkoutdt.getTaskOptions( env.task );
                  options.checkoutdated[ name ] = arg;
            const value   = chkoutdt.toArgs( env.grunt, env.task, options );
            expect( value.args.includes( flag )).not.to.be.ok();
        });
      });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and return an object without the flags of #30 (defaults)", function () {
        const flags = [ "--ignore-resolution-dependencies", "--ignore-linked-packages",
                        "--types", "--min-age", "--min-age-patch" ];
        const value = chkoutdt.toArgs( env.grunt, env.task );
        flags.forEach(( flag ) => {
          expect( value.args.includes( flag )).not.to.be.ok();
        });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and return an object (options.checkoutdated.opts = [ '---option' ])", function () {
        const arg     = "--option";
        const arr     = [ arg ];
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.opts = arr;
        const value   = chkoutdt.toArgs( env.grunt, env.task, options );
        expect( value ).to.be.an( "object" );
        expect( value.opts.checkoutdated.opts === arr ).to.be.ok();
        expect( value.args.includes( arg )).to.be.ok();
    });
  });
});
