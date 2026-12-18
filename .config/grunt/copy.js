/**
 *  © 2020, db-developer.
 *  Licensed under the MIT license.
 */

module.exports  = function ( grunt, options ) {
  return {
    build: {
      files: [
        {
          src:  [ "*.md", "!AGENTS.md", "!CODE_OF_CONDUCT.md", "!package.json", "LICENSE" ],
          dest: `${ options.BUILDDIR }/`
        },{
          expand: true,
          cwd:    `${ options.DOCSDIR }/`,
          src:    [ "**/*.md" ],
          dest:   `${ options.BUILDDIR }/${ options.DOCSDIR }/`
        },{
          expand: true,
          flatten: true,
          filter: "isFile",
          src:  [ `${ options.TASKSDIR }/*.js` ],
          dest: `${ options.BUILDDIR }/tasks/`
        }
      ]
    },
    test: {
      expand: true,
      cwd:    `${ options.TEMPLATEDIR }/`,
      src:    `*`,
      dest:   `${ options.TMPDIR }/`
    }
  }
};
