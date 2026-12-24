/**
 *  src/lib/options/checkoutdated.js: grunt-check-outdated
 *
 *  Validates the options of the task, reads the environment variable DRYRUN
 *  and converts the options into the arguments of the check-outdated command
 *  line.
 *
 *  @module grunt-check-outdated/options/checkoutdated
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

const util  = require( "util" );
const utils = require( "../utils" );

/**
 *  Stringtable initializer
 *  @ignore
 */
function _init_STRINGS() {
  const errormsg  = `checkoutdated.js - Function 'toArgs': missing parameter`;

  return {
    COLUMN_CURRENT:                   "current",
    COLUMN_LATEST:                    "latest",
    COLUMN_NAME:                      "name",
    COLUMN_WANTED:                    "wanted",
    ERROR_MSG_INVALID_DRYRUN_ENV:     "Invalid value for environment variable 'DRYRUN': expected \"true\" or \"false\", got",
    ERROR_MSG_MISSING_GRUNT:          `${ errormsg } 'grunt'.`,
    ERROR_MSG_MISSING_TASK:           `${ errormsg } 'task'.`,
    ERROR_PEER_DEPENDENCY:            "Cannot resolve the peer dependency 'check-outdated'",
    ERROR_PEER_DEPENDENCY_HINT:       "Please run: \"npm install --save-dev check-outdated\"",
    FALSE:                            `${ false }`,
    OPTIONS_COLUMNS:                  "--columns",
    OPTIONS_DEPTH:                    "--depth",
    OPTIONS_GLOBAL:                   "--global",
    OPTIONS_IGNORE_DEV_DEPENDENCIES:  "--ignore-dev-dependencies",
    OPTIONS_IGNORE_LINKED_PACKAGES:   "--ignore-linked-packages",
    OPTIONS_IGNORE_PACKAGES:          "--ignore-packages",
    OPTIONS_IGNORE_PRE_RELEASES:      "--ignore-pre-releases",
    OPTIONS_IGNORE_RESOLUTION_DEPS:   "--ignore-resolution-dependencies",
    OPTIONS_MIN_AGE:                  "--min-age",
    OPTIONS_MIN_AGE_PATCH:            "--min-age-patch",
    OPTIONS_PREFERWANTED:             "--prefer-wanted",
    OPTIONS_TYPES:                    "--types",
    PATH_CHECK_OUTDATED:              "check-outdated/check-outdated.js",
    TRUE:                             `${ true }`
  };
}

/**
 *  Stringtable
 *  @ignore
 */
const _STRINGS = _init_STRINGS();

/**
 *  Values of the environment variable `DRYRUN` and their meaning (#156).
 *  @ignore
 */
const _DRYRUN_ENV = { "true": true, "false": false };

/**
 *  Returns the path to the script of check-outdated.
 *
 *  @param  {Function} [resolve] returns the file name for a module path and
 *                     throws if it cannot be resolved; defaults to
 *                     `require.resolve` (also for `null`).
 *  @return {string}   path to check-outdated
 *  @throws {Error}    if check-outdated cannot be resolved. The message names
 *                     the error code and the command that installs
 *                     check-outdated, `cause` is the original error (#110).
 */
module.exports.getCheckOutdatedPath = function getCheckOutdatedPath( resolve ) {
  try { return ( resolve ?? utils.resolve )( _STRINGS.PATH_CHECK_OUTDATED ); }
  catch ( cause ) {
    throw new Error( `${ _STRINGS.ERROR_PEER_DEPENDENCY } (${ cause.code }). ${ _STRINGS.ERROR_PEER_DEPENDENCY_HINT }`, { cause });
  }
}

