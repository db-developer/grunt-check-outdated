/**
 *  src/test/templates/e2e/Gruntfile.js: grunt-check-outdated
 *
 *  Configurations of the task check_outdated for the end-to-end tests in
 *  src/test/lib/10.01.plugin.e2e.spec.js (#112). Every target runs with
 *  'dryrun', so check-outdated never starts.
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

const path = require( "path" );

module.exports = function ( grunt ) {
  grunt.initConfig({
    check_outdated: {
      options: {
        dryrun:         true,
        checkoutdated:  { depth: 3, ignore: { devdependencies: true }}
      },
      tasklevel:    { },
      targetlevel:  { options: { quiet: true }},
      replaced:     { options: { checkoutdated: { global: true }}},
      reset:        { options: { checkoutdated: null }},
      executables:  {
        options: {
          node:           { exec: "/some/where/node", options: [ "--no-warnings", "--trace-exit" ]},
          checkoutdated:  { exec: "/some/where/check-outdated.js" }
        }
      },
      alloptions:   {
        options: {
          checkoutdated: {
            ignore: {
              prereleases:            true,
              devdependencies:        true,
              resolutiondependencies: true,
              linkedpackages:         true,
              packages:               [ "webpack", "rollup" ]
            },
            columns:      [ "name", "latest" ],
            depth:        0,
            global:       true,
            minage:       14,
            minagepatch:  7,
            opts:         [ "--new-option", "5" ],
            preferwanted: true,
            types:        [ "minor", "reverted" ]
          }
        }
      },
      invalid:      { options: { checkoutdated: { columns: "name" }}}
    }
  });
  grunt.loadTasks( path.resolve( __dirname, "../../../tasks" ));
};
