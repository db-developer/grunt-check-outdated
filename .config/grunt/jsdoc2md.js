/**
 *  © 2021 - 2026, db-developer.
 *  Licensed under the MIT license.
 */

// Writes the API documentation of src/lib/ to docs/api.md/ and docs/api.index.md (grunt docs).
module.exports = function ( grunt, options ) {
  return {
    api: {
      src:      `${ options.LIBDIR }/**/*.js`,
      dest:     `${ options.APIDIR }/`,
      options: {
        index: {
          dest: `${ options.APIDIR }/../api.index.md`
        }
      }
    }
  };
};
