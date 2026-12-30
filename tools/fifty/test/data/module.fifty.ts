//	LICENSE
//	This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not
//	distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/.
//
//	END LICENSE

/**
 * Contains types used for testing Fifty itself. Not intended for external use.
 */
namespace slime.fifty.internal.test.data {
	export namespace shopping {
		/**
		 * Something on the shopping list.
		 */
		interface Item {
			/**
			 * The name of the thing on the shopping list.
			 */
			name: string
		}

		/**
		 * A compendium of wanted items.
		 */
		export interface Database {
			items: Item[],
			add: (p: { item: Item }) => void
		}

		export interface Exports {
			Database: new () => Database
		}
	}
}

(
	function(
		fifty: slime.fifty.test.Kit
	) {
		const { verify } = fifty;
		const { $api, jsh } = fifty.global;

		fifty.tests.types = {};

		fifty.tests.types.Database = function(database: slime.fifty.internal.test.data.shopping.Database) {
			var before = database.items.length;
			database.add({ item: { name: "foo" }});
			verify(database).items.length.is(before + 1);
			verify(database).items[0].name.is("foo");
		}

		fifty.tests.types.Exports = function(exports: slime.fifty.internal.test.data.shopping.Exports) {
			var db = new exports.Database();
			fifty.tests.types.Database(db);
		}

		fifty.tests.subsuite = function() {
			verify(1).is(1);
		}

		fifty.tests.authoring = fifty.test.Parent();
		fifty.tests.authoring.assertions = function() {
			var item = { name: "apple", quantity: 2 };
			verify(item).name.is("apple");
			verify(item).quantity.evaluate(function(n) { return n * 2; }).is(4);
			verify(item).evaluate(function(value) { return value.name; }).threw.nothing();
			verify(function() { throw new TypeError("invalid item"); }).evaluate(function(f) { f(); }).threw.type(TypeError);
		}

		fifty.tests.wip = function() {
			fifty.run(fifty.tests.authoring);
		}

		fifty.test.multiplatform({
			name: "authoringPlatforms",
			jsh: function() { fifty.run(fifty.tests.authoring); },
			browser: function() { fifty.run(fifty.tests.authoring); }
		});
		fifty.test.platforms();

		var run = (jsh) ? $api.fp.now(jsh.shell.subprocess.question, $api.fp.world.Sensor.mapping()) : void(0);

		var test = function(environment,file) {
			return run({
				command: fifty.jsh.file.relative("../../../../fifty").pathname,
				arguments: [
					"test." + environment,
					fifty.jsh.file.relative(file).pathname
				],
				stdio: {
					output: "string",
					error: "string"
				}
			});
		}

		if (fifty.global.jsh) fifty.tests.indent = function() {
			var result = test("jsh", "load/child.fifty.ts");
			jsh.shell.console("===\n" + result.stdio.error + "\n===");

			var lines: string[] = result.stdio.error.split("\n");

			verify(lines[0]).evaluate(function(s) { return s.substring(0,2); }).is.not("  ");

			verify(lines[2]).evaluate(function(s) { return s.substring(0,2); }).is("  ");
			verify(lines[2]).evaluate(function(s) { return s.substring(0,3); }).is.not("   ");

			verify(lines[3]).evaluate(function(s) { return s.substring(0,4); }).is("    ");
			verify(lines[3]).evaluate(function(s) { return s.substring(0,5); }).is.not("     ");
		};

		const bubble = function(where) {
			return function() {
				var result = test(where, "load/bubble.fifty.ts");
				jsh.shell.console("===\n" + result.stdio.error + "\n===");
				//	TODO	exit status 1 is pretty vague; could be lots of reasons
				verify(result).status.is(1);
			}
		};

		fifty.tests.bubble = fifty.test.Parent();

		if (fifty.global.jsh) fifty.tests.bubble.jsh = bubble("jsh");
		//	TODO	this runs under jsh currently; may want to re-examine the flow, it'd be nice to run it under the browser instead
		if (fifty.global.jsh && !fifty.global.jsh.shell.environment.SLIME_TEST_NO_BROWSER) fifty.tests.bubble.browser = bubble("browser");

		fifty.tests.suite = function() {
			//	TODO	use more modern script loading techniques
			var module: slime.fifty.internal.test.data.shopping.Exports = fifty.$loader.module("module.js");
			fifty.run(function() {
				fifty.tests.types.Exports(module);
			});
			fifty.run(fifty.tests.authoring);
			fifty.run(fifty.tests.subsuite);
			fifty.load("load/child.fifty.ts");
			if (fifty.tests.indent) fifty.run(fifty.tests.indent);
			fifty.run(fifty.tests.bubble);

			//	Small demonstration of using function name to name a subsuite
			fifty.run(function name() {
				verify("function name").is("function name");
			});

			fifty.load("no-suite.fifty.ts");
			//	TODO	this suite is run by a JSAPI call into Fifty at loader/api/old/fifty/api.html, but seems like the execution
			//			can't possibly be working because the below suite should fail
			fifty.load("promises.fifty.ts");
		}
	}
//@ts-ignore
)(fifty);
