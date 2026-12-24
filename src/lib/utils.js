/**
 *  src/lib/utils.js: grunt-check-outdated
 *
 *  Helper functions of the options and tasks modules: the path of a module,
 *  checks of option values and the errors of a process that failed to start
 *  or failed.
 *
 *  @module grunt-check-outdated/utils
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

const fs        = require( "fs"   );
const util      = require( "util" );

/**
 *  Resolves a module path from the location of this plugin.
 *
 *  @function module:grunt-check-outdated/utils.resolve
 *  @param   {string} id  The module path, e.g. `check-outdated/check-outdated.js`
 *  @returns {string}     The file name, as `require.resolve` returns it
 *  @throws  {Error}      The error of `require.resolve`: code `MODULE_NOT_FOUND`
 *                        if the module cannot be found; a `TypeError` if `id`
 *                        is `null` or `undefined`
 */
module.exports.resolve = function resolve( id ) {
  return require.resolve( id );
}

/**
 *  Returns whether `value` is a non-empty string primitive.
 *
 *  @function module:grunt-check-outdated/utils.isNonEmptyString
 *  @param   {*}       value The value to test
 *  @returns {boolean}       `true` for a string with at least one character;
 *                           `false` for anything else, also `null`,
 *                           `undefined` and boxed strings
 */
module.exports.isNonEmptyString = function isNonEmptyString( value ) {
  return ( typeof value === "string" ) && ( value.length > 0 );
}

/**
 *  The kinds of option values (#98): for each kind the valid values, as the
 *  error message names them, and the test for them. `null` and `undefined`
 *  pass no test.
 *
 *  @constant module:grunt-check-outdated/utils.KINDS
 *  @type {Object<string, {expected: string, test: Function}>}
 */
module.exports.KINDS = {
  boolean:  { expected: "true or false",
              test:     ( value ) => typeof value === "boolean" },
  string:   { expected: "a non-empty string",
              test:     ( value ) => module.exports.isNonEmptyString( value ) },
  strings:  { expected: "an array of non-empty strings",
              test:     ( value ) => Array.isArray( value ) &&
                                     value.every(( item ) => module.exports.isNonEmptyString( item )) },
  columns:  { expected: "a non-empty array of non-empty strings",
              test:     ( value ) => Array.isArray( value ) && ( value.length > 0 ) &&
                                     value.every(( item ) => module.exports.isNonEmptyString( item )) },
  count:    { expected: "a non-negative integer or false",
              test:     ( value ) => ( value === false ) || ( Number.isInteger( value ) && ( value >= 0 )) }
};

/**
 *  Returns the error for an invalid option value.
 *
 *  @function module:grunt-check-outdated/utils.invalid
 *  @param   {string}    path     The path of the option, e.g. `node.exec`
 *  @param   {string}    expected The valid values, e.g. `true or false`
 *  @param   {*}         value    The invalid value
 *  @returns {TypeError}          The error with the message
 *                                `Invalid value for option '<path>': expected <expected>, got <value>`;
 *                                `value` is shown as `util.inspect` shows it,
 *                                `null` and `undefined` in `path` and
 *                                `expected` as text
 */
module.exports.invalid = function invalid( path, expected, value ) {
  return new TypeError( `Invalid value for option '${ path }': expected ${ expected }, got ${ util.inspect( value )}` );
}

/**
 *  Returns whether `value` means "not set".
 *
 *  @function module:grunt-check-outdated/utils.isUnset
 *  @param   {*}       value The value to test
 *  @returns {boolean}       `true` for `undefined` and `null`, `false` for
 *                           anything else
 */
module.exports.isUnset = function isUnset( value ) {
  return ( value === undefined ) || ( value === null );
}

/**
 *  Returns the option object `value`.
 *
 *  @function module:grunt-check-outdated/utils.object
 *  @param   {Object}    [value] The value of the option
 *  @param   {string}    path    The path of the option, named in the error
 *  @returns {Object}            `value` itself if it is a plain object (its
 *                               prototype is `Object.prototype` or `null`);
 *                               a new `{ }` if it is `null` or `undefined`
 *  @throws  {TypeError}         If `value` is set, but no plain object
 *                               (see `invalid`)
 */
