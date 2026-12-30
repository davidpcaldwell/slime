//	LICENSE
//	This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not
//	distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/.
//
//	END LICENSE

/**
 * Fifty allows tests to be embedded in TypeScript definitions.
 *
 * It does so by providing tools that
 * execute definitions (in both the browser and using the {@link slime.jsh | `jsh`} shell) providing a scope variable to the
 * tests called {@link slime.fifty.test.Kit | `fifty` } allowing tests to be defined.
 *
 * The {@link slime.fifty | Fifty overview} includes a runnable definition with documented types and tests. Fifty tests can
 * be embedded directly in TypeScript namespaces as
 * {@link https://developer.mozilla.org/en-US/docs/Glossary/IIFE | IIFEs }
 * that take an argument of type {@link slime.fifty.test.Kit}. The runtime supplies `fifty`; its invocation must be
 * `@ts-ignore`d because TypeScript does not know that the variable is present. Use `$fifty` instead of `fifty` when a
 * namespace named `fifty` would shadow it.
 *
 * ## Suites, parts, and assertions
 *
 * Attach named test functions to `fifty.tests`, which belongs to the current definition. The runner defaults to its `suite`
 * part; registering another part does not automatically add it to the suite. Call it from `suite`, use `fifty.run` to give it
 * a test scope, or use `fifty.load` for a part in another file. `fifty.test.Parent()` creates a test which runs its child
 * test properties recursively. `wip` is a conventional name for a development part, not an automatically selected suite:
 * `--part wip` runs only that registered part, and omitting `--part` runs `suite`.
 *
 * Use `fifty.verify(value).is(expected)` for strict equality, traverse properties on the subject, or use
 * `evaluate(function(value) { ... })` to assert on a result. Its `threw` subject supports assertions on exceptions and
 * `threw.nothing()` for successful evaluation. See {@link slime.definition.verify.Verify} and
 * {@link slime.definition.verify.Subject} for the assertion API and its examples. The `authoring` and `wip` parts in the
 * overview's included definition are executable examples; `authoring` is also run by its suite.
 *
 * ## Reusable tests and fixtures
 *
 * `fifty.load(path, part, value)` runs a part from another definition, with the path relative to the calling definition.
 * Omitting the part selects that file's `suite`. The optional value is passed to the selected part, allowing a reusable
 * conformance test to check an implementation supplied by its caller. The overview's suite loads
 * [child.fifty.ts](https://github.com/davidpcaldwell/slime/blob/main/tools/fifty/test/data/load/child.fifty.ts), whose
 * suite passes an object to the `types.Object` part in
 * [grandchild.fifty.ts](https://github.com/davidpcaldwell/slime/blob/main/tools/fifty/test/data/load/grandchild.fifty.ts).
 * Run the child directly with `./fifty test.jsh tools/fifty/test/data/load/child.fifty.ts`. A fixture can likewise provide a
 * test implementation and manage any resource setup and cleanup around the test; loading a part does not itself define that
 * lifecycle.
 *
 * ## Working with Fifty tests
 *
 * Fifty tests can be run using `jsh`.
 *
 * ### Running Fifty tests under `jsh`
 *
 * From the repository root, run the example's default suite with
 * `JSH_ENGINE=rhino ./fifty test.jsh tools/fifty/test/data/module.fifty.ts`.
 * The existing Promise tests in this example need a Promise-capable engine, such as Rhino; the environment setting selects it
 * when the default engine lacks `Promise`. Run only its development part with
 * `JSH_ENGINE=rhino ./fifty test.jsh tools/fifty/test/data/module.fifty.ts --part wip`.
 * The general form is `./fifty test.jsh file.fifty.ts [--part part]`.
 *
 * ### Running Fifty tests in a browser
 *
 * For browser-compatible definitions, run
 * `JSH_ENGINE=rhino ./fifty test.browser tools/fifty/test/data/module.fifty.ts`. A working `jsh` environment with its browser
 * test plugin available, TypeScript, Tomcat and an installed browser are required. Chrome is the default; `--browser firefox`
 * selects Firefox. `--interactive` keeps the
 * browser open for reruns, rather than reporting results back and exiting automatically.
 *
 * This invokes the underlying `tools/fifty/test-browser.jsh.js` script. The
 * script itself, included below, defines the semantics of the command-line arguments. This is an implementation excerpt,
 * not a Fifty authoring example or a test definition.
 *
 * <div class="include-code">
 * {@includeCode ./test-browser.jsh.js}
 * </div>
 *
 * ### Running Fifty tests in both `jsh` and a browser
 *
 * To create a test that runs the same definition in both `jsh` and a browser, just invoke the `fifty.test.platforms()` method,
 * which will create a test for that definition named `platforms` that runs the `suite` test in both `jsh` and a browser.
 *
 * Thus, the suite can be run on both platforms via:
 *
 * `./fifty test.jsh file.fifty.ts --part platforms`.
 *
 * This will run the platforms test under `jsh`, which first runs the suite under `jsh`, then launches a browser to run it
 * again. See {@link slime.fifty.test.Kit}, specifically the `test.platforms` method.
 *
 * For different platform-specific tests, `fifty.test.multiplatform({ name, jsh, browser })` registers the named part and
 * its platform-specific subparts. From `jsh`, running the named part runs its `jsh` function and launches the browser for
 * its `browser` function. To select one subpart, run `--part name.jsh` with `test.jsh` or `--part name.browser` with
 * `test.browser` respectively. The example registers both
 * `platforms` and `authoringPlatforms`; for example:
 * `JSH_ENGINE=rhino ./fifty test.jsh tools/fifty/test/data/module.fifty.ts --part authoringPlatforms`.
 * Only use `platforms()` when the whole suite supports both environments. Browser tests require a usable graphical browser
 * session; a `jsh`-only test cannot be made browser-compatible merely by registering it as a platform test.
 */
