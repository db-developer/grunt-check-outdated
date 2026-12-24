/**
 *  © 2021 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "call_npm": checks the dependencies for
 *  newer versions, packs build/ into dist/ (npm pack --pack-destination),
 *  and installs the packed tgz into an empty project for the task
 *  "test_package", once with the current and once with the lowest supported
 *  versions of the peer dependencies.
 */

module.exports = function ( grunt, options ) {
  const { CURRENT, INSTALL, LOWEST } = options.STRINGS;
  const { name, version, peerDependencies } = options.package;
  const tgz   = `${ name }-${ version }.tgz`;
  const peers = Object.keys( peerDependencies );

  // the versions of the peer dependencies per stage: "current" are the
  // installed devDependencies, "lowest" are the lower bounds ">=X.Y.Z";
  // package.json is read as a file, not every package exports it
  const versions = {
    [ CURRENT ]: ( peer ) => grunt.file.readJSON( `node_modules/${ peer }/package.json` ).version,
    [ LOWEST  ]: ( peer ) => peerDependencies[ peer ].replace( /^>=/, "" )
  };

  /**
   *  Returns the target that installs the tgz and the peer dependencies in
   *  the versions of a stage into its own directory below PACKAGEDIR.
   *
   *  @param  {string} stage "current" or "lowest"
   *  @returns {object} the target configuration
   */
  function install( stage ) {
    return {
      options: {
        cmd: INSTALL,
        args: [ `./${ options.DISTDIR }/${ tgz }`,
                ...peers.map(( peer ) => `${ peer }@${ versions[ stage ]( peer ) }`),
                "--prefix", `./${ options.PACKAGEDIR }/${ stage }`,
                "--no-save", "--no-package-lock", "--no-audit", "--no-fund" ]
      }
    };
  }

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
    },
    [ CURRENT ]: install( CURRENT ),
    [ LOWEST  ]: install( LOWEST  )
  };
};
