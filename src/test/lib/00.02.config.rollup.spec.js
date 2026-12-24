/**
 *  src/test/lib/00.02.config.rollup.spec.js: grunt-check-outdated
 *
 *  Tests of the build configuration: the task 'call_rollup' and the Rollup
 *  configuration file it loads (#66, #157).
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

const fs        = require( "fs" );
const path      = require( "path" );
const expect    = require( "expect.js" );
const grunt     = require( "grunt" );
const strings   = require( "../../../.config/strings" );

describe( "00.02.config.rollup.spec.js", function () {
  const options = { BUILDDIR: "build", CONFDIR: ".config", LIBDIR: "src/lib", STRINGS: strings };
  const config  = require( "../../../.config/grunt/call_rollup.js" )( grunt, options );

  describe( "Testing the configuration of the task 'call_rollup' (#66).", function () {
    it( "should name an existing Rollup configuration file", function () {
        expect( config.options.config ).to.be( ".config/rollup/rollup.config.cjs" );
        expect( fs.existsSync( config.options.config )).to.be( true );
    });
    it( "should take the input and the output file from LIBDIR and BUILDDIR", function () {
        expect( config.build.options.override ).to.eql({ input: "src/lib/index.js",
                                                         file:  "build/lib/index.js" });
    });
  });

  describe( "Testing the Rollup configuration file with Rollup's loadConfigFile (#66).", function () {
    let loaded         = undefined;
    let loadConfigFile = undefined;

    before( function ( done ) {
      // the first start loads Rollup from a cold file cache and may take longer
      // than mocha's default of 2 seconds (#111)
      this.timeout( 20000 );
      loadConfigFile = require( "rollup/loadConfigFile" ).loadConfigFile;
      loadConfigFile( path.resolve( config.options.config ), config.build.options.override )
        .then(( value ) => { loaded = value; done(); })
        .catch(( error ) => { done( error ); });
    });

    it( "should load one bundle without warnings", function () {
        expect( loaded.options ).to.have.length( 1 );
        expect( loaded.warnings.count ).to.be( 0 );
    });
    it( "should fail if the configuration file does not exist (#111)", function ( done ) {
        loadConfigFile( path.resolve( ".config/rollup/missing.config.cjs" ), { })
          .then(( value ) => { done( new Error( "Should be rejected!" )); },
                ( error ) => {
                  expect( error ).to.be.an( Error );
                  expect( error.message ).to.contain( "missing.config.cjs" );
                  done();
           })
          .catch(( error ) => { done( error ); });
    });
    it( "should bundle src/lib/index.js and keep the Node.js modules fs and path external", function () {
        const bundle = loaded.options[ 0 ];
        expect( bundle.input ).to.be( "src/lib/index.js" );
        expect( bundle.external ).to.eql([ "fs", "path" ]);
    });
    it( "should use the plugin commonjs only, without minifying (#157)", function () {
        // loadConfigFile adds the plugin "stdin" of Rollup's command line itself
        const names = loaded.options[ 0 ].plugins.map(( plugin ) => plugin.name )
                                                 .filter(( name ) => name !== "stdin" );
        expect( names ).to.eql([ "commonjs" ]);
    });
    it( "should write build/lib/index.js as CommonJS without a source map (#157)", function () {
        const output = loaded.options[ 0 ].output;
        expect( output ).to.have.length( 1 );
        expect( output[ 0 ].file      ).to.be( "build/lib/index.js" );
        expect( output[ 0 ].format    ).to.be( "cjs" );
        expect( output[ 0 ].sourcemap ).to.be( undefined );
    });
  });

  describe( "Testing the devDependencies of the build (#157).", function () {
    it( "should not list @rollup/plugin-terser", function () {
        const pkg = require( "../../../package.json" );
        expect( pkg.devDependencies ).to.not.have.key( "@rollup/plugin-terser" );
    });
  });
});
