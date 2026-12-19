/**
 *  © 2021 - 2026, db-developer.
 *  Licensed under the MIT license.
 */

// Writes build/package.json without scripts and devDependencies (grunt build); peerDependencies stay (#101).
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
        "devDependencies":  undefined
      }
    }
  };
};
