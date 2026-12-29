/**
 *  src/test/lib/10.02.readme.spec.js: grunt-check-outdated
 *
 *  Compares the code examples in README.md with their tested copies, so that
 *  a change of only one side fails. The copies run in the tests of the packed
 *  plugin (src/test/package/90.01.package.spec.js).
 *
 *  Covers:
 *  - every code block of the README has a tested copy or is an exception with
 *    a reason
 *  - the other direction: a changed example, a missing copy, an unknown block
 *    and an outdated exception are reported
 *
 *//*
 *  Issues:
 *  - #272 test: compare the README examples with their tested copies
 *  - #274 test: check the commands in code elements of the README
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const fs         = require( "fs"        );
const path       = require( "path"      );
const expect     = require( "expect.js" );

const ROOT       = path.resolve( __dirname, "../../.." );
const README     = fs.readFileSync( path.join( ROOT, "README.md" ), "utf8" );

/** The files that contain the copies of the examples. */
const COPYFILES  = [ "src/test/templates/package/check_outdated.js",
                     "src/test/templates/package/Gruntfile.js" ];

/** The blocks without a tested copy; each entry has to match exactly one block. */
const EXCEPTIONS = [
  { language: "<code>", code: "npm install grunt-check-outdated --save-dev", reason: "installation" },
  { language: "<code>", code: "grunt check_outdated", reason: "src/test/package/90.01.package.spec.js runs the task for all targets" },
  { language: "bash", code: "DRYRUN=true grunt check_outdated", reason: "src/test/package/90.01.package.spec.js runs the same command" },
  { language: "bash", code: "DRYRUN= grunt check_outdated",     reason: "src/test/package/90.01.package.spec.js runs the same command" }
];

/**
 *  Returns the fenced code blocks of a Markdown text, and the lines that consist of one <code> element
 *  (language "<code>"), each with its language, its code and its line.
 */
function getBlocks( markdown ) {
  return [ ...markdown.matchAll( /^[ \t]*(`{3,}|~{3,})[ \t]*([^\s`]*)[^\n`]*\n([\s\S]*?)^[ \t]*\1[`~]*[ \t]*$|^[ \t]*<code>((?:(?!<\/?code>).)*)<\/code>[ \t]*$/gm )]
         .map(( match ) => ({ language: match[ 2 ] ?? "<code>", code: match[ 3 ] ?? match[ 4 ],
                              line:     markdown.slice( 0, match.index ).split( "\n" ).length }));
}