namespace slime.fifty.test {
	export type tests = {
		[x: string]: any
	}

	export interface load {
		/**
		 * Executes a test part from another file. The version that takes a third argument allows an argument of that type
		 * to be created and passed to the test part. This can be used so that Fifty test files can define
		 * conformance tests for a type and Fifty tests that provide implementations of that type can pass them as arguments
		 * to those tests.
		 *
		 * The other form simply executes an arbitrary test part, defaulting to the entire suite (the `suite` part) for the
		 * indicated file.
		 */
		<T>(path: string, part?: string, t?: T)
	}

	export interface MultiplatformTest {
		(): void
		jsh?: () => void
		browser?: () => void
	}

	/**
	 * The variable that appears as `fifty` within the scope of Fifty definition files when executing tests.
	 */
	export interface Kit {
		$loader: slime.loader.old.Loader

		/**
		 * Provides access to Fifty global constructs for this execution. `$platform` and `$api` are available. If running under
		 * `jsh`, the `jsh` global is available as the `jsh` property. If running in the browser, the global `window` property is
		 * available, as well as a global `customElements` that can be used to register custom element constructors and bind them
		 * to a particular custom element name.
		 */
		global: {
			$platform: slime.$api.Platform
			$api: slime.runtime.Exports

			jsh?: slime.jsh.Global
			window?: Window

			customElements?: {
				register: (factory: CustomElementConstructor) => void
			}
		}

		/**
		 * A function that can be used to create subjects and make assertions about them. See {@link slime.definition.verify.Verify}.
		 */
		verify: slime.definition.verify.Verify

		run: (f: () => void, name?: string) => void

		/**
		 * Executes a test part from another file.
		 *
		 * The second argument indicates the part to use, and defaults to `suite`.
		 *
		 * The third part is an optional argument that can be passed to the part. This can be used so that Fifty test files can
		 * define conformance tests for a type and Fifty tests that provide implementations of that type can pass them as arguments
		 * to those tests.
		 *
		 */
		load: <T>(path: string, part?: string, t?: T) => void

		tests: tests

		test: {
			/**
			 * Creates a test that simply loops through its own properties (and if its properties are objects, those properties'
			 * properties, recursively) and executes those as tests. Can be used to easily create a test hierarchy without
			 * having to have the parent repeat the names of all its children.
			 */
			Parent: () => () => void

			/**
			 * Creates a test whose implementation runs the tests specified in the `jsh` member and then launches
			 * the tests specified in the `browser` member in the browser. Also creates `.jsh` and `.browser` tests under the given
			 * name so that the platform suites can be run individually.
			 */
			multiplatform: (p: {
				name: string
				jsh?: () => void
				browser?: () => void
			}) => void

			/**
			 * Defines a multiplatform test named `platforms` that runs the `suite` test under both `jsh` and the browser.
			 */
			platforms: () => void
		}

