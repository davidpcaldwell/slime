//	LICENSE
//	This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not
//	distributed with this file, You can obtain one at http://mozilla.org/MPL/2.0/.
//
//	END LICENSE

/**
 * The SLIME `jrunscript` bootstrap API, which is used to provide the API for the `jsh` launcher; some of these APIs may be useful
 * to other callers.
 */
namespace slime.jrunscript.bootstrap {
	/**
	 * A SLIME {@link slime.runtime.loader.Scoped} context used when embedding the bootstrap API.
	 */
	export interface Context {
		debug: boolean
		script: slime.internal.jrunscript.bootstrap.Configuration["script"]
	}

	//	TODO	obviously external type should not depend on internal one
	export type Exports = slime.internal.jrunscript.bootstrap.Global<{},{}>["$api"]

	(
		function(
			fifty: slime.fifty.test.Kit
		) {
			const { jsh } = fifty.global;

			fifty.tests.suite = function() {
				var code: Script = fifty.$loader.script("embed.js");
				var bootstrap = code({
					debug: void(0),
					script: void(0)
				});
				jsh.shell.console(Object.keys(bootstrap).toString());
				var rhino = bootstrap.engine.rhino.running();
				jsh.shell.console("Rhino context: " + String(rhino));
				if (rhino) jsh.shell.console("Rhino optimization: " + String(rhino.getOptimizationLevel()));
				fifty.tests.debuggerState();
			}

			fifty.tests.debuggerState = function() {
				const { verify } = fifty;
				const execute = new Function(
					"Packages", "JavaAdapter", "$api", "$context", "$loader", "$export",
					fifty.$loader.get("embed.js").read(String)
				);

				[true, false, void(0)].forEach(function(initial) {
					[false, true].forEach(function(fails) {
						var state = initial;
						var changes: boolean[] = [];
						var calls = 0;
						var error = new Error("bootstrap failed");
						var caught: any;
						var exported: any;
						var result = {};
						var debuggerApi = initial === void(0) ? void(0) : {
							isBreakOnExceptions: function() { return state; },
							setBreakOnExceptions: function(value: boolean) {
								state = value;
								changes.push(value);
							}
						};
						try {
							execute(
								{}, void(0),
								{ fp: { cast: { unsafe: function(value: any) { return value; } } }, engine: { debugger: debuggerApi } },
								{ debug: false, script: {} },
								{ run: function(path: string, scope: object, target: { $api: object }) {
									calls++;
									verify(path).is("api.js");
									verify(state).is(initial === void(0) ? void(0) : false);
									target.$api = result;
									if (initial === false && fails) state = true;
									if (fails) throw error;
								} },
								function(value: object) { exported = value; }
							);
						} catch (e) {
							caught = e;
						}
						verify(calls).is(1);
						verify(state).is(initial);
						verify(caught === (fails ? error : void(0))).is(true);
						verify(exported === (fails ? void(0) : result)).is(true);
						verify(changes.join(",")).is(initial === true ? "false,true" : initial === false ? "false" : "");
					});
				});
			}
		}
	//@ts-ignore
	)(fifty);

	export type Script = slime.runtime.loader.Scoped<Context,Exports>
}
