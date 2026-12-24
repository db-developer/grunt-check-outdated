/**
 *  src/test/lib/01.00.utils.spec.js: grunt-check-outdated
 *
 *  Tests for lib/utils.js: the module loads, its exports exist (#185)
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

describe( "01.00.utils.spec.js - Testing module 'lib/utils.js' (#185)", function () {
  const utils = require( "../../lib/utils" );

  describe( "Testing exports of module 'utils'", function () {
    [ "resolve", "isNonEmptyString", "invalid", "isUnset", "object", "take", "toSpawnError", "toExitError" ].forEach(( name ) => {
      it( `Function '${ name }' should exist`, function () {
          expect( utils[ name ] ).not.to.be( undefined  );
          expect( utils[ name ] ).not.to.be( null       );
          expect( utils[ name ] ).to.be.a(   "function" );
      });
    });
    it( "Constant 'KINDS' should exist", function () {
        expect( utils.KINDS ).not.to.be( undefined );
        expect( utils.KINDS ).not.to.be( null      );
        expect( utils.KINDS ).to.be.an(  "object"  );
    });
  });
});
