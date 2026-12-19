/**
 *  src/test/lib/03.09.tasks.index.spec.js: grunt-check-outdated
 *
 *  Tests for lib/tasks/index.js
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

describe( "03.09.tasks.index.spec.js", function () {
  // mocha waits for the hook, so no test runs before the test environment is resolved (#64)
  before( function ( done ) {
    constants.env.then(() => { done(); })
                 .catch(( error ) => { done( error ); });
  });

  const tasks = require( "../../lib/tasks" );

  describe( "Testing exports of module 'tasks'", function () {
    it( "Function 'registerMultiTask' should exist", function () {
        expect( tasks.registerMultiTask ).not.to.be( undefined  );
        expect( tasks.registerMultiTask ).not.to.be( null       );
        expect( tasks.registerMultiTask ).to.be.a(   "function" );
    });
  });
});
