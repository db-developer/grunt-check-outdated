
<br><a name="module_grunt-check-outdated/utils"></a>

## grunt-check-outdated/utils
> src/lib/utils.js: grunt-check-outdated
> 
>  Helper functions of the options and tasks modules: the path of a module,
>  checks of option values and the errors of a process that failed to start
>  or failed.


* [grunt-check-outdated/utils](#module_grunt-check-outdated/utils)
    * [.KINDS](#module_grunt-check-outdated/utils.KINDS) : <code>Object.&lt;string, {expected: string, test: function()}&gt;</code>
    * [.resolve(id)](#module_grunt-check-outdated/utils.resolve) ⇒ <code>string</code>
    * [.isNonEmptyString(value)](#module_grunt-check-outdated/utils.isNonEmptyString) ⇒ <code>boolean</code>
    * [.invalid(path, expected, value)](#module_grunt-check-outdated/utils.invalid) ⇒ <code>TypeError</code>
    * [.isUnset(value)](#module_grunt-check-outdated/utils.isUnset) ⇒ <code>boolean</code>
    * [.object([value], path)](#module_grunt-check-outdated/utils.object) ⇒ <code>Object</code>
    * [.take(source, prefix, defaults, schema)](#module_grunt-check-outdated/utils.take) ⇒ <code>Object</code>
    * [.toSpawnError(error, [cwd])](#module_grunt-check-outdated/utils.toSpawnError) ⇒ <code>Error</code>
    * [.toExitError(error, [child])](#module_grunt-check-outdated/utils.toExitError) ⇒ <code>Error</code>


<br><a name="module_grunt-check-outdated/utils.KINDS"></a>

### grunt-check-outdated/utils.KINDS : <code>Object.&lt;string, {expected: string, test: function()}&gt;</code>
> The kinds of option values (#98): for each kind the valid values, as the
>  error message names them, and the test for them. `null` and `undefined`
>  pass no test.


<br><a name="module_grunt-check-outdated/utils.resolve"></a>

### grunt-check-outdated/utils.resolve(id) ⇒ <code>string</code>
> Resolves a module path from the location of this plugin.

**Returns**: <code>string</code> - The file name, as `require.resolve` returns it  
**Throws**:

- <code>Error</code> The error of `require.resolve`: code `MODULE_NOT_FOUND`
                       if the module cannot be found; a `TypeError` if `id`
                       is `null` or `undefined`


| Param | Type | Description |
| --- | --- | --- |
| id | <code>string</code> | The module path, e.g. `check-outdated/check-outdated.js` |


<br><a name="module_grunt-check-outdated/utils.isNonEmptyString"></a>

### grunt-check-outdated/utils.isNonEmptyString(value) ⇒ <code>boolean</code>
> Returns whether `value` is a non-empty string primitive.

**Returns**: <code>boolean</code> - `true` for a string with at least one character;
                          `false` for anything else, also `null`,
                          `undefined` and boxed strings  

| Param | Type | Description |
| --- | --- | --- |
| value | <code>\*</code> | The value to test |


<br><a name="module_grunt-check-outdated/utils.invalid"></a>

### grunt-check-outdated/utils.invalid(path, expected, value) ⇒ <code>TypeError</code>
> Returns the error for an invalid option value.

**Returns**: <code>TypeError</code> - The error with the message
                               `Invalid value for option '<path>': expected <expected>, got <value>`;
                               `value` is shown as `util.inspect` shows it,
                               `null` and `undefined` in `path` and
                               `expected` as text  

| Param | Type | Description |
| --- | --- | --- |
| path | <code>string</code> | The path of the option, e.g. `node.exec` |
| expected | <code>string</code> | The valid values, e.g. `true or false` |
| value | <code>\*</code> | The invalid value |


<br><a name="module_grunt-check-outdated/utils.isUnset"></a>

### grunt-check-outdated/utils.isUnset(value) ⇒ <code>boolean</code>
> Returns whether `value` means "not set".

**Returns**: <code>boolean</code> - `true` for `undefined` and `null`, `false` for
                          anything else  

| Param | Type | Description |
| --- | --- | --- |
| value | <code>\*</code> | The value to test |


<br><a name="module_grunt-check-outdated/utils.object"></a>

### grunt-check-outdated/utils.object([value], path) ⇒ <code>Object</code>
> Returns the option object `value`.

**Returns**: <code>Object</code> - `value` itself if it is a plain object (its
                              prototype is `Object.prototype` or `null`);
                              a new `{ }` if it is `null` or `undefined`  
**Throws**:

- <code>TypeError</code> If `value` is set, but no plain object
                              (see `invalid`)


| Param | Type | Description |
| --- | --- | --- |
| [value] | <code>Object</code> | The value of the option |
| path | <code>string</code> | The path of the option, named in the error |


<br><a name="module_grunt-check-outdated/utils.take"></a>

### grunt-check-outdated/utils.take(source, prefix, defaults, schema) ⇒ <code>Object</code>
> Copies the known keys of `schema` from `source` into `defaults`, after
>  checking their values. Unset values keep the default, unknown keys of
>  `source` are ignored, arrays are copied.

**Returns**: <code>Object</code> - `defaults` with the set values of `source`  
**Throws**:

- <code>TypeError</code> If a value of `source` is invalid for its
                               kind (see `invalid`); also if `source` or
                               `schema` is `null` or `undefined`, or if
                               `defaults` is and a value is set


| Param | Type | Description |
| --- | --- | --- |
| source | <code>Object</code> | The options to take the values from |
| prefix | <code>string</code> | Put in front of a key in the error message,                                e.g. `node.`; `null` and `undefined` as text |
| defaults | <code>Object</code> | The defaults; changed and returned |
| schema | <code>Object.&lt;string, string&gt;</code> | The known keys and their kinds                                (see `KINDS`) |


<br><a name="module_grunt-check-outdated/utils.toSpawnError"></a>

### grunt-check-outdated/utils.toSpawnError(error, [cwd]) ⇒ <code>Error</code>
> Returns the error to report if the start of a process failed.
> 
>  Node.js reports a missing working directory as ENOENT of the command, not
>  of the directory. If `cwd` is the reason, the returned error names it and
>  keeps the original error in `cause`; any other error is returned unchanged.

**Returns**: <code>Error</code> - A new error if `error` comes from the operating
                         system (`syscall`) and `cwd` does not exist or is
                         no directory; otherwise `error`  
**Throws**:

- <code>TypeError</code> If `error` is `null` or `undefined`


| Param | Type | Description |
| --- | --- | --- |
| error | <code>Error</code> | The error of the start |
| [cwd] | <code>string</code> | The working directory of the process |


<br><a name="module_grunt-check-outdated/utils.toExitError"></a>

### grunt-check-outdated/utils.toExitError(error, [child]) ⇒ <code>Error</code>
> Returns the error to report if check-outdated was started, but failed.
> 
>  The message of Grunt is only the captured output of stderr, which is empty
>  for `stdio: "inherit"` and `"ignore"`. The returned error names
>  check-outdated and the exit code or the signal that ended the process,
>  followed by that output, and keeps the original error in `cause` (#153).
>  check-outdated ends with exit code 1 both for outdated dependencies and
>  for its own errors.

**Returns**: <code>Error</code> - A new error; `error` unchanged without `child`
                           (Grunt did not find the command)  
**Throws**:

- <code>TypeError</code> If `child` is set and `error` is `null` or
                           `undefined`


| Param | Type | Description |
| --- | --- | --- |
| error | <code>Error</code> | The error of Grunt |
| [child] | <code>Object</code> | The child process that `grunt.util.spawn` returned |


<!-- markdownlint-disable-file -->
