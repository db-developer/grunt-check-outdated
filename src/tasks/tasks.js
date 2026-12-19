/**
 *  src/tasks/tasks.js: grunt-check-outdated
 *
 *  Public interface: the Grunt entry point, loaded by
 *  `grunt.loadNpmTasks()`. Registers the multi-task check_outdated.
 *
 *  @module tasks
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

const lib = require( "../lib" );

module.exports = function( grunt ) {
  lib.registerMultiTask( grunt );
};
