/**
 *  src/test/lib/01.07.utils.take.spec.js: grunt-check-outdated
 *
 *  Tests for function take of lib/utils.js (#185): the parameters source,
 *  prefix, defaults and schema, also null and undefined; set values replace
 *  the defaults, unset values keep them, unknown keys are ignored; arrays
 *  are copied, invalid values throw with the path of the option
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

describe( "01.07.utils.take.spec.js - Testing function 'take' of module 'lib/utils.js' (#185)", function () {
  const utils  = require( "../../lib/utils" );
  const schema = { exec: "string", options: "strings" };

  [ null, undefined ].forEach(( unset ) => {
    it( `should throw a TypeError if 'source' is ${ unset }`, function () {
        expect(() => utils.take( unset, "", { }, schema )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( `should put ${ unset } in front of the key in the error if 'prefix' is ${ unset }`, function () {
        expect(() => utils.take({ exec: "" }, unset, { }, schema )).to.throwException(( error ) => {
          expect( error.message ).to.be( `Invalid value for option '${ unset }exec': expected a non-empty string, got ''` );
        });
    });
    it( `should throw a TypeError if 'defaults' is ${ unset } and a value is set`, function () {
        expect(() => utils.take({ exec: "node" }, "", unset, schema )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( `should throw a TypeError if 'schema' is ${ unset }`, function () {
        expect(() => utils.take({ exec: "node" }, "", { }, unset )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( `should keep the default if a value is ${ unset }`, function () {
        expect( utils.take({ exec: unset }, "", { exec: "node" }, schema )).to.eql({ exec: "node" });
    });
  });
  it( "should return 'defaults' itself with the set values", function () {
      const defaults = { exec: "node", options: [ ]};
      const result   = utils.take({ exec: "/bin/node" }, "", defaults, schema );
      expect( result ).to.be(  defaults );
      expect( result ).to.eql({ exec: "/bin/node", options: [ ]});
  });
  it( "should ignore keys that are not in 'schema'", function () {
      expect( utils.take({ exec: "node", other: 1 }, "", { }, schema )).to.eql({ exec: "node" });
  });
  it( "should copy arrays", function () {
      const options = [ "--a" ];
      const result  = utils.take({ options }, "", { }, schema );
      expect( result.options ).to.eql([ "--a" ]);
      expect( result.options ).not.to.be( options );
  });
  it( "should throw a TypeError with the path of an invalid option", function () {
      expect(() => utils.take({ options: [ 1 ]}, "node.", { }, schema )).to.throwException(( error ) => {
        expect( error ).to.be.a( TypeError );
        expect( error.message ).to.be( "Invalid value for option 'node.options': expected an array of non-empty strings, got [ 1 ]" );
      });
  });
});
