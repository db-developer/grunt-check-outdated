/**
 *  src/test/lib/01.03.utils.KINDS.spec.js: grunt-check-outdated
 *
 *  Tests for constant KINDS of lib/utils.js (#185): the kinds and the valid
 *  values they name; the test of every kind with valid and invalid values,
 *  also null and undefined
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

describe( "01.03.utils.KINDS.spec.js - Testing constant 'KINDS' of module 'lib/utils.js' (#185)", function () {
  const utils = require( "../../lib/utils" );

  it( "should name the valid values of every kind", function () {
      expect( Object.keys( utils.KINDS )).to.eql([ "boolean", "string", "strings", "columns", "count" ]);
      expect( utils.KINDS.boolean.expected ).to.be( "true or false"                           );
      expect( utils.KINDS.string.expected  ).to.be( "a non-empty string"                      );
      expect( utils.KINDS.strings.expected ).to.be( "an array of non-empty strings"           );
      expect( utils.KINDS.columns.expected ).to.be( "a non-empty array of non-empty strings"  );
      expect( utils.KINDS.count.expected   ).to.be( "a non-negative integer or false"         );
  });

  // kind: [ valid values ], [ invalid values ]
  const table = {
    boolean:  [[ true, false ],             [ "true", 0, [ ]]],
    string:   [[ "a" ],                     [ "", new String( "a" ), [ "a" ]]],
    strings:  [[[ ], [ "a", "b" ]],         [ "a", [ "a", "" ], [ "a", 1 ]]],
    columns:  [[[ "name" ], [ "a", "b" ]],  [ [ ], [ "" ], "name" ]],
    count:    [[ false, 0, 3 ],             [ true, -1, 1.5, "1", NaN ]]
  };

  Object.entries( table ).forEach(([ kind, [ valid, invalid ]]) => {
    [ null, undefined ].forEach(( value ) => {
      it( `test of kind '${ kind }' should return false if 'value' is ${ value }`, function () {
          expect( utils.KINDS[ kind ].test( value )).to.be( false );
      });
    });
    it( `test of kind '${ kind }' should return true for its valid values`, function () {
        valid.forEach(( value ) => { expect( utils.KINDS[ kind ].test( value )).to.be( true ); });
    });
    it( `test of kind '${ kind }' should return false for invalid values`, function () {
        invalid.forEach(( value ) => { expect( utils.KINDS[ kind ].test( value )).to.be( false ); });
    });
  });
});