/**
 *  Determines whether the task runs as a dry run (#156). The first of
 *  these that is set applies:
 *
 *  1. the option `dryrun`: `true` or `false`; `null` and `undefined`
 *     count as not set;
 *  2. the environment variable `DRYRUN`: `"true"` or `"false"`; not set
 *     or `""` counts as not set;
 *  3. the default `false`.
 *
 *  `DRYRUN` is read only if the option is not set.
 *
 *  @param   {boolean|null} [value]  The value of the option `dryrun`
 *  @returns {boolean}               `true` for a dry run
 *  @throws  {TypeError}             If `value` is neither `true`, `false`,
 *                                   `null` nor `undefined`, or if the option
 *                                   is not set and `DRYRUN` is neither
 *                                   `"true"`, `"false"` nor `""`. Strings
 *                                   are not accepted as option values.
 */
module.exports.getDryrun = function getDryrun( value ) {
  if ( ! utils.isUnset( value )) {
    if ( ! utils.KINDS.boolean.test( value )) {
         throw utils.invalid( "dryrun", utils.KINDS.boolean.expected, value );
    }
    return value;
  }

  const env = process.env.DRYRUN;
  if (( env === undefined ) || ( env === "" )) { return module.exports.getOptions().dryrun; }
  if ( ! Object.hasOwn( _DRYRUN_ENV, env )) {
       throw new TypeError( `${ _STRINGS.ERROR_MSG_INVALID_DRYRUN_ENV } ${ util.inspect( env )}` );
  }
  return _DRYRUN_ENV[ env ];
}

/**
 *  Returns default settings for basic check-outdated options.
 *
 *  @return {object} default settings for basic check-outdated options.
 */
module.exports.getChkOutdatedOptions = function getChkOutdatedOptions() {
  return {
    columns:      [
                    _STRINGS.COLUMN_NAME,
                    _STRINGS.COLUMN_CURRENT,
                    _STRINGS.COLUMN_WANTED,
                    _STRINGS.COLUMN_LATEST
                  ],
    depth:        false,
    global:       false,
    minage:       false,
    minagepatch:  false,
    opts:         [ ],
    preferwanted: false,
    types:        [ ]
  };
}

/**
 *  Returns default settings for basic check-outdated ignore options.
 *
 *  @return {object} default settings for basic check-outdated ignore options.
 */
module.exports.getChkOutdatedIgnoreOptions = function getChkOutdatedIgnoreOptions() {
  return {
    prereleases:            false,
    devdependencies:        false,
    resolutiondependencies: false,
    linkedpackages:         false,
    packages:               [ ]
  };
}

/**
 *  Defines and returns the set of options that is passed to task 'check_outdated'.
 *
 *  @return {Object}  check_outdated default options
 */
module.exports.getOptions = function getOptions() {
  return {
    cwd:              process.cwd(),    // working directory for check-outdated run
    dryrun:           false,            // dry run - do nothing just print cmd line
    quiet:            false             // no output of check-outdated
  };
}

/**
 *  Returns grunt task specific options for 'check_outdated'.
 *
 *  Note:
 *  - The options of the task are validated as the README, section
 *    "option values", describes it (#98): not set, `undefined` and `null`
 *    apply the default; unknown keys are ignored and not passed on; any
 *    other invalid value throws.
 *  - Column names and update types are not checked; check-outdated
 *    validates them.
 *  - Array-valued options (notably `checkoutdated.columns`) are treated as
 *    *explicit overrides*:
 *      If the user specifies an array in the task configuration, it fully
 *      replaces the corresponding default array.
 *  - The options of the task are not changed; the result holds copies.
 *  - The options are copied with `structuredClone` first, which rejects a
 *    function anywhere in them, also under an unknown key; the task has no
 *    check of its own for functions (#182).
 *  - `dryrun` is determined by `getDryrun`: if the option is not set, the
 *    environment variable `DRYRUN` decides (#156).
 *
 *  @param  {grunt.task}  task
 *
 *  @return {Object}  'check_outdated' options for grunt task
 *  @throws {DOMException} `DataCloneError`, if the options hold a function
 *  @throws {TypeError} if an option has an invalid value, with the message
 *          `Invalid value for option '<path>': expected <valid values>, got <value>`,
 *          or if `DRYRUN` decides and has an invalid value
 */
