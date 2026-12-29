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
  - [Option values](#option-values)
  - [Dry run](#dry-run)
  - [Versioning](#versioning)

- Developers
  - [Testing grunt-check-outdated](docs/grunt.md#testing)
  - [Code coverage of tests for grunt-check-outdated](docs/grunt.md#one-test-run-with-lint-and-coverage)
  - [Build grunt-check-outdated from scratch](docs/grunt.md#the-build-bundles-the-entry-module-with-rollup)
  - [NPM integration of grunt-check-outdated](docs/grunt.md#tasks)
  - [Frameworks used for testing, building, etc.](docs/frameworks.md)
  - [Obsidian vault and its plugins](docs/obsidian.md)
  - [Design decisions and why the project deviates from common practice](docs/design-decisions.md)
  - [API of package grunt-check-outdated](docs/api.index.md)
  - [Roadmap: goal, current state, known limits and ideas](docs/roadmap.md)

[Changelog](CHANGELOG.md)

## requirements ##

- Node.js \>= 24
- Grunt \>= 1.3.0
- [check-outdated](https://www.npmjs.com/package/check-outdated) \>= 3.0.0

Grunt and check-outdated are peer dependencies: your project chooses
their versions, and npm installs them if they are missing. The lower
bounds above are the oldest versions this plugin was tested with. Newer
versions, also new major versions, are allowed but not tested; you use
them at your own risk. If a newer check-outdated offers an argument that
this plugin does not know yet, pass it with the option
[`checkoutdated.opts`](#usage): its content is appended unchanged to the
command line.

If Grunt reports `nodeUtil.isError is not a function`, e.g. for a target
that does not exist, your lockfile contains an old version of Grunt's
package `grunt-legacy-util`. Run `npm update grunt-legacy-util` to get at
least version 2.0.2, which supports the current Node.js.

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

Of course, the task can be integrated into any complex build process.

## usage ##

The following examples assume that the package
[load-grunt-config-files](https://www.npmjs.com/package/load-grunt-config-files)
is used. It loads a folder with one configuration file per task, for example
`grunt/check_outdated.js`. It does not load plugins: load this plugin in your
`Gruntfile.js` with `grunt.loadNpmTasks()`, see
[getting started](#getting-started), or load all Grunt plugins of your project
with one call of
[load-grunt-plugin-tasks](https://www.npmjs.com/package/load-grunt-plugin-tasks).
Alternatively, the code can of course be integrated into the 'Gruntfile.js' file.  

For a better understanding of 'checkoutdated' options, pls. visit
[check-outdated](https://www.npmjs.com/package/check-outdated)  

Since version 2.0.0 this plugin runs check-outdated 3, which also checks
the version pins in the "overrides" (npm) and "resolutions" (Yarn) fields
of package.json. To turn this off, set
`checkoutdated.ignore.resolutiondependencies` to `true`.

Options hidden by a comment show default values. The valid values of
every option are listed in [option values](#option-values).

If check-outdated fails, the task fails and names its exit code, also with
`quiet: true`, e.g. `'check-outdated' failed with exit code 1`, or the
signal that ended it. check-outdated ends with exit code 1 both if it finds
outdated dependencies and if it fails itself, e.g. on an invalid argument;
only its output tells which. To see where an error occurred, run the task
with the Grunt option `--stack`: it prints the stack trace of the error.

```javascript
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
```

### option values ###

The task checks every option before it starts check-outdated. An option
that is not set, `undefined` or `null` gets its default (`null` resets a
value set on the task level for one target). Keys the plugin does not
know are ignored and not passed on. Any other value makes the task fail
with `Invalid value for option '<option>': expected <valid values>, got <value>`.
Strings are not converted: `"false"` is not `false`, `"5"` is not `5`.

Functions are not supported as option values, neither as an option nor
inside one. A Grunt configuration is data: a configuration in a `*.json`
file cannot hold a function, and no option of this task needs one.
check-outdated gets every option as part of its command line, which is
made of strings: a function cannot be passed on.
A function anywhere in the options, also under a key the task does not
know, makes the task fail before it does any work: the task copies its
options with `structuredClone`, which rejects a function with a
`DataCloneError`.

Grunt merges the options of the task level and of a target only at the
top level. A target that sets `node` or `checkoutdated` replaces the whole
object of the task level: with `checkoutdated: { depth: 3 }` on the task
level and `checkoutdated: { global: true }` on a target, the target runs
without `--depth`. Repeat the properties the target needs.

| Option | Valid values | Default | Result |
| --- | --- | --- | --- |
| `cwd` | a non-empty string | `process.cwd()` | working directory of check-outdated; the task fails if it does not exist or is not a directory (a dry run does not check it) |
| `dryrun` | `true`, `false` | `false`, or the environment variable `DRYRUN` | `true`: only print the command line, see [dry run](#dry-run) |
| `quiet` | `true`, `false` | `false` | `true`: no output of check-outdated |
| `node` | an object | `{ }` | its properties below |
| `node.exec` | a non-empty string | `process.execPath` | the node executable |
| `node.options` | an array of non-empty strings | none | node options before the path of check-outdated |
| `checkoutdated` | an object | `{ }` | its properties below |
| `checkoutdated.exec` | a non-empty string | `check-outdated.js` of the installed package | path to check-outdated |
| `checkoutdated.columns` | a non-empty array of non-empty strings | `[ "name", "current", "wanted", "latest" ]` | `--columns` |
| `checkoutdated.depth` | a non-negative integer, `false` | `false` | `--depth <n>`; `false`: no flag |
| `checkoutdated.minage` | a non-negative integer, `false` | `false` | `--min-age <days>`; `false`: no flag |
| `checkoutdated.minagepatch` | a non-negative integer, `false` | `false` | `--min-age-patch <days>`; `false`: no flag |
| `checkoutdated.global` | `true`, `false` | `false` | `true`: `--global` |
| `checkoutdated.preferwanted` | `true`, `false` | `false` | `true`: `--prefer-wanted` |
| `checkoutdated.types` | an array of non-empty strings | `[ ]` | `--types`; `[ ]`: no flag |
| `checkoutdated.opts` | an array of non-empty strings | `[ ]` | appended to the command line unchanged |
| `checkoutdated.ignore` | an object | `{ }` | its properties below |
| `checkoutdated.ignore.prereleases` | `true`, `false` | `false` | `true`: `--ignore-pre-releases` |
| `checkoutdated.ignore.devdependencies` | `true`, `false` | `false` | `true`: `--ignore-dev-dependencies` |
| `checkoutdated.ignore.resolutiondependencies` | `true`, `false` | `false` | `true`: `--ignore-resolution-dependencies` |
| `checkoutdated.ignore.linkedpackages` | `true`, `false` | `false` | `true`: `--ignore-linked-packages` |
| `checkoutdated.ignore.packages` | an array of non-empty strings | `[ ]` | `--ignore-packages`; `[ ]`: no flag |
| any of the above | any other value | – | the task fails |

Column names, update types and the content of `checkoutdated.opts` are
not checked by the plugin; check-outdated validates them.

Every entry of `checkoutdated.opts` and `node.options` is a string, also
a number: write `[ "--new-option", "5" ]`, not `[ "--new-option", 5 ]`.
The plugin passes the strings on unchanged.

A value from outside, e.g. from the environment, is always a string. The
task rejects a string instead of guessing its meaning, and
`Boolean( "false" )` is `true`. Convert the value to a boolean yourself:

```javascript
options: { quiet: process.env.QUIET === "true" }   // only "true" switches the output off
```

For `dryrun`, the task reads the environment variable `DRYRUN` itself,
see [dry run](#dry-run).

### dry run ###

A dry run only prints the command line; check-outdated is not started. The
first of these that is set applies:

1. the option `dryrun`,
2. the environment variable `DRYRUN`,
3. the default `false`.

| Value of the option `dryrun` | Result |
| --- | --- |
| `true` | dry run |
| `false` | check-outdated runs, also if `DRYRUN` is `"true"` |
| not set, `undefined`, `null` | `DRYRUN` decides |
| any other value (also `"true"` and `"false"`) | the task fails |

| Value of the environment variable `DRYRUN` | Result |
| --- | --- |
| `"true"` | dry run |
| `"false"` | check-outdated runs |
| not set, `""` | the default `false`: check-outdated runs |
| any other value (`"1"`, `"yes"`, `"TRUE"`) | the task fails with `Invalid value for environment variable 'DRYRUN': expected "true" or "false", got <value>` |

`DRYRUN` is read only if the option is not set. The variable is meant for
all db-developer Grunt plugins with a `dryrun` option, so that one
variable sends all of them into a dry run without a change to the
Gruntfile:

```bash
DRYRUN=true grunt check_outdated
```

A target that must always run sets the option, which wins over the
variable:

```javascript
always: { options: { dryrun: false }}   // runs check-outdated, also with DRYRUN=true
```

The task reads `DRYRUN` since version 4.0.0. If your environment already
sets `DRYRUN` for another tool, the task now runs dry (`"true"`) or fails
(any value but `"true"`, `"false"` and `""`). Set the option `dryrun` in
the targets, or empty the variable for the Grunt run, which counts as not
set:

```bash
DRYRUN= grunt check_outdated
```

## versioning ##

`grunt-check-outdated` follows [Semantic Versioning](https://semver.org/).

The public interface of the plugin is:

- the task name `check_outdated` and its registration with
  `grunt.loadNpmTasks( "grunt-check-outdated" )`
- the task options documented in section [usage](#usage), together with
  their defaults, and the command line flags of `check-outdated` they are
  turned into, and the environment variable `DRYRUN` (see
  [dry run](#dry-run))
- the documented behavior: the task fails if `check-outdated` reports
  outdated dependencies or cannot be run
- the supported Node.js version (`engines` in `package.json`) and the
  lowest supported versions of Grunt and `check-outdated`
  (`peerDependencies` in `package.json`)

Not part of the public interface:

- the modules in `src/lib/` and the API documentation generated from them
- the output of `check-outdated` (its table, colors and messages)
- the log messages of the task

Changes are classified as follows:

- **Major:** removing or renaming the task or an option; changing a
  documented default; changing the command line flag an option is turned
  into; making the task fail where it succeeded before, or the other way
  round, except for a shared environment variable or a bug fix (see
  Minor); raising the minimum Node.js, Grunt or `check-outdated` version
  (the lower bound of a peer dependency); moving a package from
  `dependencies` to `peerDependencies`.
- **Minor:** new options (for example for a new flag of `check-outdated`),
  additional accepted values for an option; marking an option as
  deprecated without removing it; reading an environment variable that all
  db-developer Grunt plugins share, such as `DRYRUN` (see
  [dry run](#dry-run)), although an environment that already sets it for
  another purpose has to change it; bug fixes that restore documented
  behavior but can make a run fail that succeeded by mistake before; the
  CHANGELOG names them.
- **Patch:** bug fixes that restore documented behavior, unless they can
  make a passing run fail (see Minor); documentation; internal changes in
  `src/lib/` and changes to build and tests that leave the public
  interface unchanged; updates of `devDependencies`. A new version of
  `check-outdated` needs no release of this plugin, unless the plugin
  itself has to change.
- In doubt, a change is major.

Breaking changes are announced: before a major release removes or changes a
part of the public interface, a minor release marks it as deprecated, in
this README and in the section "Deprecated" of the [CHANGELOG](CHANGELOG.md).
Issues for a breaking change carry the label `breaking`.

[\[TOP\]](#grunt-check-outdated) • [\[AGENTS\]](AGENTS.md) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE)

<!-- markdownlint-configure-file { "MD033": { "allowed_elements": [ "code" ] } } -->
