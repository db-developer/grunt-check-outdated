/**
 *  Gruntfile of the empty project that the task "test_package" installs the
 *  packed plugin into (see src/test/package/90.01.package.spec.js).
 *
 *  The targets 'always' (usage, in check_outdated.js), 'quiet' (option
 *  values) and, with NODRYRUN=true, another 'always' (dry run) are the
 *  examples of the README. src/test/lib/10.02.readme.spec.js compares them
 *  with the README (#272). The target 'invalid' exists only with
 *  INVALID=true, so that "grunt check_outdated" can run all other targets.
 */
"use strict";

const usage = require( "./check_outdated.js" );

module.exports = function( grunt ) {
  grunt.initConfig({
    check_outdated: {
      ...usage( grunt, { }),
      quiet:  { options: { quiet: process.env.QUIET === "true" }},
      dryrun: { options: { dryrun: true }}
    }
  });
  // the example of the dry run has a target 'always' as well
  if ( process.env.NODRYRUN === "true" ) {
    grunt.config.set( "check_outdated", {
      always: { options: { dryrun: false }}
    });
  }
  // not an example: an invalid value
  if ( process.env.INVALID === "true" ) {
    grunt.config.set( "check_outdated.invalid", { options: { checkoutdated: { depth: "deep" }}});
  }
  grunt.loadNpmTasks( "grunt-check-outdated" );
};
