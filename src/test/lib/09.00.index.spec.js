/**
 *  © 2021, slashlib.org.
 */
const expect    = require( "expect.js"   );
const constants = require( "./00.00.constants" );

describe( "09.00.index.spec.js - Testing module 'lib/index.js'", () => {
  // mocha waits for the hook, so no test runs before the test environment is resolved (#64)
  before( async () => { await constants.env; });

  const idx     = require( "../../lib/index" );

  describe( "Testing exports of module 'index'", () => {
    it( "Function 'registerMultiTask' should exist", () => {
        expect( idx.registerMultiTask ).not.to.be( undefined  );
        expect( idx.registerMultiTask ).not.to.be( null       );
        expect( idx.registerMultiTask ).to.be.a(   "function" );
    });
  });
});
