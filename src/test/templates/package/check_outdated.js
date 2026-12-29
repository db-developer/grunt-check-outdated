/**
 *  The usage example of the README, literally (see
 *  src/test/lib/10.02.readme.spec.js); the Gruntfile next to it loads it.
 */
"use strict";

// file check_outdated.js
module.exports = function ( grunt, options ) {
  return {
    always: {                                   // this is a grunt multitask, so define a target.
      options: {
        // cwd:           process.cwd(),        // set a working directory - defaults to process.cwd()
        // dryrun:        false,                // dry run - do nothing just print out the cmd line
        // quiet:         false,                // ... shut up! (no good idea if task fails)
        /* node: {                              // node options
          exec:           {string},             // set your node executable - defaults to: process.execPath
          options:        {Array<string>}       // array of node options
        }, */
        checkoutdated: {                        // mirrors options of [check-outdated](https://www.npmjs.com/package/check-outdated)
          // exec:              {string},       //  grunt-plugin specific: path to check-outdated.js - defaults to
                                                //  the check-outdated package resolved by require.resolve
          ignore: {
            // prereleases:     false,          // --ignore-pre-releases
                                                //   Don't recommend to update to the latest version, if it contains a hyphen
            // devdependencies: false,          // --ignore-dev-dependencies
                                                //   Do not warn if devDependencies are outdated.
            // resolutiondependencies: false,   // --ignore-resolution-dependencies
                                                //   Do not check the version pins in "overrides" and "resolutions".
            // linkedpackages:  false,          // --ignore-linked-packages
                                                //   Do not warn if linked packages are outdated.
            packages:           [ "webpack" ]   // --ignore-packages
          },                                    //   Ignore the listed packages, even if they are outdated.
          columns:              [               // --columns
                                  "name" ,      //   Defines which columns should be shown in which order.
                                  "current",    //   [Available columns](https://www.npmjs.com/package/check-outdated#available-columns)
                                  "wanted",
                                  "latest"
                                ],
          // opts:              {Array<string>} //  grunt-plugin specific: In case check-outdated is newer than
                                                //  grunt-check-outdated, you may manually add new options to this
                                                //  array. The arrays contents are appended to the end of the call,
                                                //  created by this plugin (which can be verified using --dryrun).
                                                //  check-outdated 3 rejects duplicated arguments: do not repeat
                                                //  flags this plugin sets (e.g. --columns, which is always set)
          // depth:             false,          //  --depth <n> Max depth for checking dependency tree
                                                //  (0 included; false, undefined and null: no --depth)
          // global:            false,          //  --global Check packages in the global install prefix
          // minage:            false,          //  --min-age <days> Only recommend release lines with a version
                                                //  published at least <days> days ago (0 included)
          // minagepatch:       false,          //  --min-age-patch <days> Min age of patches within that release
                                                //  line (requires minage)
          // preferwanted:      false,          //  --prefer-wanted Compare the current version to the wanted
                                                //  version, instead of the latest version
          // types:             [ ]             //  --types Restrict the update types, e.g. [ "minor", "reverted" ]
                                                //  (an empty array: no --types)
        }
      }
    }
  };
};
