/**
 *  src/test/lib/01.06.utils.object.spec.js: grunt-check-outdated
 *
 *  Tests for function object of lib/utils.js (#185): the parameters value
 *  and path, also null and undefined; plain objects are returned unchanged,
 *  anything else throws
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

describe( "01.06.utils.object.spec.js - Testing function 'object' of module 'lib/utils.js' (#185)", function () {
  const utils = require( "../../lib/utils" );

  [ null, undefined ].forEach(( unset ) => {
    it( `should return a new empty object if 'value' is ${ unset }`, function () {
        const first = utils.object( unset, "node" );
        expect( first ).to.eql({ });
        expect( utils.object( unset, "node" )).not.to.be( first );
    });
    it( `should return a plain object if 'path' is ${ unset }`, function () {
        const value = { exec: "node" };
        expect( utils.object( value, unset )).to.be( value );
    });
    it( `should name 'path' as ${ unset } in the error if it is ${ unset }`, function () {
        expect(() => utils.object( 1, unset )).to.throwException(( error ) => {
          expect( error.message ).to.be( `Invalid value for option '${ unset }': expected an object, got 1` );
        });
    });
  });
  it( "should return a plain object itself, not a copy", function () {
      const value = { exec: "node" };
      expect( utils.object( value, "node" )).to.be( value );
      const bare  = Object.create( null );
      expect( utils.object( bare, "node" )).to.be( bare );
  });
  [ [ ], "a", 1, new Map() ].forEach(( value ) => {
    it( `should throw a TypeError for ${ value?.constructor?.name }`, function () {
        expect(() => utils.object( value, "node" )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
          expect( error.message ).to.match( /^Invalid value for option 'node': expected an object, got / );
        });
    });
  });
});
