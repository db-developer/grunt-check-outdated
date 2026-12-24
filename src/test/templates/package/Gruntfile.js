/**
 *  Gruntfile of the empty project that the task "test_package" installs the
 *  packed plugin into (see src/test/package/90.01.package.spec.js).
 *
 *  The targets 'always' (usage), 'quiet' (option values) and 'nodryrun'
 *  (dry run) are the examples of the README.
 */
"use strict";

module.exports = function( grunt ) {
  grunt.initConfig({
    check_outdated: {
      always: {
        options: {
          checkoutdated: {
            ignore: {
              packages:   [ "webpack" ]
            },
            columns:      [ "name", "current", "wanted", "latest" ]
          }
        }
      },
      quiet:    { options: { quiet: process.env.QUIET === "true" }},
      nodryrun: { options: { dryrun: false }},
      dryrun:   { options: { dryrun: true }},
      invalid:  { options: { checkoutdated: { depth: "deep" }}}
    }
  });
  grunt.loadNpmTasks( "grunt-check-outdated" );
};