module.exports.object = function object( value, path ) {
  if ( module.exports.isUnset( value )) { return { }; }
  const proto = ( typeof value === "object" ) ? Object.getPrototypeOf( value ) : undefined;
  if (( proto !== Object.prototype ) && ( proto !== null )) {
        throw module.exports.invalid( path, "an object", value );
  }
  return value;
}

/**
 *  Copies the known keys of `schema` from `source` into `defaults`, after
 *  checking their values. Unset values keep the default, unknown keys of
 *  `source` are ignored, arrays are copied.
 *
 *  @function module:grunt-check-outdated/utils.take
 *  @param   {Object}    source   The options to take the values from
 *  @param   {string}    prefix   Put in front of a key in the error message,
 *                                e.g. `node.`; `null` and `undefined` as text
 *  @param   {Object}    defaults The defaults; changed and returned
 *  @param   {Object<string, string>} schema The known keys and their kinds
 *                                (see `KINDS`)
 *  @returns {Object}             `defaults` with the set values of `source`
 *  @throws  {TypeError}          If a value of `source` is invalid for its
 *                                kind (see `invalid`); also if `source` or
 *                                `schema` is `null` or `undefined`, or if
 *                                `defaults` is and a value is set
 */
module.exports.take = function take( source, prefix, defaults, schema ) {
  for ( const [ key, kind ] of Object.entries( schema )) {
        const value = source[ key ];
        if ( module.exports.isUnset( value )) { continue; }
        if ( ! module.exports.KINDS[ kind ].test( value )) {
              throw module.exports.invalid( `${ prefix }${ key }`, module.exports.KINDS[ kind ].expected, value );
        }
        defaults[ key ] = Array.isArray( value ) ? [ ...value ] : value;
  }
  return defaults;
}

/**
 *  Returns the error to report if the start of a process failed.
 *
 *  Node.js reports a missing working directory as ENOENT of the command, not
 *  of the directory. If `cwd` is the reason, the returned error names it and
 *  keeps the original error in `cause`; any other error is returned unchanged.
 *
 *  @function module:grunt-check-outdated/utils.toSpawnError
 *  @param   {Error}  error The error of the start
 *  @param   {string} [cwd] The working directory of the process
 *  @returns {Error}        A new error if `error` comes from the operating
 *                          system (`syscall`) and `cwd` does not exist or is
 *                          no directory; otherwise `error`
 *  @throws  {TypeError}    If `error` is `null` or `undefined`
 */
module.exports.toSpawnError = function toSpawnError( error, cwd ) {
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
 *  Returns the error to report if check-outdated was started, but failed.
 *
 *  The message of Grunt is only the captured output of stderr, which is empty
 *  for `stdio: "inherit"` and `"ignore"`. The returned error names
 *  check-outdated and the exit code or the signal that ended the process,
 *  followed by that output, and keeps the original error in `cause` (#153).
 *  check-outdated ends with exit code 1 both for outdated dependencies and
 *  for its own errors.
 *
 *  @function module:grunt-check-outdated/utils.toExitError
 *  @param   {Error}  error   The error of Grunt
 *  @param   {Object} [child] The child process that `grunt.util.spawn` returned
 *  @returns {Error}          A new error; `error` unchanged without `child`
 *                            (Grunt did not find the command)
 *  @throws  {TypeError}      If `child` is set and `error` is `null` or
 *                            `undefined`
 */
module.exports.toExitError = function toExitError( error, child ) {
  if ( ! child ) { return error; }
  const reason  = child.signalCode ? `was ended by signal ${ child.signalCode }`
                                   : `failed with exit code ${ child.exitCode }`;
  const output  = error.message ? `:\n${ error.message }` : "";
  return new Error( `'check-outdated' ${ reason }${ output }`, { cause: error });
}
