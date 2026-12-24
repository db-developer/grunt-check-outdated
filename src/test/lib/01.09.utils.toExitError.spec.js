/**
 *  src/test/lib/01.09.utils.toExitError.spec.js: grunt-check-outdated
 *
 *  Tests for function toExitError of lib/utils.js (#153): the parameters
 *  error and child, also null and undefined; the message names
 *  check-outdated and the exit code or the signal, appends the output of
 *  stderr and keeps the original error in cause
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

describe( "01.09.utils.toExitError.spec.js - Testing function 'toExitError' of module 'lib/utils.js' (#153)", function () {
  const utils  = require( "../../lib/utils" );
  // stands in for the child process that grunt.util.spawn returns
  const exited = { exitCode: 1, signalCode: null };
  const killed = { exitCode: null, signalCode: "SIGTERM" };

  [ null, undefined ].forEach(( unset ) => {
    it( `should throw a TypeError if 'error' is ${ unset } and 'child' is set`, function () {
        expect(() => utils.toExitError( unset, exited )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( `should return 'error' unchanged if 'child' is ${ unset }`, function () {
        const error = new Error( "not found" );
        expect( utils.toExitError( error, unset )).to.be( error );
    });
  });
  it( "should name check-outdated and the exit code and keep the error in 'cause'", function () {
      const error  = new Error( "" );
      const result = utils.toExitError( error, exited );
      expect( result         ).to.be.an( Error );
      expect( result.message ).to.be( "'check-outdated' failed with exit code 1" );
      expect( result.cause   ).to.be( error );
  });
  it( "should name the signal that ended the process", function () {
      expect( utils.toExitError( new Error( "" ), killed ).message )
            .to.be( "'check-outdated' was ended by signal SIGTERM" );
  });
  it( "should append the message of 'error'", function () {
      expect( utils.toExitError( new Error( "some reason" ), exited ).message )
            .to.be( "'check-outdated' failed with exit code 1:\nsome reason" );
  });
});
