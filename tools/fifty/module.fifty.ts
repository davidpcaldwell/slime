//	LICENSE
//	This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not
//	distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/.
//
//	END LICENSE

/**
 * **Fifty** is an authoring framework for SLIME _definitions_: constructs containing both documentation and tests.
 *
 * The documentation is created using ordinary TypeScript type definitions, along with {@link https://tsdoc.org/ | TSDoc}
 * documentation.[<sup>(details)</sup>](#format)
 *
 * Tests are created by writing inline TypeScript IIFEs which will be executed when tests are run.
 *
 * So with Fifty, tests that enforce behavior defined in the documentation can be placed directly adjacent to the documentation
 * itself.
 *
 * The following definition is both an authoring example and an automated test of Fifty. Its `shopping.Exports` type describes
 * the value provided by the sibling `module.js`: the test loads that implementation and checks it against the documented
 * `Database` contract. The definition also contains named parts, assertions, and a test loaded from another definition.
 *
 * <div class="include-code">
 * {@includeCode ./test/data/module.fifty.ts}
 * </div>
 *
 * From the repository root, run its default suite with
 * `JSH_ENGINE=rhino ./fifty test.jsh tools/fifty/test/data/module.fifty.ts`. For browser and individual part commands, see
 * {@link slime.fifty.test | authoring and running Fifty tests}.
 *
 * ## Fifty definitions: authoring documentation
 *
 * Fifty uses the {@link https://tsdoc.org/ | TSDoc} documentation format, and its results are published using
 * {@link https://github.com/TypeStrong/typedoc | TypeDoc}.
 * A definition normally lives beside its implementation. Its namespace and exported types describe the implementation's
 * public values; the implementation's `$export` or `$exports` is typed accordingly. TypeScript types do not create runtime
 * values: tests must load or receive the actual implementation. A definition can also document and test an interface shared
 * by several implementations.
 *
 * ## Fifty definitions: authoring tests
 *
 * Tests are IIFEs adjacent to the types they exercise. Fifty supplies the {@link slime.fifty.test.Kit | test kit} at execution
 * time; a suite registers and runs the tests. See {@link slime.fifty.test | authoring and running tests} for parts,
 * assertions, platform selection, reusable conformance tests, and executable examples.
 *
 * The example above is included from its source with TypeDoc's `@includeCode` tag. Including the same source that the suite
 * executes keeps the displayed example connected to the test; inclusion alone does not run it. `./wf typedoc` generates this
 * project's TypeDoc under `local/doc/typedoc`.
 *
 * ## Serving documentation: `fifty view`
 *
 * Fifty also allows SLIME-based projects to generate and serve their own documentation (interleaved with SLIME's, if SLIME is
 * included in the TypeScript project) via the `fifty view` command.
 *
 * `fifty view` serves the documentation for a project, in a dedicated Chrome browser if Chrome is found. Typedoc documentation will
 * be generated if necessary and served for the top-level repository and nested TypeDoc projects (identified by `README.fifty.ts`
 * or `typedoc.json`) at their respective `local/doc/typedoc` paths. With `--watch`, filesystem changes trigger regeneration;
 * HTML requests serve the latest completed documentation.
 *
 * * `--base <directory>`: top-level directory of the project; defaults to the current working directory.
 * * `--host <hostname>`: hostname suffix to use in the browser's address bar when serving pages. If omitted, the script will provide a host name.
 * * `--index <path>`: relative path to the index page; defaults to `README.html`.
 * * `--watch`: if present, watches for filesystem changes and regenerates documentation; HTML requests do not trigger regeneration.
 * * `--chrome:id <name>`: the private Chrome directory to use (under `local/chrome`); defaults to `documentation`, or `document` if `--watch` is set).
 *
 * ### Embedding `fifty view`
 *
 * Some projects might benefit from a more flexible Fifty UI; an alternative to `fifty view` is to embed its documentation in a
 * SLIME application. The following APIs can be used as building blocks:
 *
 * * The {@link slime.tools.documentation | Documentation API } provides a SLIME servlet handler implementation that serves
 * documentation.
 * * The {@link slime.jsh.Global#ui | `jsh.ui`} API provides the ablity to launch SLIME applications with a UI, and can incorporate the
 * documentation servlet handler implementation defined above.
 *
 * ### [TypeDoc](https://typedoc.org/) information
 *
 * Note that TypeDoc does not support Markdown footnotes.
 *
 * * [TSDoc advanced demo](https://github.com/microsoft/tsdoc/blob/master/api-demo/src/advancedDemo.ts)
 *
 * ## Notes
 *
 * * <a name="format"></a> Technically, since TypeDoc is used to generate the output, currently Fifty documentation can be written in any format
 * understood by TypeDoc. TypeDoc's documentation provides additional information about its support for
 * [JSDoc](https://typedoc.org/documents/Doc_Comments.JSDoc_Support.html)
 * and [TSDoc](https://typedoc.org/documents/Doc_Comments.TSDoc_Support.html).
 */
namespace slime.fifty {
	(
		function(
			fifty: slime.fifty.test.Kit
		) {
			fifty.tests.suite = function() {
				fifty.load("test.fifty.ts");
				fifty.load("view.fifty.ts");
				fifty.load("test/data/module.fifty.ts");
			}
		}
	//@ts-ignore
	)($fifty);
}