		evaluate: {
			create: <T,R>(
				f: (t: T) => R,
				string: string
			) => (t: T) => R
		}

		promises: slime.definition.test.promises.Export

		$api: {
			Events: {
				/**
				 * Creates a {@link slime.$api.event.Handlers} that captures and stores all received {@link slime.$api.Event}s for querying.
				 */
				Captor: <T>(t: T) => {
					events: $api.Event<any>[],
					handler: Required<$api.event.Handlers<T>>
				}
			}
		}
	}

	export namespace spy {
		export type Invocation<F extends slime.external.lib.es5.Function<any,any,any>> = (
			F extends slime.external.lib.es5.Function<
				infer T,
				infer P,
				infer R
			> ? {
				target: T
				arguments: P
				returned: R
				// target: ThisParameterType<F>
				// arguments: Parameters<F>
				// returned: ReturnType<F>
			} : never
		);
	}

	export interface Kit {
		spy: {
			create: <T,P extends any[],R,F extends slime.external.lib.es5.Function<T,P,R>>(f: F) => { function: F, invocations: spy.Invocation<F>[] }
		}
	}

	export interface Kit {
		jsh?: kit.Jsh
	}

	(
		function(
			fifty: slime.fifty.test.Kit
		) {
			const { verify } = fifty;
			const { jsh } = fifty.global;

			fifty.tests.test = {};

			fifty.tests.test.jsh = function() {
				var relative = fifty.jsh.file.relative("../..");
				verify(relative).pathname.is(jsh.shell.jsh.src.pathname.toString());

				var temporary = fifty.jsh.file.temporary.location();
				//	TODO	normal verify chaining didn't work for exists()(), second invocation result is not wrapped
				verify(temporary).evaluate(function(p) { return p.file.exists()(); }).is(false);
				verify(temporary).evaluate(function(p) { return p.directory.exists()(); }).is(false);

				var object = fifty.jsh.file.object.getRelativePath("../..");
				verify(object).evaluate(function(p) { return p.toString(); }).is(jsh.shell.jsh.src.pathname.toString());
			}

			fifty.tests.suite = function() {
				if (jsh) {
					fifty.run(fifty.tests.test.jsh);
				}
			}
		}
	//@ts-ignore
	)($fifty)
}


/**
 * Contains constructs that support the Fifty test implementation.
 *
 * Note that general Fifty implementation documentation can be reached through the {@link slime.fifty.internal | `slime.fifty.internal`} namespace.
 *
 * Namespaces:
 * * The {@link slime.fifty.internal.test.scope | `scope`} namespace contains supporting definitions for {@link slime.fifty.test.Kit}.
 * * The {@link slime.fifty.test.internal.test | `test`} namespace contains definitions for `test.js`.
 */
namespace slime.fifty.internal.test {
	export interface Scope {
		success: boolean
		emitter: slime.$api.event.Emitter<slime.fifty.internal.test.Events>

		depth(): number

		/**
		 * Fires an event indicating this scope has started, including the name of the scope in the event payload.
		 */
		start: (name: string) => void

		test: slime.definition.verify.Executor

		/**
		 * Fires an event indicating this scope has finished, including the name, result, and elapsed time of the scope in the event
		 * payload.
		 */
		end: (name: string, result: boolean) => void
	}

	export interface Current {
		scope: slime.fifty.internal.test.Scope
		verify: slime.definition.verify.Verify
	}

	export interface State {
		start: (name: string) => {
			previous: Current
			current: Current
		}
		end: (name: string, was: Current) => boolean
		verify: slime.definition.verify.Verify
		error: (e: any) => void
	}

	export type Executors = (state: slime.fifty.internal.test.State, console: slime.fifty.internal.test.Listener) => {
		runner: (tests: slime.fifty.test.tests, console: slime.fifty.internal.test.Listener)
			=> <T extends unknown>(ascope: slime.fifty.internal.test.AsynchronousScope, callable: (t: T) => void, name: string, argument?: T)
			=> slime.fifty.internal.test.Result

		error: (
			name: string,
			e: Error & { printStackTrace?: () => void; javaException?: any; },
			console: slime.fifty.internal.test.Listener
		) => void

		verify: slime.definition.verify.Verify

		state: () => slime.fifty.internal.test.State
	}

