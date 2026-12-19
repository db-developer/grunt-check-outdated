/**
 *  © 2021 - 2026, db-developer.
 *  Licensed under the MIT license.
 */

module.exports = function ( grunt, options ) {
  return {
    // check-outdated runs as a command, not as the task of this plugin:
    // a plugin does not run itself in its own build (#84)
    outdated: {
      options:{
        cmd: "exec",
        args: [ "--no", "--", "check-outdated", "--columns", "name,current,wanted,latest" ]
      }
    },
    pack: {
      options:{
        cmd: "pack",
        args: [ `./${ options.BUILDDIR }`, "--pack-destination", `./${ options.DISTDIR }` ]     
      }
    }
  };
};
