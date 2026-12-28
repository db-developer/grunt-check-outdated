/**
 *  src/test/lib/03.00.tasks.checkoutdated.spec.js: grunt-check-outdated
 *
 *  Tests for lib/tasks/checkoutdated.js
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

describe( "03.00.tasks.checkoutdated.spec.js", function () {
  let env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#64)
  before( function ( done ) {
    constants.env.then(( value ) => { env = value; done(); })
                 .catch(( error ) => { done( error ); });
  });

  const tasks         = require( "../../lib/tasks/checkoutdated" );
  const checkoutdated = require( "../../lib/options/checkoutdated" );

  // grunt.util.spawn is the boundary to the child process: stub it, so the
  // tests depend neither on the network nor on the state of the registry.
  const spawnError    = new Error( "spawn failed" );
  const spawnResult   = { code: 0, stdout: "", stderr: "" };
  const stubSpawn     = ( error, result ) => ( config, callback ) => { callback( error, result ); };
  const fakeGrunt     = ( error, result ) => ({ log:     env.grunt.log,
                                                verbose: env.grunt.verbose,
                                                util:    { spawn: stubSpawn( error, result )}});
  const withSpawn     = ( spawn, fn ) => {
    const original = env.grunt.util.spawn;
    env.grunt.util.spawn = spawn;
    return Promise.resolve().then( fn ).finally(() => { env.grunt.util.spawn = original; });
  };

  describe( "Testing exports of module 'checkoutdated'", function () {
    it( "Function 'spawnAsync ' should exist", function () {
        expect( tasks.spawnAsync ).not.to.be( undefined  );
        expect( tasks.spawnAsync ).not.to.be( null       );
        expect( tasks.spawnAsync ).to.be.a(   "function" );
    });
    it( "Function 'execute' should exist", function () {
        expect( tasks.execute    ).not.to.be( undefined  );
        expect( tasks.execute    ).not.to.be( null       );
        expect( tasks.execute    ).to.be.a(   "function" );
    });
    it( "Function 'runTask' should exist", function () {
        expect( tasks.runTask    ).not.to.be( undefined  );
        expect( tasks.runTask    ).not.to.be( null       );
        expect( tasks.runTask    ).to.be.a(   "function" );
    });
    it( "Function 'registerMultiTask' should exist", function () {
        expect( tasks.registerMultiTask ).not.to.be( undefined  );
        expect( tasks.registerMultiTask ).not.to.be( null       );
        expect( tasks.registerMultiTask ).to.be.a(   "function" );
    });
  });
  describe( "Testing function 'spawnAsync' of module 'checkoutdated'", function () {
    it( "should reject the promise if grunt.util.spawn returns an error", function ( done ) {
        const config = { cmd: "some_command", args: [ ]};
        tasks.spawnAsync( fakeGrunt( spawnError ), config )
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     expect( error ).to.be( spawnError );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should resolve with the result if grunt.util.spawn succeeds", function ( done ) {
        const config = { cmd: "some_command", args: [ ]};
        tasks.spawnAsync( fakeGrunt( null, spawnResult ), config )
             .then(( result ) => {
                     expect( result ).to.be( spawnResult );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    // a config for the real 'grunt.util.spawn'; 'cmd' exits with code 0 if it is started
    const realconfig = ( cwd, cmd = process.execPath ) => ({ cmd, args: [ "-e", "0" ], opts: { cwd, stdio: "ignore" }});

    it( "should get rejected with a message that names a 'cwd' that does not exist (#138)", function ( done ) {
        tasks.spawnAsync( env.grunt, realconfig( "./does-not-exist" ))
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error            ).to.be.an( Error );
                     expect( error.message    ).to.be( "cwd: './does-not-exist' does not exist" );
                     expect( error.cause.code ).to.be( "ENOENT" );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should get rejected with a message that names a 'cwd' that is a file (#138)", function ( done ) {
        // Windows reports this error with the event 'error', Linux throws it
        tasks.spawnAsync( env.grunt, realconfig( __filename ))
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     // console.log( error );
                     expect( error               ).to.be.an( Error );
                     expect( error.message       ).to.be( `cwd: '${ __filename }' is not a directory` );
                     expect( error.cause.syscall ).to.contain( "spawn" );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    [ __dirname, undefined, null ].forEach(( cwd ) => {
      it( `should get rejected with the error of Node.js if 'cmd' does not exist and 'cwd' is ${ cwd && "a folder" } (#138)`, function ( done ) {
          tasks.spawnAsync( env.grunt, realconfig( cwd, "./no/such/command" ))
               .then(( value ) => { done( new Error( "Should be rejected!" )); },
                     ( error ) => {
                       // console.log( error );
                       expect( error.code    ).to.be( "ENOENT" );
                       expect( error.message ).to.contain( "command ENOENT" );
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
      it( `should resolve if the process ends with code 0 and 'cwd' is ${ cwd && "a folder" } (#138)`, function ( done ) {
          tasks.spawnAsync( env.grunt, realconfig( cwd ))
               .then(( result ) => {
                       expect( result.code ).to.be( 0 );
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
    });
    // a config for the real 'grunt.util.spawn' whose process runs 'script'
    const scriptconfig = ( script, stdio ) => ({ cmd: process.execPath, args: [ "-e", script ], opts: { stdio }});

    [ "inherit", "ignore" ].forEach(( stdio ) => {
      it( `should name check-outdated and the exit code if the process fails and 'stdio' is '${ stdio }' (#153)`, function ( done ) {
          tasks.spawnAsync( env.grunt, scriptconfig( "process.exit( 3 )", stdio ))
               .then(( value ) => { done( new Error( "Should be rejected!" )); },
                     ( error ) => {
                       // console.log( error );
                       expect( error         ).to.be.an( Error );
                       expect( error.message ).to.be( "'check-outdated' failed with exit code 3" );
                       expect( error.cause   ).to.be.an( Error );
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
    });
    it( "should append the captured output of stderr and keep the original error in 'cause' (#153)", function ( done ) {
        tasks.spawnAsync( env.grunt, scriptconfig( "console.error( 'some reason' ); process.exitCode = 1;", "pipe" ))
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     expect( error.message       ).to.be( "'check-outdated' failed with exit code 1:\nsome reason" );
                     expect( error.cause.message ).to.be( "some reason" );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should name the 'cwd' if 'grunt.util.spawn' throws the error of the start (#138)", function ( done ) {
        const thrown = Object.assign( new Error( "spawn ENOTDIR" ), { code: "ENOTDIR", syscall: "spawn" });
        const grunt  = { util: { spawn: () => { throw thrown; }}};
        tasks.spawnAsync( grunt, realconfig( __filename ))
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     expect( error.message ).to.be( `cwd: '${ __filename }' is not a directory` );
                     expect( error.cause   ).to.be( thrown );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should pass on an error that does not come from the start of the process (#138)", function ( done ) {
        const thrown = new TypeError( "spawn threw" );
        const grunt  = { util: { spawn: () => { throw thrown; }}};
        tasks.spawnAsync( grunt, realconfig( "./does-not-exist" ))
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     expect( error ).to.be( thrown );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
  });
  describe( "Testing function 'execute' of module 'checkoutdated'", function () {
    it( "should be callable without parameters but get rejected", function ( done ) {
        const errmsg = "execute: Missing parameter 'obj'.";
        expect(() => { tasks.execute()
                            .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                  ( error ) => {
                                    // console.log( error );
                                    expect( error ).to.be.an( Error );
                                    expect( error.message === errmsg ).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); });
                     }).not.to.throwException();
    });
    it( "should be callable without parameter 'obj' {object} but get rejected", function ( done ) {
        const errmsg  = "execute: Missing property 'obj.args'.";
        expect(() => { tasks.execute( undefined, undefined, { })
                            .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                  ( error ) => {
                                    // console.log( error );
                                    expect( error ).to.be.an( Error );
                                    expect( error.message === errmsg ).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); });
                     }).not.to.throwException();
    });
    it( "should be callable without parameter 'obj' {object} but get rejected", function ( done ) {
        const args    = [ ];
        const errmsg  = "execute: Missing property 'obj.opts'.";
        expect(() => { tasks.execute( undefined, undefined, { args })
                            .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                  ( error ) => {
                                    // console.log( error );
                                    expect( error ).to.be.an( Error );
                                    expect( error.message === errmsg ).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); });
                     }).not.to.throwException();
    });
    it( "should be callable without parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} but get rejected (missing options.cwd)", function ( done ) {
        const obj     = checkoutdated.toArgs( env.grunt, env.task );
        const errmsg  = "execute: Missing property 'options.cwd'.";
        delete obj.opts.cwd;
        expect(() => { tasks.execute( env.grunt, env.task, obj )
                            .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                  ( error ) => {
                                    // console.log( error );
                                    expect( error ).to.be.an( Error );
                                    expect( error.message === errmsg ).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); });
                     }).not.to.throwException();
    });
    it( "should be callable without parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} but get rejected (missing options.node.exec)", function ( done ) {
        const obj     = checkoutdated.toArgs( env.grunt, env.task );
        const errmsg  = "execute: Missing property 'options.node.exec'.";
        delete obj.opts.node.exec;
        expect(() => { tasks.execute( env.grunt, env.task, obj )
                            .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                  ( error ) => {
                                    // console.log( error );
                                    expect( error ).to.be.an( Error );
                                    expect( error.message === errmsg ).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); });
                     }).not.to.throwException();
    });
    it( "should be callable without parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} and resolve (options.quiet === true, dryrun)", function ( done ) {
        const obj = checkoutdated.toArgs( env.grunt, env.task );
        obj.opts.quiet  = true;
        obj.opts.dryrun = true;
        expect(() => { tasks.execute( env.grunt, env.task, obj )
                            .then(( value ) => {
                                    // console.log( value );
                                    done();
                             })
                            .catch(( error ) => { done( error ); });
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} and resolve with the spawn result (options.quiet === true)", function ( done ) {
        const obj = checkoutdated.toArgs( env.grunt, env.task );
        obj.opts.quiet = true;
        tasks.execute( fakeGrunt( null, spawnResult ), env.task, obj )
             .then(( value ) => {
                     expect( value        ).to.be( obj );
                     expect( value.result ).to.be( spawnResult );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} but get rejected if spawning fails", function ( done ) {
        const obj = checkoutdated.toArgs( env.grunt, env.task );
        tasks.execute( fakeGrunt( spawnError ), env.task, obj )
             .then(( value ) => { done( new Error( "Should be rejected!" )); },
                   ( error ) => {
                     expect( error      ).to.be( spawnError );
                     expect( obj.result ).to.be( undefined  );
                     done();
              })
             .catch(( error ) => { done( error ); });
    });
  });
  describe( "Testing function 'execute' with and without 'dryrun' (#111)", function () {

    // grunt stub: records the messages and the configurations passed to spawn
    function recordinggrunt( spawn ) {
      const calls = { log: [ ], verbose: [ ], spawn: [ ]};
      return { calls,
               log:     { ok: ( msg ) => { calls.log.push( msg );     }},
               verbose: { ok: ( msg ) => { calls.verbose.push( msg ); }},
               util:    { spawn: ( config, callback ) => { calls.spawn.push( config ); spawn( config, callback ); }}};
    }

    // wrapper as returned by 'toArgs'
    const wrapper = ( opts ) => ({ args: [ "check-outdated.js", "--global" ],
                                   opts: { cwd: "/some/where", node: { exec: "/some/node" }, ...opts }});

    // resolves with the error 'promise' rejects with
    function rejection( promise ) {
      return promise.then(( value ) => { throw new Error( "Should be rejected!" ); },
                          ( error ) => error );
    }

    [[ false, "inherit" ], [ true, "ignore" ]].forEach(([ quiet, stdio ]) => {
      const message = `Will execute (stdio: '${ stdio }'): /some/node check-outdated.js --global`;

      it( `should start check-outdated and log verbose without 'dryrun' (quiet: ${ quiet })`, function ( done ) {
          const grunt = recordinggrunt( stubSpawn( null, spawnResult ));
          tasks.execute( grunt, undefined, wrapper({ dryrun: false, quiet }))
               .then(( value ) => {
                       expect( value.result              ).to.be( spawnResult );
                       expect( grunt.calls.log           ).to.eql([ ]);
                       expect( grunt.calls.verbose       ).to.eql([ message ]);
                       expect( grunt.calls.spawn.length  ).to.be( 1 );
                       const { cmd, args, opts } = grunt.calls.spawn[ 0 ];
                       expect( cmd        ).to.be( "/some/node" );
                       expect( args       ).to.eql([ "check-outdated.js", "--global" ]);
                       expect( opts.cwd   ).to.be( "/some/where" );
                       expect( opts.stdio ).to.be( stdio );
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
      it( `should only log the command line with 'dryrun', even if spawning would fail (quiet: ${ quiet })`, function ( done ) {
          const grunt = recordinggrunt( stubSpawn( spawnError ));
          tasks.execute( grunt, undefined, wrapper({ dryrun: true, quiet }))
               .then(( value ) => {
                       expect( value.result        ).to.be( undefined );
                       expect( grunt.calls.log     ).to.eql([ message ]);
                       expect( grunt.calls.verbose ).to.eql([ ]);
                       expect( grunt.calls.spawn   ).to.eql([ ]);
                       done();
                })
               .catch(( error ) => { done( error ); });
      });
    });
    it( "should reject without 'dryrun' if check-outdated fails", function ( done ) {
        const grunt = recordinggrunt( stubSpawn( spawnError ));
        const obj   = wrapper({ dryrun: false });
        rejection( tasks.execute( grunt, undefined, obj ))
          .then(( error ) => {
                  expect( error ).to.be( spawnError );
                  expect( grunt.calls.spawn.length ).to.be( 1 );
                  expect( obj.result ).to.be( undefined );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "should reject without 'dryrun' if 'grunt.util.spawn' throws", function ( done ) {
        const thrown = new TypeError( "spawn threw" );
        const grunt  = recordinggrunt(() => { throw thrown; });
        const obj    = wrapper({ dryrun: false });
        rejection( tasks.execute( grunt, undefined, obj ))
          .then(( error ) => {
                  expect( error ).to.be( thrown );
                  expect( obj.result ).to.be( undefined );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
  });
  describe( "Testing function 'runTask' of module 'checkoutdated'", function () {
    it( "should be callable without parameters but get rejected", function ( done ) {
        const errmsg = "checkoutdated.js - Function 'toArgs': missing parameter 'grunt'.";
        expect(() => { tasks.runTask()
                            .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                  ( error ) => {
                                    // console.log( error );
                                    expect( error ).to.be.an( Error );
                                    expect( error.message === errmsg ).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); });
                     }).not.to.throwException();
    });
    it( "should be callable without parameter 'grunt' {grunt} but get rejected", function ( done ) {
        const errmsg = "checkoutdated.js - Function 'toArgs': missing parameter 'task'.";
        expect(() => { tasks.runTask( env.grunt )
                            .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                  ( error ) => {
                                    // console.log( error );
                                    expect( error ).to.be.an( Error );
                                    expect( error.message === errmsg ).to.be.ok();
                                    done();
                             })
                            .catch(( error ) => { done( error ); });
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt} and 'task' {task} and resolve with the spawn result", function ( done ) {
        withSpawn( stubSpawn( null, spawnResult ), () => tasks.runTask( env.grunt, env.task ))
          .then(( value ) => {
                  expect( value.result ).to.be( spawnResult );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "should be callable with parameters 'grunt' {grunt} and 'task' {task} but get rejected if spawning fails", function ( done ) {
        withSpawn( stubSpawn( spawnError ), () => tasks.runTask( env.grunt, env.task ))
          .then(( value ) => { done( new Error( "Should be rejected!" )); },
                ( error ) => {
                  expect( error ).to.be( spawnError );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    [[ "true",  { },               0, "only log the command line" ],
     [ "true",  { dryrun: false }, 1, "start check-outdated, because the option 'dryrun' wins" ],
     [ "false", { },               1, "start check-outdated" ]].forEach(([ envvalue, taskopts, spawns, label ]) => {
      it( `should ${ label } with DRYRUN '${ envvalue }' and the options ${ JSON.stringify( taskopts )} (#156)`, function ( done ) {
          const calls = [ ];
          const task  = { options: () => taskopts };
          process.env.DRYRUN = envvalue;
          withSpawn(( config, callback ) => { calls.push( config ); callback( null, spawnResult ); },
                    () => tasks.runTask( env.grunt, task ))
            .finally(() => { delete process.env.DRYRUN; })
            .then(( value ) => {
                    expect( calls.length   ).to.be( spawns );
                    expect( value.opts.dryrun ).to.be( spawns === 0 );
                    done();
             })
            .catch(( error ) => { done( error ); });
      });
    });
  });
  describe( "Testing function 'createTaskFunction' of module 'checkoutdated'", function () {

    // grunt stub: records every call of grunt.log.error
    function gruntstub() {
      const errors = [ ];
      return { errors, log: { error: ( error ) => { errors.push( error ); }}};
    }

    // task stub: records the calls of task.async() and of the done callback
    function taskstub() {
      const calls = { async: 0, done: [ ]};
      let   ondone;
      const finished = new Promise(( resolve ) => { ondone = resolve; });
      const task = {
        async: () => {
          calls.async++;
          return ( ...args ) => { calls.done.push( args ); ondone( args ); };
        }
      };
      return { calls, finished, task };
    }

    // run stub: returns a promise the test settles itself
    function deferredrun() {
      const deferred = { calls: [ ]};
      deferred.promise = new Promise(( resolve, reject ) => {
        deferred.resolve = resolve;
        deferred.reject  = reject;
      });
      deferred.run = ( grunt, task ) => { deferred.calls.push({ grunt, task }); return deferred.promise; };
      return deferred;
    }

    // replaces 'runTask' of the tasks module while 'fn' runs
    function withRunTask( runTask, fn ) {
      const original = tasks.runTask;
      tasks.runTask = runTask;
      return Promise.resolve().then( fn ).finally(() => { tasks.runTask = original; });
    }

    // lets pending promise callbacks run
    const tick = () => new Promise(( resolve ) => { setImmediate( resolve ); });

    it( "Function 'createTaskFunction' should exist", function () {
        expect( tasks.createTaskFunction ).not.to.be( undefined  );
        expect( tasks.createTaskFunction ).not.to.be( null       );
        expect( tasks.createTaskFunction ).to.be.a(   "function" );
    });
    [ undefined, null ].forEach(( value ) => {
      it( `should throw TypeError if 'grunt' is ${ value }`, function () {
          expect(() => { tasks.createTaskFunction( value ); }).to.throwException(( error ) => {
            expect( error ).to.be.a( TypeError );
            expect( error.message ).to.be( "createTaskFunction: missing parameter 'grunt'" );
          });
      });
      it( `should use 'runTask' if 'run' is ${ value }`, function ( done ) {
          const calls = [ ];
          const grunt = gruntstub();
          const t     = taskstub();
          withRunTask(( g, task ) => { calls.push({ grunt: g, task }); return Promise.resolve(); },
                      () => {
                        tasks.createTaskFunction( grunt, value ).call( t.task );
                        return t.finished;
                      })
            .then(() => {
                    expect( calls.length     ).to.be( 1      );
                    expect( calls[ 0 ].grunt ).to.be( grunt  );
                    expect( calls[ 0 ].task  ).to.be( t.task );
                    done();
             })
            .catch(( error ) => { done( error ); });
      });
    });
    it( "should return a function", function () {
        expect( tasks.createTaskFunction( gruntstub(), deferredrun().run )).to.be.a( "function" );
    });
    it( "should call 'task.async()' when the task runs", function () {
        const t = taskstub();
        tasks.createTaskFunction( gruntstub(), deferredrun().run ).call( t.task );
        expect( t.calls.async ).to.be( 1 );
    });
    it( "should pass 'grunt' and the task to 'run'", function ( done ) {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        tasks.createTaskFunction( grunt, deferred.run ).call( t.task );
        tick().then(() => {
                expect( deferred.calls.length     ).to.be( 1      );
                expect( deferred.calls[ 0 ].grunt ).to.be( grunt  );
                expect( deferred.calls[ 0 ].task  ).to.be( t.task );
                done();
               })
              .catch(( error ) => { done( error ); });
    });
    it( "should not finish the task before 'run' has settled", function ( done ) {
        const deferred = deferredrun();
        const t        = taskstub();
        tasks.createTaskFunction( gruntstub(), deferred.run ).call( t.task );
        tick().then(() => {
                expect( t.calls.done.length ).to.be( 0 );
                deferred.resolve();
                return t.finished;
               })
              .then(() => {
                expect( t.calls.done.length ).to.be( 1 );
                done();
               })
              .catch(( error ) => { done( error ); });
    });
    it( "should call 'done()' without arguments if 'run' resolves", function ( done ) {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        tasks.createTaskFunction( grunt, deferred.run ).call( t.task );
        deferred.resolve( "some result" );
        t.finished.then(( args ) => {
                    expect( args         ).to.eql( [ ] );
                    expect( grunt.errors ).to.eql( [ ] );
                    done();
                   })
                  .catch(( error ) => { done( error ); });
    });
    it( "should pass the error to 'done' without logging it if 'run' rejects (#242)", function ( done ) {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        const failure  = new Error( "run failed" );
        tasks.createTaskFunction( grunt, deferred.run ).call( t.task );
        deferred.reject( failure );
        t.finished.then(( args ) => {
                    expect( args.length  ).to.be( 1       );
                    expect( args[ 0 ]    ).to.be( failure );
                    expect( grunt.errors ).to.eql( [ ] ); // Grunt reports the error
                    done();
                   })
                  .catch(( error ) => { done( error ); });
    });
    it( "should pass the error to 'done' without logging it if 'run' throws (#242)", function ( done ) {
        const grunt   = gruntstub();
        const t       = taskstub();
        const failure = new Error( "run failed" );
        tasks.createTaskFunction( grunt, () => { throw failure; }).call( t.task );
        t.finished.then(( args ) => {
                    expect( args.length  ).to.be( 1       );
                    expect( args[ 0 ]    ).to.be( failure );
                    expect( grunt.errors ).to.eql( [ ] ); // Grunt reports the error
                    done();
                   })
                  .catch(( error ) => { done( error ); });
    });
    [ undefined, null, false, "run failed" ].forEach(( value ) => {
      it( `should pass an Error to 'done' if 'run' rejects with ${ JSON.stringify( value )} (#242)`, function ( done ) {
          const deferred = deferredrun();
          const t        = taskstub();
          tasks.createTaskFunction( gruntstub(), deferred.run ).call( t.task );
          deferred.reject( value );
          t.finished.then(( args ) => {
                      expect( args.length       ).to.be( 1 );
                      expect( args[ 0 ]         ).to.be.an( Error );
                      expect( args[ 0 ].message ).to.be( String( value ));
                      done();
                     })
                    .catch(( error ) => { done( error ); });
      });
    });
    it( "should pass an error that says what to do to 'done' if check-outdated is missing (#110)", function ( done ) {
        const original = checkoutdated.getCheckOutdatedPath;
        const cause    = Object.assign( new Error( "resolve failed" ), { code: "MODULE_NOT_FOUND" });
        const grunt    = gruntstub();
        const t        = taskstub();
        t.task.options = () => ({ });
        checkoutdated.getCheckOutdatedPath = () => original(() => { throw cause; });
        Promise.resolve()
               .then(() => {
                       tasks.createTaskFunction( grunt ).call( t.task );
                       return t.finished;
                })
               .finally(() => { checkoutdated.getCheckOutdatedPath = original; })
               .then(( args ) => {
                       expect( args.length       ).to.be( 1 );
                       expect( args[ 0 ].message ).to.be( "Cannot resolve the peer dependency 'check-outdated' (MODULE_NOT_FOUND). " +
                                                          "Please run: \"npm install --save-dev check-outdated\"" );
                       expect( args[ 0 ].cause   ).to.be( cause );
                       expect( grunt.errors      ).to.eql( [ ] ); // Grunt reports the error
                       done();
                })
               .catch(( error ) => { done( error ); });
    });
    it( "should register a task function created by 'createTaskFunction'", function ( done ) {
        let   callArgs;
        const grunt = gruntstub();
        grunt.registerMultiTask = ( ...args ) => { callArgs = args; };
        tasks.registerMultiTask( grunt );
        expect( callArgs[ 2 ]).to.be.a( "function" );
        const t = taskstub();
        callArgs[ 2 ].call( t.task );
        expect( t.calls.async ).to.be( 1 );
        // the stubs provide neither grunt API nor task options, so the real 'runTask' fails
        t.finished.then(( args ) => {
                    expect( args.length ).to.be( 1 );
                    expect( args[ 0 ]   ).to.be.an( Error );
                    done();
                   })
                  .catch(( error ) => { done( error ); });
    });
  });

  describe( "Testing function 'registerMultiTask' of module 'checkoutdated'", function () {
    const errmsg = "Cannot read properties of undefined (reading 'registerMultiTask')";
    it( "should not be callable without parameters", function () {
        expect(() => { tasks.registerMultiTask(); }).to.throwException(( error ) => {
          // console.log( error );
          expect( error ).to.be.an( Error );
          expect( error.message ).to.be( errmsg );
        });
    });
    it( "should be callable with parameter 'grunt' {grunt}", function () {
        expect(() => { tasks.registerMultiTask( env.grunt ); }).not.to.throwException();
    });
  });
});
