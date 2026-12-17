/**
 *  © 2021, slashlib.org.
 */
const expect    = require( "expect.js"   );
const constants = require( "./00.00.constants" );
const plugin    = require( "../../tasks/tasks" );

describe( "10.00.plugin.spec.js - Testing grunt plugin interface 'tasks/tasks.js'", () => {
  let env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#64)
  before( async () => { env = await constants.env; });

  describe( "Testing exports of module 'tasks/tasks'", () => {
    it( "'plugin' should exist", () => {
        expect( plugin ).not.to.be( undefined  );
        expect( plugin ).not.to.be( null       );
        expect( plugin ).to.be.a(   "function" );
    });
    it( "'plugin' should register", () => {
        expect(() => { plugin( env.grunt ) }).not.to.throwException();
    });
  });
});