module.exports.getTaskOptions = function getTaskOptions( task ) {
  const taskopts  = structuredClone( task.options());                         // #182
  const nodeopts  = utils.object( taskopts.node,          "node" );                 // #97
  const checkopts = utils.object( taskopts.checkoutdated, "checkoutdated" );        // #96
  const ignopts   = utils.object( checkopts.ignore,       "checkoutdated.ignore" );

  const options   = utils.take( taskopts, "", module.exports.getOptions(), {
                      cwd:                    "string",
                      quiet:                  "boolean" });
  options.dryrun  = module.exports.getDryrun( taskopts.dryrun );                   // #156
  options.node    = utils.take( nodeopts, "node.", { }, {
                      exec:                   "string",
                      options:                "strings" });
  options.checkoutdated = utils.take( checkopts, "checkoutdated.", module.exports.getChkOutdatedOptions(), {
                      exec:                   "string",
                      columns:                "columns",
                      depth:                  "count",
                      minage:                 "count",
                      minagepatch:            "count",
                      global:                 "boolean",
                      preferwanted:           "boolean",
                      types:                  "strings",
                      opts:                   "strings" });
  options.checkoutdated.ignore = utils.take( ignopts, "checkoutdated.ignore.", module.exports.getChkOutdatedIgnoreOptions(), {
                      prereleases:            "boolean",
                      devdependencies:        "boolean",
                      resolutiondependencies: "boolean",
                      linkedpackages:         "boolean",
                      packages:               "strings" });
  return options;
}

/**
 *  Converts grunt task specific options for 'check_outdated' to an array
 *  of arguments for the check-outdated CLI.
 *
 *  Note:
 *  - Without `options`, the options of `task` are validated by
 *    [getTaskOptions]{@link module:grunt-check-outdated/options/checkoutdated.getTaskOptions}
 *    before any argument is built (#98).
 *  - `options`, if given, must be a result of `getTaskOptions`; it is not
 *    validated again.
 *  - Column names, update types and the content of `checkoutdated.opts`
 *    are passed on unchanged; check-outdated validates them.
 *  - Responsibility of `toArgs` is only to consistently transform the merged task options
 *    into CLI arguments for the spawn call.
 *
 *  @param {grunt} grunt
 *  @param {grunt.task} task
 *  @param {Object} [options] optional task options, as returned by `getTaskOptions`
 *  @return {Object} `{ args, opts }`: the arguments of the command line and
 *          the task options
 *  @throws {Error} if `grunt` or `task` is `null` or `undefined`
 *  @throws {TypeError} the error of `getTaskOptions` if an option has an
 *          invalid value
 *  @throws {Error} the error of `getCheckOutdatedPath` if check-outdated is
 *          missing
 */
