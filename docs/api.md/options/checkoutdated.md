
<br><a name="module_grunt-check-outdated/options/checkoutdated"></a>

## grunt-check-outdated/options/checkoutdated
> src/lib/options/checkoutdated.js: grunt-check-outdated
> 
>  Validates the options of the task, reads the environment variable DRYRUN
>  and converts the options into the arguments of the check-outdated command
>  line.


* [grunt-check-outdated/options/checkoutdated](#module_grunt-check-outdated/options/checkoutdated)
    * [.getCheckOutdatedPath([resolve])](#module_grunt-check-outdated/options/checkoutdated.getCheckOutdatedPath) ⇒ <code>string</code>
    * [.getDryrun([value])](#module_grunt-check-outdated/options/checkoutdated.getDryrun) ⇒ <code>boolean</code>
    * [.getChkOutdatedOptions()](#module_grunt-check-outdated/options/checkoutdated.getChkOutdatedOptions) ⇒ <code>object</code>
    * [.getChkOutdatedIgnoreOptions()](#module_grunt-check-outdated/options/checkoutdated.getChkOutdatedIgnoreOptions) ⇒ <code>object</code>
    * [.getOptions()](#module_grunt-check-outdated/options/checkoutdated.getOptions) ⇒ <code>Object</code>
    * [.getTaskOptions(task)](#module_grunt-check-outdated/options/checkoutdated.getTaskOptions) ⇒ <code>Object</code>
    * [.toArgs(grunt, task, [options])](#module_grunt-check-outdated/options/checkoutdated.toArgs) ⇒ <code>Object</code>


<br><a name="module_grunt-check-outdated/options/checkoutdated.getCheckOutdatedPath"></a>

### grunt-check-outdated/options/checkoutdated.getCheckOutdatedPath([resolve]) ⇒ <code>string</code>
> Returns the path to the script of check-outdated.

**Returns**: <code>string</code> - path to check-outdated  
**Throws**:

- <code>Error</code> if check-outdated cannot be resolved. The message names
                    the error code and the command that installs
                    check-outdated, `cause` is the original error (#110).


| Param | Type | Description |
| --- | --- | --- |
| [resolve] | <code>function</code> | returns the file name for a module path and                     throws if it cannot be resolved; defaults to                     `require.resolve` (also for `null`). |


<br><a name="module_grunt-check-outdated/options/checkoutdated.getDryrun"></a>

### grunt-check-outdated/options/checkoutdated.getDryrun([value]) ⇒ <code>boolean</code>
> Determines whether the task runs as a dry run (#156). The first of
>  these that is set applies:
> 
>  1. the option `dryrun`: `true` or `false`; `null` and `undefined`
>     count as not set;
>  2. the environment variable `DRYRUN`: `"true"` or `"false"`; not set
>     or `""` counts as not set;
>  3. the default `false`.
> 
>  `DRYRUN` is read only if the option is not set.

**Returns**: <code>boolean</code> - `true` for a dry run  
**Throws**:

- <code>TypeError</code> If `value` is neither `true`, `false`,
                                  `null` nor `undefined`, or if the option
                                  is not set and `DRYRUN` is neither
                                  `"true"`, `"false"` nor `""`. Strings
                                  are not accepted as option values.


| Param | Type | Description |
| --- | --- | --- |
| [value] | <code>boolean</code>, <code>null</code> | The value of the option `dryrun` |


<br><a name="module_grunt-check-outdated/options/checkoutdated.getChkOutdatedOptions"></a>

### grunt-check-outdated/options/checkoutdated.getChkOutdatedOptions() ⇒ <code>object</code>
> Returns default settings for basic check-outdated options.

**Returns**: <code>object</code> - default settings for basic check-outdated options.  

<br><a name="module_grunt-check-outdated/options/checkoutdated.getChkOutdatedIgnoreOptions"></a>

### grunt-check-outdated/options/checkoutdated.getChkOutdatedIgnoreOptions() ⇒ <code>object</code>
> Returns default settings for basic check-outdated ignore options.

**Returns**: <code>object</code> - default settings for basic check-outdated ignore options.  

<br><a name="module_grunt-check-outdated/options/checkoutdated.getOptions"></a>

### grunt-check-outdated/options/checkoutdated.getOptions() ⇒ <code>Object</code>
> Defines and returns the set of options that is passed to task 'check_outdated'.

**Returns**: <code>Object</code> - check_outdated default options  

<br><a name="module_grunt-check-outdated/options/checkoutdated.getTaskOptions"></a>

### grunt-check-outdated/options/checkoutdated.getTaskOptions(task) ⇒ <code>Object</code>
> Returns grunt task specific options for 'check_outdated'.
> 
>  Note:
>  - The options of the task are validated as the README, section
>    "option values", describes it (#98): not set, `undefined` and `null`
>    apply the default; unknown keys are ignored and not passed on; any
>    other invalid value throws.
>  - Column names and update types are not checked; check-outdated
>    validates them.
>  - Array-valued options (notably `checkoutdated.columns`) are treated as
>    *explicit overrides*:
>      If the user specifies an array in the task configuration, it fully
>      replaces the corresponding default array.
>  - The options of the task are not changed; the result holds copies.
>  - The options are copied with `structuredClone` first, which rejects a
>    function anywhere in them, also under an unknown key; the task has no
>    check of its own for functions (#182).
>  - `dryrun` is determined by `getDryrun`: if the option is not set, the
>    environment variable `DRYRUN` decides (#156).

**Returns**: <code>Object</code> - 'check_outdated' options for grunt task  
**Throws**:

- <code>DOMException</code> `DataCloneError`, if the options hold a function
- <code>TypeError</code> if an option has an invalid value, with the message
         `Invalid value for option '<path>': expected <valid values>, got <value>`,
         or if `DRYRUN` decides and has an invalid value


| Param | Type |
| --- | --- |
| task | <code>grunt.task</code> | 


<br><a name="module_grunt-check-outdated/options/checkoutdated.toArgs"></a>

### grunt-check-outdated/options/checkoutdated.toArgs(grunt, task, [options]) ⇒ <code>Object</code>
> Converts grunt task specific options for 'check_outdated' to an array
>  of arguments for the check-outdated CLI.
> 
>  Note:
>  - Without `options`, the options of `task` are validated by
>    [getTaskOptions](#module_grunt-check-outdated/options/checkoutdated.getTaskOptions)
>    before any argument is built (#98).
>  - `options`, if given, must be a result of `getTaskOptions`; it is not
>    validated again.
>  - Column names, update types and the content of `checkoutdated.opts`
>    are passed on unchanged; check-outdated validates them.
>  - Responsibility of `toArgs` is only to consistently transform the merged task options
>    into CLI arguments for the spawn call.

**Returns**: <code>Object</code> - `{ args, opts }`: the arguments of the command line and
         the task options  
**Throws**:

- <code>Error</code> if `grunt` or `task` is `null` or `undefined`
- <code>TypeError</code> the error of `getTaskOptions` if an option has an
         invalid value
- <code>Error</code> the error of `getCheckOutdatedPath` if check-outdated is
         missing


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> |  |
| task | <code>grunt.task</code> |  |
| [options] | <code>Object</code> | optional task options, as returned by `getTaskOptions` |


<!-- markdownlint-disable-file -->
