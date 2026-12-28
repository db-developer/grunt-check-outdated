
<br><a name="module_grunt-check-outdated/tasks/checkoutdated"></a>

## grunt-check-outdated/tasks/checkoutdated
> src/lib/tasks/checkoutdated.js: grunt-check-outdated
> 
>  Registers the multi-task check_outdated and runs check-outdated.


* [grunt-check-outdated/tasks/checkoutdated](#module_grunt-check-outdated/tasks/checkoutdated)
    * [.spawnAsync(grunt, config)](#module_grunt-check-outdated/tasks/checkoutdated.spawnAsync) ⇒ <code>Promise.&lt;Object&gt;</code>
    * [.execute(grunt, task, obj)](#module_grunt-check-outdated/tasks/checkoutdated.execute) ⇒ <code>Promise.&lt;Object&gt;</code>
    * [.runTask(grunt, task)](#module_grunt-check-outdated/tasks/checkoutdated.runTask) ⇒ <code>Promise.&lt;Object&gt;</code>
    * [.createTaskFunction(grunt, [run])](#module_grunt-check-outdated/tasks/checkoutdated.createTaskFunction) ⇒ <code>function</code>
    * [.registerMultiTask(grunt)](#module_grunt-check-outdated/tasks/checkoutdated.registerMultiTask)


<br><a name="module_grunt-check-outdated/tasks/checkoutdated.spawnAsync"></a>

### grunt-check-outdated/tasks/checkoutdated.spawnAsync(grunt, config) ⇒ <code>Promise.&lt;Object&gt;</code>
> Promisified adapter for `grunt.util.spawn`.
> 
> Wraps the callback-based `grunt.util.spawn` API into a Promise so it can be
> consumed via async/await without mixing callback and business logic.
> The Promise resolves with the spawn result or rejects with the execution error.

**Returns**: <code>Promise.&lt;Object&gt;</code> - Resolves with the spawn result object provided by Grunt,
         or rejects with an Error if the process cannot be started or fails.
         The message names `config.opts.cwd` if it does not exist or is not
         a directory (#138), and check-outdated with its exit code or signal
         if it fails (#153).  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt runtime instance providing `grunt.util.spawn`. |
| config | <code>Object</code> | Spawn configuration passed through to `grunt.util.spawn`. |
| config.cmd | <code>string</code> | Executable to run. |
| config.args | <code>Array.&lt;string&gt;</code> | Command-line arguments passed to the executable. |
| config.opts | <code>Object</code> | Options object forwarded to the spawn call (env, cwd, stdio). |


<br><a name="module_grunt-check-outdated/tasks/checkoutdated.execute"></a>

### grunt-check-outdated/tasks/checkoutdated.execute(grunt, task, obj) ⇒ <code>Promise.&lt;Object&gt;</code>
> Runs check-outdated with node:
>    'node [node options] check-outdated [arguments]'
> 
>  With `obj.opts.dryrun`, it only logs the command line and does not
>  start check-outdated.

**Returns**: <code>Promise.&lt;Object&gt;</code> - resolves with `obj`; unless it is a dry run,
                             `obj.result` holds the result of the spawn.  
**Throws**:

- <code>Error</code> if `obj`, `obj.args`, `obj.opts`, `obj.opts.cwd` or
                  `obj.opts.node.exec` is missing; the error of
                  `spawnAsync` if check-outdated cannot be started or fails.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | the runtime 'instance' of grunt. |
| task | <code>grunt.task</code> | the current task |
| obj | <code>Object</code> | wrapper for arguments and options, as                              returned by `toArgs`: `{ args, opts }`. |


<br><a name="module_grunt-check-outdated/tasks/checkoutdated.runTask"></a>

### grunt-check-outdated/tasks/checkoutdated.runTask(grunt, task) ⇒ <code>Promise.&lt;Object&gt;</code>
> Runs the check-outdated task:
>    1. converts the options of `task` into arguments with `toArgs`;
>    2. runs check-outdated with them using `execute`.

**Returns**: <code>Promise.&lt;Object&gt;</code> - resolves with the object of `execute`.  
**Throws**:

- <code>Error</code> the error of `toArgs` (invalid option, missing
                  check-outdated) or of `execute`.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | the runtime 'instance' of grunt. |
| task | <code>grunt.task</code> | the current task |


<br><a name="module_grunt-check-outdated/tasks/checkoutdated.createTaskFunction"></a>

### grunt-check-outdated/tasks/checkoutdated.createTaskFunction(grunt, [run]) ⇒ <code>function</code>
> Creates the function Grunt calls when the 'check_outdated' task runs.
> 
>  Grunt ignores a Promise returned by a task function. The created
>  function therefore marks itself as asynchronous with `this.async()`
>  and finishes the task only after `run` has settled: with `done()` if
>  it resolves, with `done( error )` if it rejects or throws. Grunt then
>  reports the message of the error and, with `--stack`, its stack trace
>  (#242). A value that is no Error is wrapped in one, because Grunt would
>  take e.g. `done( undefined )` for a success.

**Returns**: <code>function</code> - the task function; Grunt calls it with the task as `this`.  
**Throws**:

- <code>TypeError</code> if `grunt` is missing.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | the runtime 'instance' of grunt, passed to `run`. |
| [run] | <code>function</code> | runs the task and returns a Promise; defaults to `runTask`. |


<br><a name="module_grunt-check-outdated/tasks/checkoutdated.registerMultiTask"></a>

### grunt-check-outdated/tasks/checkoutdated.registerMultiTask(grunt)
> Registers the 'check_outdated' multitask.
> 
>  Note:
>  - The task function comes from `createTaskFunction`.
>  - Any errors thrown in lower-level functions (e.g., `execute`, `toArgs`, `spawnAsync`)
>    reject the run and fail the task with that error.


| Param | Type |
| --- | --- |
| grunt | <code>grunt</code> | 


<!-- markdownlint-disable-file -->
