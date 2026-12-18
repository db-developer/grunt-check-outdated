/**
 *  © 2020, db-developer.
 *  Licensed under the MIT license.
 */

// Writes build/package.json without scripts, peerDependencies and devDependencies (grunt build).
module.exports = function ( grunt, options ) {
  return {
    options: {
      templates: {
        pkgjson:  "package.json",
      }
    },
    build: {
      template:   "pkgjson",
      dest:       `${ options.BUILDDIR }/package.json`,
      merge: {
        "main":             "tasks/tasks.js",
        "scripts":          undefined,
        "peerDependencies": undefined,
        "devDependencies":  undefined
      }
    }
  };
};
