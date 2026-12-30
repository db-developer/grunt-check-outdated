# Changelog

[\[BOTTOM\]](#004---2021-07-26) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)

This file records every change that affects users of the package, including changes to what its documentation says. Changes to files that only concern the repository, updates of devDependencies and pure revisions of the documentation (typos, style, rewording) are not recorded. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), with the deviations listed in [docs/design-decisions.md](docs/design-decisions.md); versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased] - \<date\>

### Added

- No additions yet

### Changed

- No changes yet

### Deprecated

- No deprecations yet

### Removed

- No removals yet

### Fixed

- No fixes yet

### Security

- No security fixes yet

## [4.0.2] - \<date\>

### Changed

- The examples in the README use `load-grunt-config-files` instead of
  `load-grunt-config`, which is no longer maintained (#278)
- The README names `load-grunt-plugin-tasks` as the way to load all Grunt
  plugins of a project with one call (#280)
- `README.md`, `AI.md` and `CHANGELOG.md` no longer link to `AGENTS.md`, which
  is no longer part of the repository (#292)

## [4.0.1] - 2026-12-28

### Changed

- The README, section "versioning", classifies bug fixes that restore
  documented behavior but can make a run fail that succeeded by mistake
  before as a minor change (#248)

### Fixed

- With `--stack`, a failed task prints the stack trace of its error. The
  message of the error is now part of Grunt's warning, instead of a line of
  its own in front of `Task "..." failed` (#242)

## [4.0.0] - 2026-12-24

### Added

- The environment variable `DRYRUN` switches on a dry run if the option
  `dryrun` is not set: `"true"` runs dry, `"false"` runs check-outdated,
  any other value but `""` makes the task fail. The option wins over the
  variable; the README, section "dry run", shows how to empty a `DRYRUN`
  that another tool sets (#156)

### Changed

- **Breaking:** requires Grunt 1.3.0 or later (peer dependency
  `grunt >=1.3.0`, before: `>=1.0.0`). On Node.js 24, older versions report
  `nodeUtil.isError is not a function` instead of the reason, e.g. for a
  target that does not exist (#142)
- **Breaking:** a function anywhere in the options, also under a key the
  task does not know, makes the task fail with Node.js' `DataCloneError`
  before it does any work. Before, a function under an unknown key was
  ignored, and a function as the value of an option failed with
  `Invalid option '<option>'`. The README says so (#182)
- `AI.md` follows the current template: it lists GitHub Copilot and Ollama
  among the AI tools and plugins used (#145)
- The README states that functions are not supported as option values:
  a Grunt configuration is data, and check-outdated gets every option as
  part of its command line, which is made of strings (#162)
- The README classifies reading an environment variable that all
  db-developer Grunt plugins share, such as `DRYRUN`, as a minor change,
  although an environment that already sets it for another purpose has to
  change it (#168)
- The helper functions of the options and tasks modules moved to the new
  module `utils`, where they are exported and tested on their own, as the
  design decision on exported functions requires. A name that starts with
  `_` now marks a module-private function or constant. The behavior of the
  task does not change (#185)
- `lib/index.js` is no longer minified and no longer contains an inline
  source map: the code in `node_modules` is readable, with its doc comments,
  and the file is smaller (#157)
- `lib/tasks/checkoutdated.js` loads the options module through its
  interface `options/index.js`, which is now part of the bundle. The
  behavior of the task does not change (#189)
- The internal function `toArgs` is synchronous: it does no asynchronous
  work, returns its result directly and throws errors instead of returning
  a rejected Promise (#159)
- The README states that the log messages of the task are not part of its
  public interface, so a change of their wording is a patch (#155)
- The message for an invalid option value starts with
  `Invalid value for option '<option>'` instead of
  `Invalid option '<option>'`: the option is valid, its value is not (#155)
- `homepage` in `package.json` is
  `https://www.slashlib.org/grunt-check-outdated`, as in all db-developer
  Grunt plugins (#140)
- The README, section "Versioning", states that a breaking change is
  announced as deprecated in a minor release before the major release that
  makes it, and that its issue carries the label `breaking` (#172)

### Removed

- Removed the field `engineStrict` from `package.json`; npm has ignored it
  since npm 3. `engines.node` stays at `>=24` (#139)

### Fixed

- If check-outdated fails, the task names its exit code
  (`'check-outdated' failed with exit code 1`), or the signal that ended
  it, also with `quiet: true`. It only printed `Error` (#153)
- If `cwd` does not exist or is not a directory, the task says so
  (`cwd: '<path>' does not exist`) instead of `spawn <path>/node.exe ENOENT`.
  If check-outdated cannot be started, e.g. because of a wrong `node.exec`,
  the task fails like any other task, so `--force` continues with the next
  task (#138)

## [3.0.0] - 2026-12-20

### Added

- The package contains `AI.md` and `CHANGELOG.md` (#88)

### Changed

- **Breaking:** `check-outdated` and `grunt` are peer dependencies, open
  upwards (`check-outdated >=3.0.0`, `grunt >=1.0.0`). Your project
  chooses their versions; npm installs them if they are missing. Newer
  versions, also new major versions, run without a release of this
  plugin, untested and at your own risk; the option `checkoutdated.opts`
  passes arguments this plugin does not know yet. The package no longer
  has `dependencies` (#101)
- **Breaking:** the task checks its options before it starts
  check-outdated and fails with `Invalid option '<option>': expected
  <valid values>, got <value>` on an invalid value, instead of ignoring it
  or passing it on. Strings are not converted (`dryrun: "false"` fails
  instead of starting a dry run); `checkoutdated.columns: [ ]` fails
  instead of passing `--columns ""`. Options that are `undefined` or `null`
  get their default (before, `cwd: null` failed and `columns: null` dropped
  `--columns`), and unknown keys are ignored, also when they hold a
  function. The README lists the valid values of every option (#98)
- `CHANGELOG.md` says what it records and which conventions it follows,
  and the section `[Unreleased]` lists all six kinds of change of Keep a
  Changelog (#53)
- `LICENSE` names the copyright years 2021 - 2026, starting with the first
  year of the project (#114)
- The README says that a target which sets `node` or `checkoutdated`
  replaces the whole object of the task level (#112)

### Removed

- The package no longer contains `docs/`: the guides address contributors,
  and the API pages document internal modules that the package ships only
  as a bundle. The links from `README.md` lead to the repository (#86)

### Fixed

- A target without the option `checkoutdated`, or with
  `checkoutdated: null`, runs with the default options instead of failing
  with `TypeError: Cannot read properties of undefined (reading 'ignore')`
  (#96)
- The options `node.exec` and `node.options` take effect; the task
  discarded them and always ran `process.execPath` without node options
  (#97)
- If check-outdated is not installed, the task fails with a message that
  names the missing peer dependency and the command that installs it,
  instead of `TypeError: Cannot read properties of undefined (reading
  'fail')` (#110)

## [2.1.1] - 2026-12-11

### Changed

- Updated the developer documentation in `docs/`: `grunt.md` describes the
  current tests, coverage, API docs, build and npm scripts, `contributing.md`
  names this project, `frameworks.md` lists jsdoc; all three are
  markdownlint-clean. The README link to the npm integration points to
  `#npm-integration` (#40)

## [2.1.0] - 2026-12-11

### Added

- Task options for the remaining flags of check-outdated 3.0:
  `checkoutdated.ignore.resolutiondependencies`
  (`--ignore-resolution-dependencies`), `checkoutdated.ignore.linkedpackages`
  (`--ignore-linked-packages`), `checkoutdated.types` (`--types`),
  `checkoutdated.minage` (`--min-age`) and `checkoutdated.minagepatch`
  (`--min-age-patch`) (#30)

### Changed

- Updated the devDependencies `grunt-call-npm` 2 and `grunt-jsonfile` 2 (#31)
- Updated the devDependency `grunt-jsdoc2md` to ^2.1.1 and regenerated the API
  documentation: every page ends with a markdownlint directive and has LF
  line endings (#33)
- Removed stale API pages in `docs/api.md/` whose sources no longer exist: `lib.md` (#35)
- `README.md` shows a badge with the version range of `check-outdated` the
  plugin runs (#29)

## [2.0.0] - 2026-12-10

### Added

- Added AI.md to document the use of AI in the development of this project.
- Added links to AI.md, CHANGELOG.md and LICENSE.md for better navigation and documentation.
- `README.md` states the requirements (Node.js 24 or later, Grunt 1.x) and
  documents the versioning policy in a section "versioning": the public
  interface of the plugin and which changes are major, minor or patch (#22)

### Changed

- Updated README.md
- Updated package.json to reflect the latest version and dependencies.
- Moved the configuration folder from `.conf/` to `.config/`
- Removed the Travis CI configuration (`.travis.yml`)
- Removed the unused webpack configuration and the remaining webpack
  references
- `README.md`, `CHANGELOG.md`, `LICENSE` and `AI.md` follow the templates of
  the documentation conventions (order of title, badges and navigation;
  complete navigation lines)
- Removed the dependencies badge: its data source, Libraries.io, was shut
  down (#6)
- `AI.md` describes the CommonJS code base instead of TypeScript
- Removed the unused JSHint configuration (`.jshintrc`)
- **Breaking:** requires Node.js 24 or later (`engines.node` is now `>=24`)
- **Breaking:** updated the runtime dependency `check-outdated` from 2.14 to
  3.0. It also checks the version pins in the "overrides" and "resolutions"
  fields of `package.json`, so a run that passed before can fail now; add
  `--ignore-resolution-dependencies` to `checkoutdated.opts` to turn this
  off. It also rejects duplicated arguments, e.g. `--columns` in
  `checkoutdated.opts`, which the task always sets (#23)
- Updated all devDependencies to their latest versions, among them
  `@babel/core` 8, `grunt-eslint` 27 (ESLint 10) and `grunt-nyc-mocha` 2
- Added `@eslint/js` and `globals` as devDependencies (required by the ESLint
  configuration since ESLint 10)
- The CI and release workflows run on Node.js 24 with current actions and
  `npx grunt`, as in grunt-nyc-mocha. The release workflow checks that the
  version matches the release tag and is not yet on npm, packs `build/` with
  `grunt dist` and publishes that `.tgz`; it no longer runs the default task
  with `deploy`
- Moved the GitLab CI configuration from `.gitlab-ci.yml` to
  `.gitlab/workflows/ci.yml` and set its image to `node:24-alpine`
- The task function is created by `createTaskFunction` and covered by tests;
  it is no longer excluded from coverage (#8)
- Updated `grunt-jsdoc2md` to 2.0.0 and regenerated the API documentation
  with it; version 1.x wrote no files, so `docs/` was out of date (#12)
- Sorted the main navigation lines in `README.md`, `CHANGELOG.md` and
  `AI.md` alphabetically, `[API]` included (#14)
- ESLint lints the whole code base (`Gruntfile.js`, `.config/`, `src/`), not
  only `src/lib/`, with separate config sections for production code
  (`src/lib/`, `src/tasks/`; Node.js globals only), tests (mocha globals) and
  tool configuration; `ignores` is a global ignore now. Fixed the findings: an
  octal literal in `.config/grunt/mkdir.js`, unused bindings in the tests (#2)
- Moved the tests from `src/test/any/` to `src/test/lib/`, as in
  `grunt-nyc-mocha` (#5)
- Adapted `AGENTS.md` to this plugin and added it to the repository (#5)
- `copy:test` copies optional test input files from `src/test/templates/`
  instead of `src/test/template/`, as in the project structure conventions
  (#20)

### Fixed

- Fixed a minor bug in the `toArgs` function where optional task options were not being cloned correctly.
- The ESLint target names `Gruntfile.js` instead of `gruntfile.js`, so the
  Gruntfile is linted on case-sensitive file systems (#1)
- The tests of `spawnAsync`, `execute` and `runTask` stub `grunt.util.spawn`
  instead of running check-outdated for real; they no longer depend on the
  network or the registry, and the coverage of `tasks/checkoutdated.js` is
  back at 100 % (#7)
- ESLint parses the CommonJS sources as `commonjs` instead of `module`:
  `ecmaVersion` and `sourceType` moved from `parserOptions` to
  `languageOptions`, where ESLint's flat config reads them (#3)
- `README.md` documents the node options as `node.options`, which the task
  reads, instead of `node.opts`, and documents the options
  `checkoutdated.exec` and `checkoutdated.preferwanted` (#22)
- `checkoutdated.depth: 0` is passed on as `--depth 0` instead of being
  dropped; every value except `false`, `undefined` and `null` is passed on
  unchanged, and check-outdated validates it (#26)

## [1.3.0] - 2026-01-22

### Changed

- Complete overhaul of the `grunt-check-outdated` plugin
- Rewrote all core modules (`lib/constants.js`, `lib/index.js`, `lib/options/*`, `lib/tasks/*`)
- Converted all asynchronous code to use `async/await` consistently
- Replaced Promise chains in `toArgs`, `execute`, and `runTask`
- Introduced `structuredClone` in `toArgs` to safely clone optional task options
- Standardized JSDoc comments for all modules and functions
- Headers unified across all source files
- Updated tests to match new async structure; 100% coverage maintained
- Improved documentation links and references for jsdoc2md generation

## [1.2.0] - 2024-07-01

- Updated dependencies (versions) in package.json
- Dropped support for nodejs versions prior 18, see:
  <https://nodejs.org/en/about/releases/>
- Changed eslint config file to flat
- Added eslint settings for vscode (using older eslint version than grunt)
- Moved 'old' (conflicting) eslint config files for vscode to .conf/vscode

## [1.1.0] - 2022-02-09

- Updated dependencies (versions) in package.json
- Dropped support for nodejs versions prior 12, see:
  <https://nodejs.org/en/about/releases/>
- Changed filename gruntfile.js to Gruntfile.js to satisfy build process on
  gitlabrunner 'image: node:latest' (linux) WTF?! (yes, really)

## [1.0.1] - 2021-09-25

- Updated dependencies (versions) in package.json

## [1.0.0] - 2021-07-26

Update to "stable" major version without breaking changes.

### Changed

- README.md changed link to CHANGELOG.md
- moved changelog from docs/ to projects rootdir

## [0.0.4] - 2021-07-26

### Added

- Added tests for option preferwanted
- Added support for check-outdated --prefer-wanted
- Added docs/changelog.md

### Changed

- README.md set link to docs/changelog.md
- package.json set to <https://www.slashlib.org/?page_id=429>

[\[TOP\]](#changelog) • [\[AI\]](AI.md) • [\[API\]](docs/api.index.md) • [\[LICENSE\]](LICENSE) • [\[README\]](README.md)

<!-- markdownlint-configure-file { "MD024": { "siblings_only": true }, "template-version": "2026-12-17 21:44" } -->