	export interface TestFile {
		file: {
			loader: slime.loader.old.Loader
			path: string
		}
	}

	export interface TestEnvironment {
		environment: {
			jsh?: {
				directory: slime.jrunscript.file.Directory
				loader: slime.loader.old.Loader
			}
		}
	}

	export type TestFileContext = TestFile & TestEnvironment

	/**
	 * @param argument - the argument passed to a fifty.load call; used for type invariant verification xyz
	 */
	export type Load = (
		context: TestFileContext,
		state: {
			synchronous: slime.fifty.internal.test.State
			asynchronous: slime.fifty.internal.test.AsynchronousScopes
		},
		argument?: any
	) => {
		/**
		 * @param part - the part of the test suite. If `undefined`, the default value `"suite"` will be used.
		 */
		part: (part: string) => {
			run: (listener: slime.fifty.internal.test.Listener) => slime.fifty.internal.test.Result
		}

		list: () => slime.fifty.internal.test.Manifest
	}

	export type Result = {
		then: (f: (success: boolean) => void) => void
	}

	export interface Manifest {
		test: boolean
		children: {
			[x: string]: Manifest
		}
	}

	export interface Events {
		start: { name: string }
		test: slime.definition.unit.Test.Result
		end: { name: string, result: boolean, elapsed: number }
	}

	//	TODO	this type is probably not "internal" as it is declared (albeit not by name) in the exports ... but they are the
	//			exports of an internal script, so it is worth thinking about.
	/**
	 * A destination to which test results and progress are sent.
	 */
	export type Listener = slime.$api.event.Handlers<Events>

	export type run = slime.fifty.internal.test.Exports["run"]

	export namespace scope.jsh {
		export interface Scope {
			/**
			 * A loader that will load resources from the same directory as the currently executing Fifty file.
			 */
			loader: slime.loader.old.Loader

			/**
			 * The directory containing the currently executing Fifty file.
			 */
			directory: slime.jrunscript.file.Directory

			/**
			 * The filename of the currently executing Fifty file.
			 */
			filename: string

			fifty: Omit<slime.fifty.test.Kit,"jsh">
		}

		export type Export = (scope: slime.fifty.internal.test.scope.jsh.Scope) => slime.fifty.test.kit.Jsh

		export type Script = slime.runtime.loader.Scoped<void,Export>
	}

	export interface Context {
		library: {
			Verify: slime.definition.verify.Export
		}

		jsh?: {
			global: slime.jsh.Global
			scope: slime.fifty.internal.test.scope.jsh.Export
		}

		window?: {
			global: Window & { console: typeof globalThis["console"] }
		}

		promises?: slime.definition.test.promises.Export
	}

	export type AsynchronousSubscope = () => slime.fifty.internal.test.Result

	export interface AsynchronousScope {
		start: () => void

		/**
		 * Informs this scope of an asynchronous subscope that must be run after its synchronous execution is complete, supplying
		 * the subscope implementation.
		 */
		then: (v: AsynchronousSubscope) => void

		subscopes: () => AsynchronousSubscope[]

		child: () => AsynchronousScope
		wait: () => Promise<any>

		/**
		 * Marks the given Promise as "external" to this scope (for example, the return Promise of the scope). Promises depending
		 * on this promise will *not* block exit from the scope.
		 */
		external: (p: Promise<any>) => void

		test: {
			log: (...a: any[]) => void
			depth: () => number
			setName: (value: string) => void
		}
	}

	export interface AsynchronousScopes {
		push: () => AsynchronousScope
		pop: () => void
		current: () => AsynchronousScope
	}

	export interface Exports {
		/**
		 * Executes a Fifty page at the given path from the given loader, optionally limiting the test to a single part.
		 */
		run: (p: TestFileContext & {
			part?: string
			console: slime.$api.event.Handlers<slime.fifty.internal.test.Events>
		}) => Result

		list: (p: TestFileContext) => Manifest
	}

	export type Script = slime.runtime.loader.Scoped<Context,Exports>
}

namespace slime.fifty.test {

}

namespace slime.fifty.test.internal.test {
}
