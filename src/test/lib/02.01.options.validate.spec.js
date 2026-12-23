/**
 *  src/test/lib/02.01.options.validate.spec.js: grunt-check-outdated
 *
 *  Tests for the validation of the task options in lib/options/checkoutdated.js
 *  (#98), as the README, section "option values", describes it.
 *
 *//*
 *  © 2021 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const util      = require( "util" );
const expect    = require( "expect.js" );
const constants = require( "./00.00.constants" );

describe( "02.01.options.validate.spec.js", function () {
  let env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#64)
  before( function ( done ) {
    constants.env.then(( value ) => { env = value; done(); })
                 .catch(( error ) => { done( error ); });
  });

  const chkoutdt = require( "../../lib/options/checkoutdated" );

  /**
   *  Returns the options that 'getTaskOptions' makes of the task options 'taskopts'.
   *
   *  @param  {Object} taskopts the options of a task stub
   *  @return {Object} the result of 'getTaskOptions'
   */
  function optionsOf( taskopts ) {
    return chkoutdt.getTaskOptions({ options: () => taskopts });
  }

  /**
   *  Nests 'value' under the dotted 'path', e.g. "a.b" -> { a: { b: value }}.
   *
   *  @param  {string} path  dotted path of an option
   *  @param  {any}    value the value of the option
   *  @return {Object} the task options
   */
  function nest( path, value ) {
    return path.split( "." ).reduceRight(( acc, key ) => ({ [ key ]: acc }), value );
  }

  /**
   *  Reads the value at the dotted 'path' of 'obj'.
   *
   *  @param  {Object} obj  the options
   *  @param  {string} path dotted path of an option
   *  @return {any}    the value
   */
  function get( obj, path ) {
    return path.split( "." ).reduce(( o, key ) => o[ key ], obj );
  }

  /**
   *  The standard message of an invalid option.
   *
   *  @param  {string} path     dotted path of the option
   *  @param  {string} expected the valid values
   *  @param  {any}    value    the invalid value
   *  @return {string} the message
   */
  function message( path, expected, value ) {
    return `Invalid option '${ path }': expected ${ expected }, got ${ util.inspect( value )}`;
  }

  // a function is no invalid value of a kind: structuredClone rejects it
  // before any option is checked (see "Functions in the options", #182)
  const fn    = function someFunction() { };
  const KINDS = {
    boolean: { expected: "true or false",
               valid:    [ true, false ],
               invalid:  [ "true", "false", 1, 0, { }, [ ]]},
    string:  { expected: "a non-empty string",
               valid:    [ "some/where" ],
               invalid:  [ "", 1, true, false, { }, [ "x" ]]},
    strings: { expected: "an array of non-empty strings",
               valid:    [[ ], [ "a", "b" ]],
               invalid:  [ "a", 1, true, false, { }, [ "" ], [ 1 ], [ "a", null ]]},
    columns: { expected: "a non-empty array of non-empty strings",
               valid:    [[ "name" ], [ "name", "latest" ]],
               invalid:  [[ ], "name", true, false, { }, [ "" ], [ 1 ]]},
    count:   { expected: "a non-negative integer or false",
               valid:    [ 0, 14, false ],
               invalid:  [ true, -1, 1.5, "5", NaN, Infinity, { }, [ ]]}
  };
  const DEFAULT_COLUMNS = [ "name", "current", "wanted", "latest" ];
  const OPTIONS = [
    [ "cwd",                                        "string",  process.cwd()   ],
    [ "dryrun",                                     "boolean", false           ],
    [ "quiet",                                      "boolean", false           ],
    [ "node.exec",                                  "string",  undefined       ],
    [ "node.options",                               "strings", undefined       ],
    [ "checkoutdated.exec",                         "string",  undefined       ],
    [ "checkoutdated.columns",                      "columns", DEFAULT_COLUMNS ],
    [ "checkoutdated.depth",                        "count",   false           ],
    [ "checkoutdated.minage",                       "count",   false           ],
    [ "checkoutdated.minagepatch",                  "count",   false           ],
    [ "checkoutdated.global",                       "boolean", false           ],
    [ "checkoutdated.preferwanted",                 "boolean", false           ],
    [ "checkoutdated.types",                        "strings", [ ]             ],
    [ "checkoutdated.opts",                         "strings", [ ]             ],
    [ "checkoutdated.ignore.prereleases",           "boolean", false           ],
    [ "checkoutdated.ignore.devdependencies",       "boolean", false           ],
    [ "checkoutdated.ignore.resolutiondependencies","boolean", false           ],
    [ "checkoutdated.ignore.linkedpackages",        "boolean", false           ],
    [ "checkoutdated.ignore.packages",              "strings", [ ]             ]
  ];
  const OBJECTS = [ "node", "checkoutdated", "checkoutdated.ignore" ];

  OPTIONS.forEach(([ path, kind, fallback ]) => {
    const { expected, valid, invalid } = KINDS[ kind ];

    describe( `Option '${ path }'`, function () {
      it( "not set: the default applies", function () {
          expect( get( optionsOf({ }), path )).to.eql( fallback );
      });
      [ undefined, null ].forEach(( value ) => {
        it( `${ value }: the default applies`, function () {
            expect( get( optionsOf( nest( path, value )), path )).to.eql( fallback );
        });
      });
      valid.forEach(( value ) => {
        it( `valid value ${ util.inspect( value )} is taken over`, function () {
            expect( get( optionsOf( nest( path, value )), path )).to.eql( value );
        });
      });
      invalid.forEach(( value ) => {
        it( `invalid value ${ util.inspect( value )} throws a TypeError that names option and value`, function () {
            expect(() => { optionsOf( nest( path, value )); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( message( path, expected, value ));
            });
        });
      });
    });
  });

  OBJECTS.forEach(( path ) => {
    describe( `Option object '${ path }'`, function () {
      [ "x", 1, true, false, [ ], new Date( 0 )].forEach(( value ) => {
        it( `invalid value ${ util.inspect( value )} throws a TypeError that names option and value`, function () {
            expect(() => { optionsOf( nest( path, value )); }).to.throwException(( error ) => {
              expect( error ).to.be.a( TypeError );
              expect( error.message ).to.be( message( path, "an object", value ));
            });
        });
      });
      it( "accepts an object without prototype", function () {
          expect(() => { optionsOf( nest( path, Object.create( null ))); }).not.to.throwException();
      });
      it( "ignores an unknown key and does not pass it on", function () {
          const value = optionsOf( nest( path, { unknown: 1 }));
          expect( get( value, path )).not.to.have.property( "unknown" );
      });
    });
  });

  // a function anywhere in the options makes structuredClone fail before any
  // option is checked: the task has no check of its own for functions (#182)
  describe( "Functions in the options (#182)", function () {
    [[ "as option 'cwd'",                          { cwd: fn }],
     [ "as option object 'node'",                  { node: fn }],
     [ "inside option 'checkoutdated.depth'",      { checkoutdated: { depth: fn }}],
     [ "under an unknown top-level key",           { unknown: fn }],
     [ "under an unknown key of 'checkoutdated'",  { checkoutdated: { unknown: fn }}]
    ].forEach(([ where, taskopts ]) => {
      it( `a function ${ where } throws a DataCloneError`, function () {
          expect(() => { optionsOf( taskopts ); }).to.throwException(( error ) => {
            expect( error.name ).to.be( "DataCloneError" );
          });
      });
    });
  });

  describe( "Unknown keys and the input", function () {
    it( "an unknown top-level key is ignored", function () {
        const value = optionsOf({ unknown: 1 });
        expect( value ).not.to.have.property( "unknown" );
    });
    it( "neither the input nor the defaults are changed", function ( done ) {
        const input = () => ({
          cwd: process.cwd(), dryrun: true, quiet: false,
          node: { exec: "/some/where/node", options: [ "--inspect" ]},
          checkoutdated: {
            columns: [ "name" ], depth: 2, minage: 7, minagepatch: 1, global: false,
            preferwanted: true, types: [ "minor" ], opts: [ "--some-flag" ],
            ignore: { prereleases: true, devdependencies: false, resolutiondependencies: true,
                      linkedpackages: false, packages: [ "webpack" ]}
          }
        });
        const taskopts = input();
        const task     = { options: () => taskopts };
        chkoutdt.toArgs( env.grunt, task )
                .then(( value ) => {
                        value.opts.checkoutdated.columns.push( "latest" );
                        value.opts.node.options.push( "--trace-warnings" );
                        expect( taskopts ).to.eql( input());
                        expect( chkoutdt.getChkOutdatedOptions().columns ).to.eql( DEFAULT_COLUMNS );
                        done();
                 })
                .catch(( error ) => { done( error ); });
    });
  });

  describe( "Function 'toArgs' with invalid task options", function () {
    it( "rejects with the TypeError before it builds any argument ('checkoutdated.columns' = [ ])", function ( done ) {
        const task = { options: () => ({ checkoutdated: { columns: [ ]}}) };
        chkoutdt.toArgs( env.grunt, task )
                .then(( value ) => { done( new Error( "Should be rejected!" )); },
                      ( error ) => {
                        expect( error ).to.be.a( TypeError );
                        expect( error.message ).to.be( message( "checkoutdated.columns", KINDS.columns.expected, [ ]));
                        done();
                 })
                .catch(( error ) => { done( error ); });
    });
    it( "rejects 'dryrun' = \"false\" instead of starting a dry run", function ( done ) {
        const task = { options: () => ({ dryrun: "false" }) };
        chkoutdt.toArgs( env.grunt, task )
                .then(( value ) => { done( new Error( "Should be rejected!" )); },
                      ( error ) => {
                        expect( error ).to.be.a( TypeError );
                        expect( error.message ).to.be( message( "dryrun", KINDS.boolean.expected, "false" ));
                        done();
                 })
                .catch(( error ) => { done( error ); });
    });
  });
});
