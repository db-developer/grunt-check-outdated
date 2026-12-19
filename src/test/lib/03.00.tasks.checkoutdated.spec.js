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
  before( async function () { env = await constants.env; });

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
  const withSpawn     = async ( spawn, fn ) => {
    const original = env.grunt.util.spawn;
    env.grunt.util.spawn = spawn;
    try     { return await fn(); }
    finally { env.grunt.util.spawn = original; }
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
    it( "should reject the promise if grunt.util.spawn returns an error", async function () {
        const config = { cmd: "some_command", args: [ ]};
        try {
          await tasks.spawnAsync( fakeGrunt( spawnError ), config );
        }
        catch ( error ) {
          expect( error ).to.be( spawnError );
          return;
        }
        throw new Error( "Should be rejected!" );
    });
    it( "should resolve with the result if grunt.util.spawn succeeds", async function () {
        const config = { cmd: "some_command", args: [ ]};
        const result = await tasks.spawnAsync( fakeGrunt( null, spawnResult ), config );
        expect( result ).to.be( spawnResult );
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
        const promise = checkoutdated.toArgs( env.grunt, env.task );
        const errmsg  = "execute: Missing property 'options.cwd'.";
        expect(() => { promise.then(( obj ) => {
                         delete obj.opts.cwd;
                         return tasks.execute( env.grunt, env.task, obj )
                            .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                  ( error ) => {
                                    // console.log( error );
                                    expect( error ).to.be.an( Error );
                                    expect( error.message === errmsg ).to.be.ok();
                                    done();
                             });
                       }).catch(( error ) => { done( error ); });
                     }).not.to.throwException();
    });
    it( "should be callable without parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} but get rejected (missing options.node.exec)", function ( done ) {
        const promise = checkoutdated.toArgs( env.grunt, env.task );
        const errmsg  = "execute: Missing property 'options.node.exec'.";
        expect(() => { promise.then(( obj ) => {
                         delete obj.opts.node.exec;
                         return tasks.execute( env.grunt, env.task, obj )
                            .then(( value ) => { done( new Error( "Should be rejected!" )); },
                                  ( error ) => {
                                    // console.log( error );
                                    expect( error ).to.be.an( Error );
                                    expect( error.message === errmsg ).to.be.ok();
                                    done();
                             });
                       }).catch(( error ) => { done( error ); });
                     }).not.to.throwException();
    });
    it( "should be callable without parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} and resolve (options.quiet === true, dryrun)", function ( done ) {
        const promise = checkoutdated.toArgs( env.grunt, env.task );
        expect(() => { promise.then(( obj ) => {
                        obj.opts.quiet  = true;
                        obj.opts.dryrun = true;
                        return tasks.execute( env.grunt, env.task, obj )
                                    .then(( value ) => {
                                            // console.log( value );
                                            done();
                                     });
                       }).catch(( error ) => { done( error ); });
                     }).not.to.throwException();
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} and resolve with the spawn result (options.quiet === true)", async function () {
        const obj = await checkoutdated.toArgs( env.grunt, env.task );
        obj.opts.quiet = true;
        const value = await tasks.execute( fakeGrunt( null, spawnResult ), env.task, obj );
        expect( value        ).to.be( obj );
        expect( value.result ).to.be( spawnResult );
    });
    it( "should be callable with parameters 'grunt' {grunt}, 'task' {task} and 'obj' {object} but get rejected if spawning fails", async function () {
        const obj = await checkoutdated.toArgs( env.grunt, env.task );
        try {
          await tasks.execute( fakeGrunt( spawnError ), env.task, obj );
        }
        catch ( error ) {
          expect( error      ).to.be( spawnError );
          expect( obj.result ).to.be( undefined  );
          return;
        }
        throw new Error( "Should be rejected!" );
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

    // returns the error 'promise' rejects with
    async function rejection( promise ) {
      try { await promise; } catch ( error ) { return error; }
      throw new Error( "Should be rejected!" );
    }

    [[ false, "inherit" ], [ true, "ignore" ]].forEach(([ quiet, stdio ]) => {
      const message = `Will execute (stdio: '${ stdio }'): /some/node check-outdated.js --global`;

      it( `should start check-outdated and log verbose without 'dryrun' (quiet: ${ quiet })`, async function () {
          const grunt = recordinggrunt( stubSpawn( null, spawnResult ));
          const value = await tasks.execute( grunt, undefined, wrapper({ dryrun: false, quiet }));
          expect( value.result              ).to.be( spawnResult );
          expect( grunt.calls.log           ).to.eql([ ]);
          expect( grunt.calls.verbose       ).to.eql([ message ]);
          expect( grunt.calls.spawn.length  ).to.be( 1 );
          const { cmd, args, opts } = grunt.calls.spawn[ 0 ];
          expect( cmd        ).to.be( "/some/node" );
          expect( args       ).to.eql([ "check-outdated.js", "--global" ]);
          expect( opts.cwd   ).to.be( "/some/where" );
          expect( opts.stdio ).to.be( stdio );
      });
      it( `should only log the command line with 'dryrun', even if spawning would fail (quiet: ${ quiet })`, async function () {
          const grunt = recordinggrunt( stubSpawn( spawnError ));
          const value = await tasks.execute( grunt, undefined, wrapper({ dryrun: true, quiet }));
          expect( value.result        ).to.be( undefined );
          expect( grunt.calls.log     ).to.eql([ message ]);
          expect( grunt.calls.verbose ).to.eql([ ]);
          expect( grunt.calls.spawn   ).to.eql([ ]);
      });
    });
    it( "should reject without 'dryrun' if check-outdated fails", async function () {
        const grunt = recordinggrunt( stubSpawn( spawnError ));
        const obj   = wrapper({ dryrun: false });
        expect( await rejection( tasks.execute( grunt, undefined, obj ))).to.be( spawnError );
        expect( grunt.calls.spawn.length ).to.be( 1 );
        expect( obj.result ).to.be( undefined );
    });
    it( "should reject without 'dryrun' if 'grunt.util.spawn' throws", async function () {
        const thrown = new TypeError( "spawn threw" );
        const grunt  = recordinggrunt(() => { throw thrown; });
        const obj    = wrapper({ dryrun: false });
        expect( await rejection( tasks.execute( grunt, undefined, obj ))).to.be( thrown );
        expect( obj.result ).to.be( undefined );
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
    it( "should be callable with parameters 'grunt' {grunt} and 'task' {task} and resolve with the spawn result", async function () {
        const value = await withSpawn( stubSpawn( null, spawnResult ),
                                       () => tasks.runTask( env.grunt, env.task ));
        expect( value.result ).to.be( spawnResult );
    });
    it( "should be callable with parameters 'grunt' {grunt} and 'task' {task} but get rejected if spawning fails", async function () {
        try {
          await withSpawn( stubSpawn( spawnError ), () => tasks.runTask( env.grunt, env.task ));
        }
        catch ( error ) {
          expect( error ).to.be( spawnError );
          return;
        }
        throw new Error( "Should be rejected!" );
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
    async function withRunTask( runTask, fn ) {
      const original = tasks.runTask;
      tasks.runTask = runTask;
      try     { return await fn(); }
      finally { tasks.runTask = original; }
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
      it( `should use 'runTask' if 'run' is ${ value }`, async function () {
          const calls = [ ];
          const grunt = gruntstub();
          const t     = taskstub();
          await withRunTask(( g, task ) => { calls.push({ grunt: g, task }); return Promise.resolve(); },
                            () => {
                              tasks.createTaskFunction( grunt, value ).call( t.task );
                              return t.finished;
                            });
          expect( calls.length     ).to.be( 1      );
          expect( calls[ 0 ].grunt ).to.be( grunt  );
          expect( calls[ 0 ].task  ).to.be( t.task );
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
    it( "should pass 'grunt' and the task to 'run'", async function () {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        tasks.createTaskFunction( grunt, deferred.run ).call( t.task );
        await tick();
        expect( deferred.calls.length     ).to.be( 1      );
        expect( deferred.calls[ 0 ].grunt ).to.be( grunt  );
        expect( deferred.calls[ 0 ].task  ).to.be( t.task );
    });
    it( "should not finish the task before 'run' has settled", async function () {
        const deferred = deferredrun();
        const t        = taskstub();
        tasks.createTaskFunction( gruntstub(), deferred.run ).call( t.task );
        await tick();
        expect( t.calls.done.length ).to.be( 0 );
        deferred.resolve();
        await t.finished;
        expect( t.calls.done.length ).to.be( 1 );
    });
    it( "should call 'done()' without arguments if 'run' resolves", async function () {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        tasks.createTaskFunction( grunt, deferred.run ).call( t.task );
        deferred.resolve( "some result" );
        expect( await t.finished ).to.eql( [ ] );
        expect( grunt.errors     ).to.eql( [ ] );
    });
    it( "should log the error and call 'done( false )' if 'run' rejects", async function () {
        const grunt    = gruntstub();
        const deferred = deferredrun();
        const t        = taskstub();
        const error    = new Error( "run failed" );
        tasks.createTaskFunction( grunt, deferred.run ).call( t.task );
        deferred.reject( error );
        expect( await t.finished ).to.eql( [ false ] );
        expect( grunt.errors     ).to.eql( [ error ] );
    });
    it( "should log the error and call 'done( false )' if 'run' throws", async function () {
        const grunt = gruntstub();
        const t     = taskstub();
        const error = new Error( "run failed" );
        tasks.createTaskFunction( grunt, () => { throw error; }).call( t.task );
        expect( await t.finished ).to.eql( [ false ] );
        expect( grunt.errors     ).to.eql( [ error ] );
    });
    it( "should log what to do and call 'done( false )' if check-outdated is missing (#110)", async function () {
        const original = checkoutdated.getCheckOutdatedPath;
        const cause    = Object.assign( new Error( "resolve failed" ), { code: "MODULE_NOT_FOUND" });
        const grunt    = gruntstub();
        const t        = taskstub();
        t.task.options = () => ({ });
        checkoutdated.getCheckOutdatedPath = () => original(() => { throw cause; });
        try {
          tasks.createTaskFunction( grunt ).call( t.task );
          expect( await t.finished ).to.eql( [ false ] );
        }
        finally { checkoutdated.getCheckOutdatedPath = original; }
        expect( grunt.errors.length       ).to.be( 1 );
        expect( grunt.errors[ 0 ].message ).to.be( "Cannot resolve the peer dependency 'check-outdated' (MODULE_NOT_FOUND). " +
                                                   "Please run: \"npm install --save-dev check-outdated\"" );
    });
    it( "should register a task function created by 'createTaskFunction'", async function () {
        let   callArgs;
        const grunt = gruntstub();
        grunt.registerMultiTask = ( ...args ) => { callArgs = args; };
        tasks.registerMultiTask( grunt );
        expect( callArgs[ 2 ]).to.be.a( "function" );
        const t = taskstub();
        callArgs[ 2 ].call( t.task );
        expect( t.calls.async ).to.be( 1 );
        // the stubs provide neither grunt API nor task options, so the real 'runTask' fails
        expect( await t.finished ).to.eql( [ false ] );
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
