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

  describe( "Testing exports of module 'options/checkoutdated'", function () {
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

    it( "should reject with the error of 'getCheckOutdatedPath'", function ( done ) {
        chkoutdt.toArgs( env.grunt, { options: () => ({ }) })
                .then(( value ) => { done( new Error( "Should be rejected!" )); },
                      ( error ) => {
                        expect( error ).to.be( missing );
                        done();
                 })
                .catch(( error ) => { done( error ); });
    });
    it( "should not look for check-outdated if 'checkoutdated.exec' is set", function ( done ) {
        const exec = "/some/where/check-outdated.js";
        chkoutdt.toArgs( env.grunt, { options: () => ({ checkoutdated: { exec }}) })
                .then(( value ) => {
                        expect( value.args[ 0 ]).to.be( exec );
                        done();
                 })
                .catch(( error ) => { done( error ); });
    });
  });
  describe( "Testing 'toArgs' with missing options (#111)", function () {

    // resolves with the error 'toArgs' rejects with
    function rejection( ...args ) {
      return chkoutdt.toArgs( ...args )
                     .then(( value ) => { throw new Error( "Should be rejected!" ); },
                           ( error ) => error );
    }

    [ undefined, null ].forEach(( value ) => {
      it( `should use the options of the task if 'options' is ${ value }`, function ( done ) {
          const task = { options: () => ({ checkoutdated: { global: true }}) };
          chkoutdt.toArgs( env.grunt, task, value )
                  .then(( result ) => {
                          expect( result.args ).to.contain( "--global" );
                          done();
                   })
                  .catch(( error ) => { done( error ); });
      });
      it( `should reject with a TypeError if 'options' is missing and the task has the options ${ value }`, function ( done ) {
          rejection( env.grunt, { options: () => value })
            .then(( error ) => {
                    expect( error ).to.be.a( TypeError );
                    done();
             })
            .catch(( error ) => { done( error ); });
      });
      it( `should reject with a TypeError if 'getTaskOptions' returns ${ value }`, function ( done ) {
          const original = chkoutdt.getTaskOptions;
          chkoutdt.getTaskOptions = () => value;
          rejection( env.grunt, env.task )
            .finally(() => { chkoutdt.getTaskOptions = original; })
            .then(( error ) => {
                    expect( error ).to.be.a( TypeError );
                    done();
             })
            .catch(( error ) => { done( error ); });
      });
    });
    it( "should reject with a TypeError if 'options' is missing and the task has no function 'options'", function ( done ) {
        rejection( env.grunt, { })
          .then(( error ) => {
                  expect( error ).to.be.a( TypeError );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "should reject with a TypeError if 'options' is no result of 'getTaskOptions'", function ( done ) {
        rejection( env.grunt, env.task, { })
          .then(( error ) => {
                  expect( error ).to.be.a( TypeError );
                  done();
           })
          .catch(( error ) => { done( error ); });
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
        it( "and 'toArgs' resolves with the default arguments", function ( done ) {
            chkoutdt.toArgs( env.grunt, task )
                    .then(( value ) => {
                            expect( value.args.slice( 1 )).to.eql([ "--columns", "name,current,wanted,latest" ]);
                            done();
                     })
                    .catch(( error ) => { done( error ); });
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
      it( "and 'toArgs' resolves with 'node.exec' and 'node.options' before the path of check-outdated", function ( done ) {
          chkoutdt.toArgs( env.grunt, task )
                  .then(( value ) => {
                          expect( value.opts.node.exec ).to.be( node.exec );
                          expect( value.args.slice( 0, 3 )).to.eql([ ...node.options, chkoutdt.getCheckOutdatedPath() ]);
                          done();
                   })
                  .catch(( error ) => { done( error ); });
      });
      it( "and does not change the input", function ( done ) {
          chkoutdt.toArgs( env.grunt, task )
                  .then(( value ) => {
                          expect( node ).to.eql({ exec: "/some/where/node", options: [ "--inspect", "--trace-warnings" ]});
                          done();
                   })
                  .catch(( error ) => { done( error ); });
      });
    });
    [[ "not set", { }],
     [ "undefined", { node: undefined }],
     [ "null",      { node: null      }]].forEach(([ label, taskopts ]) => {
      it( `should run 'process.execPath' without node options if 'node' is ${ label } (#97)`, function ( done ) {
          const task = { options: () => taskopts };
          chkoutdt.toArgs( env.grunt, task )
                  .then(( value ) => {
                          expect( value.opts.node.exec ).to.be( process.execPath );
                          expect( value.args[ 0 ]).to.be( chkoutdt.getCheckOutdatedPath());
                          done();
                   })
                  .catch(( error ) => { done( error ); });
      });
    });
  });
  describe( "Testing function 'toArgs' of module 'options/checkoutdated'", function () {
    it( "should be callable without parameter 'grunt' {grunt} but get rejected", function ( done ) {
        const errmsg  = "checkoutdated.js - Function 'toArgs': missing parameter 'grunt'.";
        expect(() => { chkoutdt.toArgs()
                            .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                  ( error ) => {
                                    // console.log( error );
                                    expect( error ).to.be.an( Error );
                                    expect( error.message === errmsg ).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable without parameter 'task' {task} but get rejected", function ( done ) {
        const errmsg  = "checkoutdated.js - Function 'toArgs': missing parameter 'task'.";
        expect(() => { chkoutdt.toArgs( env.grunt )
                            .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                  ( error ) => {
                                    // console.log( error );
                                    expect( error ).to.be.an( Error );
                                    expect( error.message === errmsg ).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and resolve", function ( done ) {
        expect(() => { chkoutdt.toArgs( env.grunt, env.task )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    /** *******************************************************************************************
     *
     *  Test options...
     *
     */// *****************************************************************************************
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve", function ( done ) {
        const options = chkoutdt.getTaskOptions( env.task );
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.cwd === `${ process.cwd()} ...`)", function ( done ) {
        const options = chkoutdt.getTaskOptions( env.task );
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.cwd.startsWith( process.cwd())).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.dryrun === false)", function ( done ) {
        const options = chkoutdt.getTaskOptions( env.task );
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.dryrun === false ).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.node.exec = '/some/where' )", function ( done ) {
        const arg     = "/some/where";
        const options = chkoutdt.getTaskOptions( env.task );
              options.node.exec = arg;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.node.exec === arg ).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.node.options = [ 'fun' ])", function ( done ) {
        const arg     = "fun";
        const options = chkoutdt.getTaskOptions( env.task );
              options.node.options = [ arg ];
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.args.includes( arg )).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.exec = '/some/path')", function ( done ) {
        const arg     = "/some/path/to/check-outdated";
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.exec = arg;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.checkoutdated.exec === arg ).to.be.ok();
                                    expect( value.args.includes( arg )).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.ignore.prereleases = true)", function ( done ) {
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.ignore.prereleases = true;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.args.includes( "--ignore-pre-releases" )).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.ignore.devdependencies  = true)", function ( done ) {
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.ignore.devdependencies  = true;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.args.includes( "--ignore-dev-dependencies" )).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.ignore.packages = [ ])", function ( done ) {
        const arg     = [ ];
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.ignore.packages = arg;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                               .then(( value ) => {
                                       // console.log( value );
                                       expect( value ).to.be.an( "object" );
                                       expect( value.opts.checkoutdated.ignore.packages === arg ).to.be.ok();
                                       expect( value.args.includes( "--ignore-packages" )).not.to.be.ok();
                                       done();
                                })
                               .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.ignore.packages = [ 'some-package' ])", function ( done ) {
        const pkg     = "some-package";
        const arg     = [ pkg ];
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.ignore.packages = arg;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.checkoutdated.ignore.packages === arg ).to.be.ok();
                                    expect( value.args.includes( pkg )).to.be.ok();
                                    expect( value.args.includes( "--ignore-packages" )).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.ignore.packages = 'fun')", function ( done ) {
        const arg     = "fun";
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.ignore.packages = arg;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.checkoutdated.ignore.packages === arg ).to.be.ok();
                                    expect( value.args.includes( "--ignore-packages" )).not.to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.ignore = undefined)", function ( done ) {
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.ignore = undefined;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.checkoutdated.ignore === undefined ).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.columns = [ 'example' ])", function ( done ) {
        const arg     = "example";
        const columns = [ arg ];
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.columns  = columns;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.checkoutdated.columns === columns ).to.be.ok();
                                    expect( value.args.includes( "--columns" )).to.be.ok();
                                    expect( value.args.includes( arg )).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.columns = undefined)", function ( done ) {
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.columns  = undefined;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.checkoutdated.columns === undefined ).to.be.ok();
                                    expect( value.args.includes( "--columns" )).not.to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.depth = 5)", function ( done ) {
        const arg     = 5;
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.depth  = arg;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.checkoutdated.depth === arg ).to.be.ok();
                                    expect( value.args.includes( "--depth" )).to.be.ok();
                                    expect( value.args.includes( arg )).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    // #26: every value except false, undefined and null is passed on unchanged;
    //      check-outdated validates it.
    [ 0, -1 ].forEach(( arg ) => {
      it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.depth = ${ arg })`, function ( done ) {
          const options = chkoutdt.getTaskOptions( env.task );
                options.checkoutdated.depth  = arg;
          expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                              .then(( value ) => {
                                      const index = value.args.indexOf( "--depth" );
                                      expect( index ).to.be.greaterThan( -1 );
                                      expect( value.args[ index + 1 ]).to.be( arg );
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
    });
    [ false, undefined, null ].forEach(( arg ) => {
      it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve without '--depth' (options.checkoutdated.depth = ${ arg })`, function ( done ) {
          const options = chkoutdt.getTaskOptions( env.task );
                options.checkoutdated.depth  = arg;
          expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                              .then(( value ) => {
                                      expect( value.args.includes( "--depth" )).not.to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.global = true)", function ( done ) {
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.global  = true;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.checkoutdated.global === true ).to.be.ok();
                                    expect( value.args.includes( "--global" )).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.preferwanted = true)", function ( done ) {
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.preferwanted = true;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.checkoutdated.preferwanted === true ).to.be.ok();
                                    expect( value.args.includes( "--prefer-wanted" )).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    // #30: flags of check-outdated 3.0 mapped to task options
    [[ "resolutiondependencies", "--ignore-resolution-dependencies" ],
     [ "linkedpackages",         "--ignore-linked-packages"         ]].forEach(([ name, flag ]) => {
      it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.ignore.${ name } = true)`, function ( done ) {
          const options = chkoutdt.getTaskOptions( env.task );
                options.checkoutdated.ignore[ name ] = true;
          expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                              .then(( value ) => {
                                      expect( value.args.includes( flag )).to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
      [ false, undefined, null ].forEach(( arg ) => {
        it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve without '${ flag }' (options.checkoutdated.ignore.${ name } = ${ arg })`, function ( done ) {
            const options = chkoutdt.getTaskOptions( env.task );
                  options.checkoutdated.ignore[ name ] = arg;
            expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                                .then(( value ) => {
                                        expect( value.args.includes( flag )).not.to.be.ok();
                                        done();
                                 })
                                .catch(( error ) => { done( error ); })
                         }).not.to.throwException();
        });
      });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.types = [ 'minor', 'reverted' ])", function ( done ) {
        const arg     = [ "minor", "reverted" ];
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.types = arg;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    const index = value.args.indexOf( "--types" );
                                    expect( index ).to.be.greaterThan( -1 );
                                    expect( value.args[ index + 1 ]).to.be( "minor,reverted" );
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    [ [ ], "minor", undefined, null ].forEach(( arg ) => {
      it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve without '--types' (options.checkoutdated.types = ${ JSON.stringify( arg ) })`, function ( done ) {
          const options = chkoutdt.getTaskOptions( env.task );
                options.checkoutdated.types = arg;
          expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                              .then(( value ) => {
                                      expect( value.args.includes( "--types" )).not.to.be.ok();
                                      done();
                               })
                              .catch(( error ) => { done( error ); })
                       }).not.to.throwException();
      });
    });
    [[ "minage",      "--min-age"       ],
     [ "minagepatch", "--min-age-patch" ]].forEach(([ name, flag ]) => {
      [ 14, 0 ].forEach(( arg ) => {
        it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.${ name } = ${ arg })`, function ( done ) {
            const options = chkoutdt.getTaskOptions( env.task );
                  options.checkoutdated[ name ] = arg;
            expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                                .then(( value ) => {
                                        const index = value.args.indexOf( flag );
                                        expect( index ).to.be.greaterThan( -1 );
                                        expect( value.args[ index + 1 ]).to.be( arg );
                                        done();
                                 })
                                .catch(( error ) => { done( error ); })
                         }).not.to.throwException();
        });
      });
      [ false, undefined, null ].forEach(( arg ) => {
        it( `should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve without '${ flag }' (options.checkoutdated.${ name } = ${ arg })`, function ( done ) {
            const options = chkoutdt.getTaskOptions( env.task );
                  options.checkoutdated[ name ] = arg;
            expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                                .then(( value ) => {
                                        expect( value.args.includes( flag )).not.to.be.ok();
                                        done();
                                 })
                                .catch(( error ) => { done( error ); })
                         }).not.to.throwException();
        });
      });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and resolve without the flags of #30 (defaults)", function ( done ) {
        const flags = [ "--ignore-resolution-dependencies", "--ignore-linked-packages",
                        "--types", "--min-age", "--min-age-patch" ];
        expect(() => { chkoutdt.toArgs( env.grunt, env.task )
                            .then(( value ) => {
                                    flags.forEach(( flag ) => {
                                      expect( value.args.includes( flag )).not.to.be.ok();
                                    });
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task}, 'options' {object} and resolve (options.checkoutdated.opts = [ '---option' ])", function ( done ) {
        const arg     = "--option";
        const arr     = [ arg ];
        const options = chkoutdt.getTaskOptions( env.task );
              options.checkoutdated.opts = arr;
        expect(() => { chkoutdt.toArgs( env.grunt, env.task, options )
                            .then(( value ) => {
                                    // console.log( value );
                                    expect( value ).to.be.an( "object" );
                                    expect( value.opts.checkoutdated.opts === arr ).to.be.ok();
                                    expect( value.args.includes( arg )).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); })
                     }).not.to.throwException();
    });
  });
});
