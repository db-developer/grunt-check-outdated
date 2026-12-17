/**
 *  © 2021, slashtasks.org.
 */
const expect    = require( "expect.js"   );
const constants = require( "./00.00.constants" );

describe( "03.09.tasks.index.spec.js - Testing module 'lib/tasks/index.js'", () => {
  // mocha waits for the hook, so no test runs before the test environment is resolved (#64)
  before( async () => { await constants.env; });

  const tasks   = require( "../../lib/tasks" );

  describe( "Testing exports of module 'tasks'", () => {
    it( "Function 'registerMultiTask' should exist", () => {
        expect( tasks.registerMultiTask ).not.to.be( undefined  );
        expect( tasks.registerMultiTask ).not.to.be( null       );
        expect( tasks.registerMultiTask ).to.be.a(   "function" );
    });
  });
});