/** Returns code without comments and white space, to compare it with other code; strings stay as they are. */
function normalize( code ) {
  return code.replace( /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`[^`\n]*`)|\/\*[\s\S]*?\*\/|\/\/.*|\s+/g,
                       ( match, string ) => string ?? "" );
}

/** Tells whether an exception stands for a block. */
function isException( exception, block ) {
  return exception.language === block.language && exception.code === block.code.trim();
}

/** Returns a message for every block without a copy, and for every exception that does not match exactly one block. */
function findProblems( markdown, copies, exceptions ) {
  const blocks = getBlocks( markdown );
  return [
    ...blocks.filter(( block ) => ! exceptions.some(( exception ) => isException( exception, block )))
             .filter(( block ) => ! copies.some(( copy ) => copy.includes( normalize( block.code ))))
             .map(( block ) => `README.md:${ block.line } (${ block.language }) differs from its tested copy` ),
    ...exceptions.filter(( exception ) => blocks.filter(( block ) => isException( exception, block )).length !== 1 )
                 .map(( exception ) => `the exception '${ exception.code }' does not match exactly one block` )
  ];
}

describe( "10.02.readme.spec.js", () => {
  const copies   = COPYFILES.map(( file ) => normalize( fs.readFileSync( path.join( ROOT, file ), "utf8" )));
  const examples = getBlocks( README ).filter(( block ) =>
    ! EXCEPTIONS.some(( exception ) => isException( exception, block )));

  describe( "Testing the code blocks of the README (#272)", () => {
    it( "should find examples, and every line with a fence belongs to a block", () => {
        expect( examples ).not.to.be.empty();
        expect( README.match( /^.*(```|~~~).*$/gm )).to.have.length( 2 * getBlocks( README ).filter(({ language }) => language !== "<code>" ).length );
    });
    it( "should find a tested copy or an exception for every block", () => {
        expect( findProblems( README, copies, EXCEPTIONS )).to.eql([ ]);
    });
  });

  describe( "Testing that a change of only one side is reported (#272)", () => {
    examples.forEach(({ code, language, line }) => {
      const message = `README.md:${ line } (${ language }) differs from its tested copy`;

      it( `should report the example in line ${ line }, if it is changed`, () => {
          const changed = README.replace( code, () => code.replace( /[({]/, "$&changed" ));
          expect( changed ).not.to.be( README );
          expect( findProblems( changed, copies, EXCEPTIONS )).to.eql([ message ]);
      });
      it( `should report the example in line ${ line }, if its copy is changed`, () => {
          const example = normalize( code );
          const changed = copies.map(( copy ) => copy.replaceAll( example, () => example.replace( /[({]/, "$&changed" )));
          expect( findProblems( README, changed, EXCEPTIONS )).to.contain( message );
      });
    });
    it( "should report every example, if the copies are missing", () => {
        expect( findProblems( README, [ ], EXCEPTIONS )).to.have.length( examples.length );
    });
  });

  describe( "Testing unknown blocks and exceptions (#272)", () => {
    const exception = { language: "bash", code: "run", reason: "test" };
    const block     = "``` bash\nrun\n```\n";
    const outdated  = "the exception 'run' does not match exactly one block";

    [
      [ "without a language",                   "text\n\n```\nunknown\n```\n",                    "README.md:3 ()"           ],
      [ "with a space before the language",     "``` javascript\nunknown\n```\n",                 "README.md:1 (javascript)" ],
      [ "in a list, with CRLF as line endings", "- item\r\n\r\n  ```js\r\n  unknown\r\n  ```\r\n", "README.md:3 (js)"         ],
      [ "with tildes as fence",                 "~~~js\nunknown\n~~~\n",                          "README.md:1 (js)"         ],
      [ "as a line with a code element",        "text\r\n\r\n<code>unknown</code>  \r\n",         "README.md:3 (<code>)"     ]
    ].forEach(([ title, markdown, place ]) => {
      it( `should report an unknown block ${ title }`, () => {
          expect( findProblems( markdown, copies, [ ])).to.eql([ `${ place } differs from its tested copy` ]);
      });
    });
    it( "should ignore code elements within a text, and those in a code block (#274)", () => {
        expect( getBlocks( "a <code>b</code>\n<code>c</code>, <code>d</code>\n" )).to.eql([ ]);
        expect( getBlocks( "```html\n<code>e</code>\n```\n" )).to.eql([{ language: "html", code: "<code>e</code>\n", line: 1 }]);
    });
    it( "should accept an exception that matches exactly one block", () => {
        expect( findProblems( block, [ ], [ exception ])).to.eql([ ]);
    });
    it( "should report an exception without a block, or with several blocks", () => {
        expect( findProblems( "",                    [ ], [ exception ])).to.eql([ outdated ]);
        expect( findProblems( `${ block }${ block }`, [ ], [ exception ])).to.eql([ outdated ]);
    });
    it( "should report a command that is changed, and its exception", () => {
        expect( findProblems( block.replace( "run", "run --all" ), [ ], [ exception ]))
          .to.eql([ "README.md:1 (bash) differs from its tested copy", outdated ]);
    });
  });

  describe( "Testing what the comparison ignores (#272)", () => {
    [
      [ "line comments, white space and line endings", "const a = {\r\n  b: \"c\"   // don't: \"c\r\n};\r\n" ],
      [ "a comment of several lines",                  "const a = { /* d: \"https://b.org\", // d\n  e: 'f */ b: \"c\" };" ]
    ].forEach(([ title, code ]) => {
      it( `should ignore ${ title }`, () => {
          expect( normalize( code )).to.be( normalize( "const a = { b: \"c\" };" ));
      });
    });
    [
      [ "white space in a string",       "a( \"b c\" )",              "a( \"bc\" )"               ],
      [ "a URL",                         "a( \"https://b.org/c\" )",  "a( \"https://b.org/d\" )"  ],
      [ "the code after a URL",          "a( \"https://b.org\", 1 )", "a( \"https://b.org\", 2 )" ],
      [ "a glob in single quotes",       "a( 'b/**/*.js', 1 )",       "a( 'b/**/*.js', 2 )"       ],
      [ "a template literal",            "a( `${ B }/1/file.json` )", "a( `${ B }/2/file.json` )" ],
      [ "a value in front of a comment", "a = 1; // one",             "a = 2; // one"             ],
      [ "a value between two comments",  "/* a */ a = 1; /* b */",    "/* a */ a = 2; /* b */"    ]
    ].forEach(([ title, one, other ]) => {
      it( `should not ignore ${ title }`, () => {
          expect( normalize( one )).not.to.be( normalize( other ));
      });
    });
  });
});