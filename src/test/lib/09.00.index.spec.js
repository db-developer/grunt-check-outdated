/**
 *  src/test/lib/09.00.index.spec.js: grunt-check-outdated
 *
 *  Tests for lib/index.js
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
const constants = require( "./00.00.constants" );

describe( "09.00.index.spec.js", function () {
  // mocha waits for the hook, so no test runs before the test environment is resolved (#64)
  before( function ( done ) {
    constants.env.then(() => { done(); })
                 .catch(( error ) => { done( error ); });
  });

  const idx = require( "../../lib/index" );

  describe( "Testing exports of module 'index'", function () {
    it( "Function 'registerMultiTask' should exist", function () {
        expect( idx.registerMultiTask ).not.to.be( undefined  );
        expect( idx.registerMultiTask ).not.to.be( null       );
        expect( idx.registerMultiTask ).to.be.a(   "function" );
    });
  });
});