module.exports.toArgs = function toArgs( grunt, task, options ) {
  if (( grunt === null ) || ( grunt === undefined )) {
        throw new Error( _STRINGS.ERROR_MSG_MISSING_GRUNT );
  }

  if (( task === null ) || ( task === undefined )) {
        throw new Error( _STRINGS.ERROR_MSG_MISSING_TASK );
  }

  options = options ?? module.exports.getTaskOptions( task );

  const args    = [ ];
  const retval  = { args, opts: options };

  /*
    *  node execution path
    */
  if ( ! options.node.exec ) {
        options.node.exec = process.execPath;
  }

  /*
    *  node options (if any)
    */
  if (( options.node.options ) &&
      ( Array.isArray( options.node.options ))) {
        options.node.options.forEach(( option ) => {
          args.push( option );
        });
  }

  /*
    *  check-outdated:  Set path to check-outdated
    */
  if ( ! options.checkoutdated.exec ) {
        options.checkoutdated.exec = module.exports.getCheckOutdatedPath();
  }
  args.push( options.checkoutdated.exec );

  /*
    *  check-outdated:  set flags for ignores
    */
  if ( options.checkoutdated.ignore ) {
        if ( options.checkoutdated.ignore.prereleases === true ) {
            args.push( _STRINGS.OPTIONS_IGNORE_PRE_RELEASES );
        }
        if ( options.checkoutdated.ignore.devdependencies === true ) {
            args.push( _STRINGS.OPTIONS_IGNORE_DEV_DEPENDENCIES );
        }
        if ( options.checkoutdated.ignore.resolutiondependencies === true ) {
            args.push( _STRINGS.OPTIONS_IGNORE_RESOLUTION_DEPS );
        }
        if ( options.checkoutdated.ignore.linkedpackages === true ) {
            args.push( _STRINGS.OPTIONS_IGNORE_LINKED_PACKAGES );
        }
        if (( options.checkoutdated.ignore.packages ) &&
            (( Array.isArray( options.checkoutdated.ignore.packages ) &&
            ( options.checkoutdated.ignore.packages.length > 0 )))) {
              const s = options.checkoutdated.ignore.packages.join( "," );
              args.push( _STRINGS.OPTIONS_IGNORE_PACKAGES, s );
        }
  }

  /*
    *  check-outdated: columns and position
    */
  if (( options.checkoutdated.columns ) &&
      ( Array.isArray( options.checkoutdated.columns ))) {
        const s = options.checkoutdated.columns.join( "," );
        args.push( _STRINGS.OPTIONS_COLUMNS, s );
  }

  /*
    *  check-outdated:  depth
    *                   getTaskOptions validates it: false or a non-negative
    *                   integer (#98). Called directly with other options,
    *                   toArgs passes every value except false, undefined and
    *                   null on unchanged (0 included).
    */
  if (( options.checkoutdated.depth !== false     ) &&
      ( options.checkoutdated.depth !== undefined ) &&
      ( options.checkoutdated.depth !== null      )) {
        args.push( _STRINGS.OPTIONS_DEPTH, options.checkoutdated.depth );
  }

  /*
    *  check-outdated:  types
    *                   Passed on only as a non-empty array (like ignore.packages).
    */
  if (( Array.isArray( options.checkoutdated.types )) &&
      ( options.checkoutdated.types.length > 0 )) {
        args.push( _STRINGS.OPTIONS_TYPES, options.checkoutdated.types.join( "," ));
  }

  /*
    *  check-outdated:  minage, minagepatch
    *                   getTaskOptions validates them: false or a non-negative
    *                   integer (#98). Called directly with other options,
    *                   toArgs passes every value except false, undefined and
    *                   null on unchanged (0 included).
    */
  [[ options.checkoutdated.minage,      _STRINGS.OPTIONS_MIN_AGE       ],
   [ options.checkoutdated.minagepatch, _STRINGS.OPTIONS_MIN_AGE_PATCH ]].forEach(([ value, flag ]) => {
    if (( value !== false     ) &&
        ( value !== undefined ) &&
        ( value !== null      )) {
          args.push( flag, value );
    }
  });

  /*
    *  check-outdated:  global
    */
  if ( options.checkoutdated.global === true ) {
        args.push( _STRINGS.OPTIONS_GLOBAL );
  }


  /*
    *  check-outdated:  preferwanted
    */
  if ( options.checkoutdated.preferwanted === true ) {
        args.push( _STRINGS.OPTIONS_PREFERWANTED );
  }

  /*
    *  check-outdated:  Set additional options
    *                   This is an array where developers can pass options,
    *                   which are not covered by grunt-check-outdated.
    *                   getTaskOptions makes it an array (default [ ], #98).
    */
  options.checkoutdated.opts.forEach(( option ) => {
    args.push( option );
  });

  return retval;
}
