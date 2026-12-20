/**
 *  src/lib/tasks/checkoutdated.js: grunt-check-outdated
 *
 *  Registers the multi-task check_outdated and runs check-outdated.
 *
 *  @module grunt-check-outdated/tasks/checkoutdated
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

const fs        = require( "fs" );

const constants = require( "../constants" );
const options   = require( "../options/checkoutdated" );

/**
 *  Stringtable initializer
 *  @ignore
 */
function _init_STRINGS() {
  const execute         = "execute";
  const missingproperty = "Missing property";

  return {
    ERROR_MSG_MISSING_PARAM:        `${ execute }: Missing parameter 'obj'.`,
    ERROR_MSG_MISSING_ARGS:         `${ execute }: ${ missingproperty } 'obj.args'.`,
    ERROR_MSG_MISSING_OPTS:         `${ execute }: ${ missingproperty } 'obj.opts'.`,
    ERROR_MSG_MISSING_CWD:          `${ execute }: ${ missingproperty } 'options.cwd'.`,
    ERROR_MSG_MISSING_NODEEXEC:     `${ execute }: ${ missingproperty } 'options.node.exec'.`,
    IGNORE:                         "ignore",
    INHERIT:                        "inherit"
  };
}

/**
 *  Stringtable
 *  @ignore
 */
const _STRINGS = _init_STRINGS();

/**
 *  Returns the error to report if the start of a process failed.
 *
 *  Node.js reports a missing working directory as ENOENT of the command, not
 *  of the directory. If `cwd` is the reason, the returned error names it and
 *  keeps the original error in `cause`; any other error is returned unchanged.
 *  @ignore
 */
function _toSpawnError( error, cwd ) {
  if (( ! error.syscall ) || ( typeof cwd !== "string" )) { return error; }
  if ( ! fs.existsSync( cwd )) {
    return new Error( `cwd: '${ cwd }' does not exist`, { cause: error });
  }
  if ( ! fs.statSync( cwd ).isDirectory()) {
    return new Error( `cwd: '${ cwd }' is not a directory`, { cause: error });
  }
  return error;
}

/**
 * Promisified adapter for `grunt.util.spawn`.
 *
 * Wraps the callback-based `grunt.util.spawn` API into a Promise so it can be
 * consumed via async/await without mixing callback and business logic.
 * The Promise resolves with the spawn result or rejects with the execution error.
 *
 * @param {grunt} grunt
 *        The Grunt runtime instance providing `grunt.util.spawn`.
 * @param {Object} config
 *        Spawn configuration passed through to `grunt.util.spawn`.
 * @param {string} config.cmd
 *        Executable to run.
 * @param {Array<string>} config.args
 *        Command-line arguments passed to the executable.
 * @param {Object} config.opts
 *        Options object forwarded to the spawn call (env, cwd, stdio).
 *
 * @returns {Promise<Object>}
 *          Resolves with the spawn result object provided by Grunt,
 *          or rejects with an Error if the process cannot be started or fails.
 *          The message names `config.opts.cwd` if it does not exist or is not
 *          a directory (#138).
 */
module.exports.spawnAsync = function spawnAsync(grunt, config) {
  return new Promise(( resolve, reject ) => {
    const fail = ( error ) => { reject( _toSpawnError( error, config?.opts?.cwd )); };
    try {
      const child = grunt.util.spawn( config, ( error, result ) => {
        if ( error ) { reject( error );   }
        else         { resolve( result ); }
      });
      // Grunt does not handle this event; there is no child if it did not find the command
      child?.on( "error", fail );
    }
    catch ( error ) { fail( error ); }
  });
}

/**
 *  Return a promise for executing
 *    'node --[node opts] check-outdated --[opts]'
 *
 *  @param  {grunt}       grunt the runtime 'instance' of grunt.
 *  @param  {grunt.task}  task  the current task
 *  @param  {Object}      obj wrapper for options and arguments.
 */
module.exports.execute = async function execute( grunt, task, obj ) {
  if ( ! obj ) {
       throw new Error( _STRINGS.ERROR_MSG_MISSING_PARAM );
  }

  if ( ! obj.args ) {
       throw new Error( _STRINGS.ERROR_MSG_MISSING_ARGS );
  }

  if ( ! obj.opts ) {
       throw new Error( _STRINGS.ERROR_MSG_MISSING_OPTS );
  }

  const args    = obj.args;
  const options = obj.opts;

  if ( ! options.cwd ) {
        throw new Error( _STRINGS.ERROR_MSG_MISSING_CWD );
  }

  if ( ! options.node.exec ) {
        throw new Error( _STRINGS.ERROR_MSG_MISSING_NODEEXEC );
  }

  const env   = { ...process.env };
  const cwd   = options.cwd;
  const stdio = options.quiet ? _STRINGS.IGNORE : _STRINGS.INHERIT;
  const opts  = { env, cwd, stdio };
  const cmd   = options.node.exec;

  const logmsg = `Will execute (stdio: '${ stdio }'): ${ cmd } ${ args.join( " " )}`;

  if ( options.dryrun ) {
        grunt.log.ok( logmsg );
        return obj;
  }
  else grunt.verbose.ok( logmsg );

  const result = await module.exports.spawnAsync(grunt, { cmd, args, opts });
  obj.result = result;

  return obj;
}

/**
 *  Run the check-outdated task.
 *
 *  @return {Promise} ... required by callee to terminate async call (on "then")
 */
module.exports.runTask = async function runTask( grunt, task ) {
  const obj = await options.toArgs(grunt, task);
  return module.exports.execute(grunt, task, obj);
}

/**
 *  Error message used when the Grunt instance is missing.
 *  @ignore
 */
const MSG_GRUNT_EXPECTED = "createTaskFunction: missing parameter 'grunt'";

/**
 *  Creates the function Grunt calls when the 'check_outdated' task runs.
 *
 *  Grunt ignores a Promise returned by a task function. The created
 *  function therefore marks itself as asynchronous with `this.async()`
 *  and finishes the task only after `run` has settled: with `done()` if
 *  it resolves, with `done( false )` after logging the error if it
 *  rejects or throws.
 *
 *  @param  {grunt}    grunt the runtime 'instance' of grunt, passed to `run`.
 *  @param  {Function} [run] runs the task and returns a Promise; defaults to `runTask`.
 *  @return {Function} the task function; Grunt calls it with the task as `this`.
 *  @throws {TypeError} if `grunt` is missing.
 */
module.exports.createTaskFunction = function createTaskFunction( grunt, run ) {
  if ( ! grunt ) { throw new TypeError( MSG_GRUNT_EXPECTED ); }
  return function taskFunction() {
    const task   = this;
    const done   = task.async();
    const runner = run ?? module.exports.runTask;
    Promise.resolve().then(() => runner( grunt, task ))
                     .then((       ) => { done(); },
                           ( error ) => { grunt.log.error( error ); done( false ); });
  };
}

/**
 *  Registers the 'check_outdated' multitask.
 *
 *  Note:
 *  - The task function comes from `createTaskFunction`.
 *  - Any errors thrown in lower-level functions (e.g., `execute`, `toArgs`, `spawnAsync`)
 *    reject the run; the error is logged and `done(false)` fails the task.
 *
 *  @param  {grunt} grunt
 */
module.exports.registerMultiTask = function registerMultiTask( grunt ) {
  grunt.registerMultiTask( constants.TASKNAME, constants.TASKDESCRIPTION,
                           module.exports.createTaskFunction( grunt ));
}
