/**
 *  © 2021 - 2026, db-developer.
 *  Licensed under the MIT license.
 */
"use strict";

const path          = require( "path"            );
const strings       = require( "./.config/strings" );

// The directories are joined with "/" (path.posix.join), not with the
// separator of the platform: the task configuration uses them as file system
// paths and in glob patterns, which know only "/" (see docs/grunt.md).
const env = {
  APIDIR:       path.posix.join( `${ strings.DOCS }`, `${ strings.API }.md`  ),
  BUILDDIR:     `${ strings.BUILD }`,
  CONFDIR:      `${ strings.DOT   }${ strings.CONFIG }`,
  COVERAGEDIR:  path.posix.join( `${ strings.DIST }`, `${ strings.COVERAGE }` ),
  DOCSDIR:      `${ strings.DOCS  }`,
  DISTDIR:      `${ strings.DIST  }`,
  LIBDIR:       path.posix.join( `${ strings.SRC  }`, `${ strings.LIB }`     ),
  PACKAGEDIR:   path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }`, `${ strings.PACKAGE }` ),
  PKGTESTDIR:   path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.PACKAGE }` ),
  SRCDIR:       `${ strings.SRC   }`,
  STRINGS:      strings,
  TASKSDIR:     path.posix.join( `${ strings.SRC  }`, `${ strings.TASKS }`   ),
  TEMPLATEDIR:  path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TEMPLATES }` ),
  TESTDIR:      path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.LIB }` ),
  TMPDIR:       path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }` )
};

const GRUNTCONFDIR = path.join( process.cwd(), env.CONFDIR, strings.GRUNT );

module.exports = function( grunt ) {

  require( "load-grunt-config" )( grunt, { configPath: GRUNTCONFDIR, data: env });
  require( "load-grunt-tasks"  )( grunt );

  // run all: tests, API documentation, build and the test of the packed plugin
  grunt.registerTask( strings.ALL,     [ strings.TEST, strings.DOCS, strings.BUILD,
                                         strings.TESTPACKAGE ]);

  // run lint, then build the package root build/ (copy, package.json, rollup)
  grunt.registerTask( strings.BUILD,   [ strings.ESLINT,   `${ strings.CLEAN }:build`,
                                         strings.MKDIR,    `${ strings.COPY  }:build`,
                                         strings.JSONFILE,  strings.BUILDRO ]);

  grunt.registerTask( strings.BUILDRO, [ strings.CALL_ROLLUP ]);

  // run coverage: like test, without the check for outdated dependencies
  grunt.registerTask( strings.COVERAGE, [ strings.ESLINT, strings.CLEAN, strings.MKDIR,
                                          `${ strings.COPY }:test`,
                                          `${ strings.NYCMOCHA }:${ strings.TESTCOVER }` ]);

  // run default
  grunt.registerTask( strings.DEFAULT, [ strings.ALL ]);

  // run dist: remove dist/*.tgz, then pack build/ into dist/
  grunt.registerTask( strings.DIST,    [ `${ strings.CLEAN }:dist`, `${ strings.CALL_NPM }:pack` ]);

  // run docs
  grunt.registerTask( strings.DOCS,    [ strings.ESLINT, strings.JSDOC2MD ]);

  // run test: fails on an outdated dependency first (call_npm:outdated, #84)
  grunt.registerTask( strings.TEST,    [ `${ strings.CALL_NPM }:outdated`,
                                         strings.ESLINT, strings.CLEAN, strings.MKDIR,
                                         `${ strings.COPY }:test`,
                                         `${ strings.NYCMOCHA }:${ strings.TESTCOVER }` ]);

  // run test_package: pack build/ into dist/, install the tgz into an empty
  // project twice (the current and the lowest supported versions of the peer
  // dependencies) and run the plugin there; run build first
  grunt.registerTask( strings.TESTPACKAGE, [ strings.DIST,
                                             `${ strings.CLEAN    }:${ strings.PACKAGE }`,
                                             `${ strings.CALL_NPM }:${ strings.CURRENT }`,
                                             `${ strings.CALL_NPM }:${ strings.LOWEST  }`,
                                             `${ strings.NYCMOCHA }:${ strings.PACKAGE }` ]);
};
