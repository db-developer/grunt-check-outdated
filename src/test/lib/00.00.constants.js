/**
 *  src/test/lib/00.00.constants.js: grunt-check-outdated
 *
 *  Test environment: runs the task check_outdated once with the Gruntfile of
 *  this repository and provides grunt and the task context (env).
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

const grunt = require( "grunt" );

const name    = "check_outdated";
const promise = new Promise(( resolve, reject ) => {
  // note: this requires a "check_outdated.js" file in .config/grunt (see Gruntfile.js)
  grunt.task.registerMultiTask( name, "Test 'check_outdated' stuff", function() {
    const task = this;
    resolve({ name, grunt, task });
  });
});

// run registered task using current Gruntfile.js
// (10.01.plugin.e2e.spec.js runs the task with other configurations, #112)
grunt.tasks([ name ], undefined, () => {/* pass 'done' to avoid exit */});

const errmsg = "custom error in 00.00.constants.js";
module.exports.env = promise.then((  obj  ) => { return obj },
                                  ( error ) => { grunt.fail.warn( errmsg )});
