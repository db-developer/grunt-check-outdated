/**
 *  src/test/lib/02.09.options.index.spec.js: grunt-check-outdated
 *
 *  Tests for lib/options/index.js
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

const expect = require( "expect.js" );
const constants = require( "./00.00.constants" );

describe( "02.09.options.index.spec.js - Testing module 'lib/options/index.js'", () => {
  // mocha waits for the hook, so no test runs before the test environment is resolved (#64)
  before( async () => { await constants.env; });

  const options = require( "../../lib/options" );

  describe( "Testing exports of module 'options'", () => {
    it( "Function 'toArgs' should exist", () => {
        expect( options.toArgs ).not.to.be( undefined  );
        expect( options.toArgs ).not.to.be( null       );
        expect( options.toArgs ).to.be.a(   "function" );
    });
  });
});
