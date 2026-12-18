# grunt-check-outdated #

check for outdated dependencies  
This plugin is a grunt wrapper for [check-outdated](https://www.npmjs.com/package/check-outdated)

[![npm version](https://img.shields.io/npm/v/grunt-check-outdated?color=blue)](https://www.npmjs.com/package/grunt-check-outdated)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![jsdoc](https://img.shields.io/static/v1?label=jsdoc&message=%20api%20&color=blue)](https://jsdoc.app/)
[![Built with Grunt](https://cdn.gruntjs.com/builtwith.svg)](https://gruntjs.com/)
![Build & Test](https://github.com/db-developer/grunt-check-outdated/actions/workflows/ci.yml/badge.svg)
[![codecov](https://codecov.io/gh/db-developer/grunt-check-outdated/branch/master/graph/badge.svg)](https://codecov.io/gh/db-developer/grunt-check-outdated)
[![check-outdated](https://img.shields.io/npm/dependency-version/grunt-check-outdated/peer/check-outdated?color=E67E22)](https://www.npmjs.com/package/check-outdated)

[\[BOTTOM\]](#versioning) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE)

## content ##

- Usage (see further down this page)
  - [Requirements](#requirements)
  - [Getting started guide](#getting-started)
  - [Usage and examples](#usage)
  - [Versioning](#versioning)

- Developers
  - [Testing grunt-check-outdated](docs/grunt.md#testing)
  - [Code coverage of tests for grunt-check-outdated](docs/grunt.md#code-coverage)
  - [Build grunt-check-outdated from scratch](docs/grunt.md#the-build-bundles-the-entry-module-with-rollup)
  - [NPM integration of grunt-check-outdated](docs/grunt.md#tasks)
  - [Frameworks used for testing, building, etc.](docs/frameworks.md)
  - [Obsidian vault and its plugins](docs/obsidian.md)
  - [Design decisions and why the project deviates from common practice](docs/design-decisions.md)
  - [API of package grunt-check-outdated](docs/api.index.md)

[Changelog](CHANGELOG.md)

## requirements ##

- Node.js \>= 24
- Grunt \>= 1.0.0
- [check-outdated](https://www.npmjs.com/package/check-outdated) \>= 3.0.0

Grunt and check-outdated are peer dependencies: your project chooses
their versions, and npm installs them if they are missing. The lower
bounds above are the oldest versions this plugin was tested with. Newer
versions, also new major versions, are allowed but not tested; you use
them at your own risk. If a newer check-outdated offers an argument that
this plugin does not know yet, pass it with the option
[`checkoutdated.opts`](#usage): its content is appended unchanged to the
command line.

## getting started ##

This guide assumes, that you are familiar with the use of
[npm](https://npmjs.com "Homepage of npm") and
[grunt](https://gruntjs.com "Homepage of grunt").  
The plugin can be installed by the following command:

<code>npm install grunt-check-outdated --save-dev</code>

Once installed, the plugin may be loaded from within your gruntfile:

<code>grunt.loadNpmTasks( "grunt-check-outdated" );</code>

Setup the task configuration as described below (see usage) and run the task:

<code>grunt check_outdated</code>

Of cause, the task can be integrated into any complex build process.

## usage ##

The following examples assume that the grunt plugin 'load-grunt-config' is used.
Alternatively, the code can of course be integrated into the 'Gruntfile.js' file.  

For a better understanding of 'checkoutdated' options, pls. visit
[check-outdated](https://www.npmjs.com/package/check-outdated)  

Since version 2.0.0 this plugin runs check-outdated 3, which also checks
the version pins in the "overrides" (npm) and "resolutions" (Yarn) fields
of package.json. To turn this off, set
`checkoutdated.ignore.resolutiondependencies` to `true`.

Options hidden by a comment show default values.

```javascript
// file check_outdated.js
module.exports = function ( grunt, options ) {
  return {
    always: {                                   // this is a grunt multitask, so define a target.
      options: {
        // cwd:           process.cwd(),        // set a working directory - defaults to process.cwd()
        // dryrun:        false,                // dry run - do nothing just print out the cmd line
        // quiet          false,                // ... shut up! (no good idea if task fails)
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
```

## versioning ##

`grunt-check-outdated` follows [Semantic Versioning](https://semver.org/).

The public interface of the plugin is:

- the task name `check_outdated` and its registration with
  `grunt.loadNpmTasks( "grunt-check-outdated" )`
- the task options documented in section [usage](#usage), together with
  their defaults, and the command line flags of `check-outdated` they are
  turned into
- the documented behavior: the task fails if `check-outdated` reports
  outdated dependencies or cannot be run
- the supported Node.js version (`engines` in `package.json`) and the
  lowest supported versions of Grunt and `check-outdated`
  (`peerDependencies` in `package.json`)

Not part of the public interface:

- the modules in `src/lib/` and the API documentation generated from them
- the output of `check-outdated` (its table, colors and messages)

Changes are classified as follows:

- **Major:** removing or renaming the task or an option; changing a
  documented default; changing the command line flag an option is turned
  into; making the task fail where it succeeded before, or the other way
  round; raising the minimum Node.js, Grunt or `check-outdated` version
  (the lower bound of a peer dependency); moving a package from
  `dependencies` to `peerDependencies`.
- **Minor:** new options (for example for a new flag of `check-outdated`),
  additional accepted values for an option; marking an option as
  deprecated without removing it.
- **Patch:** bug fixes that restore documented behavior; documentation;
  internal changes in `src/lib/` and changes to build and tests that leave
  the public interface unchanged; updates of `devDependencies`. A new
  version of `check-outdated` needs no release of this plugin, unless the
  plugin itself has to change.
- In doubt, a change is major.

[\[TOP\]](#grunt-check-outdated) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE)

<!-- markdownlint-configure-file { "MD033": { "allowed_elements": [ "code" ] } } -->
