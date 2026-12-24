/**
 *  src/lib/options/index.js: grunt-check-outdated
 *
 *  Interface of the options modules.
 *
 *  @module grunt-check-outdated/options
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

const checkoutdated = require( "./checkoutdated" );

/**
 *  Converts task-specific options for the `check_outdated` task into
 *  the arguments of the `check-outdated` command line.
 *
 *  This is a re-export of function [toArgs]{@link module:grunt-check-outdated/options/checkoutdated.toArgs}
 *  published by module [options/chkoutdated]{@link module:grunt-check-outdated/options/checkoutdated}
 *
 *  @function module:grunt-check-outdated/options.toArgs
 *  @param  {grunt}           grunt
 *  @param  {grunt.task}      task
 *
 *  @return {Object} `{ args, opts }`: the arguments of the command line and
 *          the task options
 *  @throws {Error} as `toArgs` of module `options/checkoutdated` does
 */
module.exports.toArgs = checkoutdated.toArgs;
