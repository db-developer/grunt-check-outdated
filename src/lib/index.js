/**
 *  src/lib/index.js: grunt-check-outdated
 *
 *  Package interface of grunt-check-outdated<br />
 *  All static members of this module are available for 3rd party access.
 *
 *  @module grunt-check-outdated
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

const tasks = require( "./tasks" );

/**
 *  Register a multitask for check_outdated.
 * 
 *  This function forwards to `tasks.registerMultiTask()` and is the main
 *  entry point for integrating the plugin into a Gruntfile.
 *
 *  This is a re-export of function 
 *  [registerMultiTask]{@link module:grunt-check-outdated/tasks.registerMultiTask}
 *  published by module [tasks]{@link module:grunt-check-outdated/tasks}
 *
 *  @function module:grunt-check-outdated.registerMultiTask
 *  @param  {grunt} grunt - The Grunt runtime instance.
 */
module.exports.registerMultiTask = tasks.registerMultiTask;
