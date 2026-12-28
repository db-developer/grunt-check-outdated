# Roadmap

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

Where `grunt-check-outdated` is meant to go: the goal of its further
development, the current state, the planned releases, known limits and
collected ideas. Nothing here is a promise. There are no dates, the
content of a planned release can change, and an idea is not a decision.
Work is tracked as issues in the repository; released changes are listed
in [CHANGELOG.md](../CHANGELOG.md).

## Goal

A thin Grunt task that runs check-outdated and fails the build as long as
a dependency is outdated. The task checks its options, turns them into the
command line of check-outdated and leaves the check itself to
check-outdated.

## Current state

- The multi-task `check_outdated` runs check-outdated with Node.js through
  `grunt.util.spawn`, from the project that uses the plugin (peer
  dependency).
- Every option is validated before check-outdated starts; options that the
  plugin does not know yet are passed on with `checkoutdated.opts`.
- `dryrun` only prints the command line.
- If check-outdated fails, the task names its exit code or the signal that
  ended it.

## Planned releases

None yet.

The README, section [versioning](../README.md#versioning), defines what a
major, a minor and a patch release may change. Patch releases are not
planned: they follow when a bug is fixed.

<!-- volatile begin: legend of the marks; check it on every update, do not copy it unchanged -->

<!-- volatile end -->

## Known limits

- check-outdated ends with exit code 1 both if it finds outdated
  dependencies and if it fails itself, e.g. on an invalid argument or an
  unexpected error. The task can name only the exit code; which of the two
  happened shows only the output of check-outdated, which `quiet: true`
  hides.

## Ideas and open questions

- Tell outdated dependencies apart from errors of check-outdated, e.g. by
  capturing its output with `quiet: true` and showing it if the task
  fails (from #153).

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue in the repository of this project.

[\[TOP\]](#roadmap) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-28 08:38 -->
