# AGENTS.md

This file contains only what is specific to this project. It extends the base
rules for projects in the `AGENTS.md` of the developer's workspace, which
apply to all Grunt projects; topics are matched by the name of their heading.

- **Working for the project owner:** if the base rules are not in your
  context, stop and say so before you change anything.
- **Contributing from outside:** you do not need the base rules. This file and
  [docs/contributing.md](docs/contributing.md) are sufficient.

## Project

`grunt-check-outdated` is a Grunt plugin written in CommonJS JavaScript. It
provides the multi-task `check_outdated`, which runs the command line tool
of `check-outdated` to report outdated dependencies. The task resolves
`check-outdated/check-outdated.js` with `require.resolve` and starts it
with `node` through `grunt.util.spawn`.

- It is published to npm as `grunt-check-outdated`. Consuming projects load
  it with `grunt.loadNpmTasks()`.
- Sources live in `src/`:
  - `src/tasks/tasks.js`: the Grunt entry point. It delegates to `src/lib/`.
  - `src/lib/`: the internal implementation (task registration, options,
    the spawn of `check-outdated`).
- Tests live in `src/test/lib/`, the tests of the packed plugin in
  `src/test/package/` with their empty project in
  `src/test/templates/package/`. `grunt test` copies only the files directly
  in `src/test/templates/`. `src/test/templates/e2e/Gruntfile.js` holds the
  configurations of the end-to-end tests (`10.01.plugin.e2e.spec.js`), which
  use it in place, always with `dryrun`.
- `.config/grunt/check_outdated.js` is a test configuration: the test
  helper `src/test/lib/00.00.constants.js` runs the task with it to get a
  real Grunt task object. Do not change it.
- Rollup bundles `src/lib/index.js` into `build/lib/index.js` (CommonJS,
  not minified, no source map; `fs` and `path` stay external). The task
  `call_rollup` of `grunt-call-rollup` runs it with
  `.config/rollup/rollup.config.cjs`; the input and output file come from
  `.config/grunt/call_rollup.js`.
- `src/tasks/*.js` is copied into `build/tasks/`, together with `AI.md`,
  `CHANGELOG.md`, `LICENSE`, `README.md` and a `build/package.json` without
  `devDependencies` and `scripts`; it keeps `peerDependencies`.
- The package has no `dependencies`. `check-outdated` (`>=3.0.0`) and
  `grunt` (`>=1.3.0`) are `peerDependencies`, open upwards, and also
  devDependencies.
- The root folder of this repository is an Obsidian vault (see
  [docs/obsidian.md](docs/obsidian.md)). Move and rename its notes through
  Obsidian, so that links stay intact.

## Commands

Node.js 24 or later is required.

- `npx grunt test`: `call_npm:outdated`, ESLint, `clean` (removes `build/`,
  `dist/coverage/`, `src/test/tmp/` and `dist/*.tgz`), `mkdir`, `copy:test`,
  then `nyc_mocha:test_and_coverage` on `src/test/lib/**/*.spec.js`; the
  thresholds apply per file. It is the one test run, with lint and coverage
  (see `docs/grunt.md`, "One test run with lint and coverage"). CI and the
  release workflow run it after `npm ci`; `package-lock.json` is committed.
- Why `call_npm:outdated` runs instead of `check_outdated`, and how to
  resolve or exclude an outdated dependency: `docs/grunt.md`, sections
  "Tests fail on outdated dependencies" and "Deviations".
- `npx grunt build`: ESLint, cleans `build/`, copies, writes
  `build/package.json`, Rollup.
- `npx grunt docs`: ESLint, then jsdoc2md from `src/lib/` to `docs/api.md/`
  and `docs/api.index.md`.
- `npx grunt dist`: removes `dist/*.tgz`, then `npm pack ./build` into
  `dist/`.
- `npx grunt test_package`: runs `dist`, installs the `.tgz` with the
  current and with the lowest supported `check-outdated` and `grunt` into
  `src/test/tmp/package/current/` and `.../lowest/`, and runs the tests in
  `src/test/package/` there (see `docs/grunt.md`, "Testing"). Run `build`
  first. It needs network access. Run it locally only to find the cause of a
  failure in the CI, or if a change concerns Windows in particular. The CI
  runs it before every merge of a change that can affect it, and the release
  workflow always runs it.

## Testing Guidelines

- The tests in `src/test/lib/` replace `grunt.util.spawn` with a
  hand-written stub, so they never run `check-outdated` for real. Only the
  tests of the packed plugin in `src/test/package/` do.

## Knowledge Expansion & Persistent Memory

- The task passes its options to the command line of `check-outdated`. When
  you use an option, check that the installed version supports it
  (`node_modules/check-outdated/`;
  `https://github.com/jens-duttke/check-outdated`).

## Security & Guardrails

The first three rules repeat base rules on purpose: they apply even if the
base rules are missing.

- Never hardcode, print or log secrets (credentials, API keys, tokens,
  `.env` contents).
- Never run destructive commands (recursive or forced deletes, formatting or
  disk commands), `git push --force`, `git reset --hard` or `git clean`.
- Never commit to `main` or `master`.
- Report vulnerabilities in the runtime dependency `check-outdated` and the
  packages it loads at runtime.
