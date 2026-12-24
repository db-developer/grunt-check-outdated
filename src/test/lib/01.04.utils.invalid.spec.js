/**
 *  src/test/lib/01.04.utils.invalid.spec.js: grunt-check-outdated
 *
 *  Tests for function invalid of lib/utils.js (#185): the parameters path,
 *  expected and value, also null and undefined; the type and the message of
 *  the returned error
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

const expect    = require( "expect.js" );

describe( "01.04.utils.invalid.spec.js - Testing function 'invalid' of module 'lib/utils.js' (#185)", function () {
  const utils = require( "../../lib/utils" );

  [ null, undefined ].forEach(( unset ) => {
    it( `should name 'path' as ${ unset } if it is ${ unset }`, function () {
        expect( utils.invalid( unset, "true or false", 1 ).message )
              .to.be( `Invalid value for option '${ unset }': expected true or false, got 1` );
    });
    it( `should name 'expected' as ${ unset } if it is ${ unset }`, function () {
        expect( utils.invalid( "dryrun", unset, 1 ).message )
              .to.be( `Invalid value for option 'dryrun': expected ${ unset }, got 1` );
    });
    it( `should name 'value' as ${ unset } if it is ${ unset }`, function () {
        expect( utils.invalid( "dryrun", "true or false", unset ).message )
              .to.be( `Invalid value for option 'dryrun': expected true or false, got ${ unset }` );
    });
  });
  it( "should return a TypeError, not throw it", function () {
      expect( utils.invalid( "cwd", "a non-empty string", "" )).to.be.a( TypeError );
  });
  it( "should show the value as util.inspect does", function () {
      expect( utils.invalid( "cwd", "a non-empty string", "" ).message )
            .to.be( "Invalid value for option 'cwd': expected a non-empty string, got ''" );
      expect( utils.invalid( "checkoutdated.types", "an array of non-empty strings", [ "a", 1 ]).message )
            .to.be( "Invalid value for option 'checkoutdated.types': expected an array of non-empty strings, got [ 'a', 1 ]" );
  });
});
