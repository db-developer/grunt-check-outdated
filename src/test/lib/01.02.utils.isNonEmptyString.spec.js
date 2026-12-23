/**
 *  src/test/lib/01.02.utils.isNonEmptyString.spec.js: grunt-check-outdated
 *
 *  Tests for function isNonEmptyString of lib/utils.js (#185): the parameter
 *  value, also null and undefined; strings with and without characters,
 *  boxed strings, other types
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

describe( "01.02.utils.isNonEmptyString.spec.js - Testing function 'isNonEmptyString' of module 'lib/utils.js' (#185)", function () {
  const utils = require( "../../lib/utils" );

  [ null, undefined ].forEach(( value ) => {
    it( `should return false if 'value' is ${ value }`, function () {
        expect( utils.isNonEmptyString( value )).to.be( false );
    });
  });
  it( "should return true for a string with characters", function () {
      expect( utils.isNonEmptyString( "a" )).to.be( true );
      expect( utils.isNonEmptyString( " " )).to.be( true );
  });
  it( "should return false for an empty string", function () {
      expect( utils.isNonEmptyString( "" )).to.be( false );
  });
  it( "should return false for a boxed string", function () {
      expect( utils.isNonEmptyString( new String( "a" ))).to.be( false );
  });
  [ 1, true, [ "a" ], { }].forEach(( value ) => {
    it( `should return false for ${ JSON.stringify( value )}`, function () {
        expect( utils.isNonEmptyString( value )).to.be( false );
    });
  });
});
