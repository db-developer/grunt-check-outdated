/**
 *  src/test/lib/01.01.utils.resolve.spec.js: grunt-check-outdated
 *
 *  Tests for function resolve of lib/utils.js (#185): the parameter id, also
 *  null and undefined; a module path that resolves and one that does not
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

describe( "01.01.utils.resolve.spec.js - Testing function 'resolve' of module 'lib/utils.js' (#185)", function () {
  const utils = require( "../../lib/utils" );

  [ null, undefined ].forEach(( value ) => {
    it( `should throw a TypeError if 'id' is ${ value }`, function () {
        expect(() => utils.resolve( value )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
  });
  it( "should return the file name of a module path", function () {
      expect( utils.resolve( "check-outdated/check-outdated.js" ))
            .to.be( require.resolve( "check-outdated/check-outdated.js" ));
  });
  it( "should throw the error of require.resolve for a module that does not exist", function () {
      expect(() => utils.resolve( "no-such-module/x.js" )).to.throwException(( error ) => {
        expect( error.code ).to.be( "MODULE_NOT_FOUND" );
      });
  });
});
