/**
 *  src/test/lib/01.05.utils.isUnset.spec.js: grunt-check-outdated
 *
 *  Tests for function isUnset of lib/utils.js (#185): null and undefined
 *  count as not set, falsy values do not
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

describe( "01.05.utils.isUnset.spec.js - Testing function 'isUnset' of module 'lib/utils.js' (#185)", function () {
  const utils = require( "../../lib/utils" );

  [ null, undefined ].forEach(( value ) => {
    it( `should return true if 'value' is ${ value }`, function () {
        expect( utils.isUnset( value )).to.be( true );
    });
  });
  [ false, 0, "", NaN, [ ], { }].forEach(( value ) => {
    it( `should return false for ${ String( value ) || JSON.stringify( value )}`, function () {
        expect( utils.isUnset( value )).to.be( false );
    });
  });
});
