/**
 *  src/test/lib/01.08.utils.toSpawnError.spec.js: grunt-check-outdated
 *
 *  Tests for function toSpawnError of lib/utils.js (#185): the parameters
 *  error and cwd, also null and undefined; errors of the operating system
 *  name a cwd that does not exist or is a file, any other error is returned
 *  unchanged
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

describe( "01.08.utils.toSpawnError.spec.js - Testing function 'toSpawnError' of module 'lib/utils.js' (#185)", function () {
  const utils    = require( "../../lib/utils" );
  // an error of the operating system, as Node.js reports a failed start
  const syserror = () => Object.assign( new Error( "spawn node ENOENT" ), { code: "ENOENT", syscall: "spawn node" });

  [ null, undefined ].forEach(( unset ) => {
    it( `should throw a TypeError if 'error' is ${ unset }`, function () {
        expect(() => utils.toSpawnError( unset, "./does-not-exist" )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( `should return 'error' unchanged if 'cwd' is ${ unset }`, function () {
        const error = syserror();
        expect( utils.toSpawnError( error, unset )).to.be( error );
    });
  });
  it( "should name a 'cwd' that does not exist and keep the error in 'cause'", function () {
      const error  = syserror();
      const result = utils.toSpawnError( error, "./does-not-exist" );
      expect( result         ).to.be.an( Error );
      expect( result.message ).to.be( "cwd: './does-not-exist' does not exist" );
      expect( result.cause   ).to.be( error );
  });
  it( "should name a 'cwd' that is a file and keep the error in 'cause'", function () {
      const error  = syserror();
      const result = utils.toSpawnError( error, __filename );
      expect( result.message ).to.be( `cwd: '${ __filename }' is not a directory` );
      expect( result.cause   ).to.be( error );
  });
  it( "should return 'error' unchanged if 'cwd' is a directory", function () {
      const error = syserror();
      expect( utils.toSpawnError( error, __dirname )).to.be( error );
  });
  it( "should return an error without 'syscall' unchanged", function () {
      const error = new TypeError( "spawn threw" );
      expect( utils.toSpawnError( error, "./does-not-exist" )).to.be( error );
  });
  it( "should return 'error' unchanged if 'cwd' is no string", function () {
      const error = syserror();
      expect( utils.toSpawnError( error, 1 )).to.be( error );
  });
});
