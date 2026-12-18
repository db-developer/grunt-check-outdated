/**
 *  © 2019, db-developer.
 *  Licensed under the MIT license.
 */
"use strict";

const path          = require( "path"            );
const strings       = require( "./.config/strings" );

const env = {
  APIDIR:       path.join( `${ strings.DOCS }`, `${ strings.API }.md`  ),
  BUILDDIR:     `${ strings.BUILD }`,
  CONFDIR:      `${ strings.DOT   }${ strings.CONFIG }`,
  COVERAGEDIR:  path.join( `${ strings.DIST }`, `${ strings.COVERAGE }` ),
  DOCSDIR:      `${ strings.DOCS  }`,
  DISTDIR:      `${ strings.DIST  }`,
  LIBDIR:       path.join( `${ strings.SRC  }`, `${ strings.LIB }`     ),
  SRCDIR:       `${ strings.SRC   }`,
  STRINGS:      strings,
  TASKSDIR:     path.join( `${ strings.SRC  }`, `${ strings.TASKS }`   ),
  TEMPLATEDIR:  path.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TEMPLATES }` ),
  TESTDIR:      path.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.LIB }` ),
  TMPDIR:       path.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }` )
};

const GRUNTCONFDIR = path.join( process.cwd(), env.CONFDIR, strings.GRUNT );

module.exports = function( grunt ) {

  require( "load-grunt-config" )( grunt, { configPath: GRUNTCONFDIR, data: env });
  require( "load-grunt-tasks"  )( grunt );

  // run tests, docs and build, then pack build/ into dist/
  grunt.registerTask( strings.ALL,     [ strings.TEST, strings.DOCS, strings.BUILD,
                                         strings.DIST ]);

  // run lint, then build the package root build/ (copy, package.json, rollup)
  grunt.registerTask( strings.BUILD,   [ strings.ESLINT,   `${ strings.CLEAN }:build`,
                                         strings.MKDIR,    `${ strings.COPY  }:build`,
                                         strings.JSONFILE,  strings.BUILDRO ]);

  grunt.registerTask( strings.BUILDRO, [ strings.ROLLUP  ]);

  // run coverage: like test, without the check for outdated dependencies
  // and without copying test templates
  grunt.registerTask( strings.COVERAGE, [ strings.ESLINT, strings.CLEAN, strings.MKDIR,
                                          strings.NYCMOCHA ]);

  // run default
  grunt.registerTask( strings.DEFAULT, [ strings.ALL ]);

  // run dist: remove dist/*.tgz, then pack build/ into dist/
  grunt.registerTask( strings.DIST,    [ `${ strings.CLEAN }:dist`, `${ strings.CALL_NPM }:pack` ]);

  // run docs
  grunt.registerTask( strings.DOCS,    [ strings.ESLINT, strings.JSDOC2MD ]);

  // run test: fails on an outdated dependency first (call_npm:outdated, #84)
  grunt.registerTask( strings.TEST,    [ `${ strings.CALL_NPM }:outdated`,
                                         strings.ESLINT, strings.CLEAN, strings.MKDIR,
                                         `${ strings.COPY }:test`, strings.NYCMOCHA ]);
};
