import commonjs from "@rollup/plugin-commonjs";
import json from "@rollup/plugin-json";
import resolve from "@rollup/plugin-node-resolve";
import dts from "rollup-plugin-dts";
import esbuild from "rollup-plugin-esbuild";

const entries = ["src/index.ts"];

// Bundled dependencies are initialized by top-level calls (`var x = requireX()`, `new Set("...")`).
// Consumers' bundlers must assume such calls have side effects, so without the annotation
// every dependency is kept even when only an unrelated function is imported.
const TOP_LEVEL_CALL = /^((?:var|const) [\w$]+ = )(require\w+\(\);|new Set\()/gm;

const annotatePureCalls = {
    name: "annotate-pure-calls",
    renderChunk: code => ({
        code: code.replace(TOP_LEVEL_CALL, "$1/* @__PURE__ */ $2"),
        // Only generated and third-party lines change, so the existing mappings are kept.
        map: null,
    }),
};

const plugins = [
    resolve({
        preferBuiltins: true,
    }),
    json(),
    commonjs(),
    esbuild({
        target: "node16",
        minify: false,
    }),
    annotatePureCalls,
];

const external = ["uncrypto", "ohash"];

export default [
    ...entries.map(input => ({
        input,
        output: [
            {
                file: input.replace("src/", "dist/").replace(".ts", ".esm.js"),
                format: "esm",
                sourcemap: true,
            },
            {
                file: input.replace("src/", "dist/").replace(".ts", ".cjs"),
                format: "cjs",
                sourcemap: true,
            },
        ],
        plugins,
        external,
    })),
    ...entries.map(input => ({
        input,
        output: {
            file: input.replace("src/", "dist/").replace(".ts", ".d.ts"),
            format: "esm",
        },
        external,
        plugins: [dts({ respectExternal: true })],
    })),
];

// export default [
//     {
//         input: "src/index.ts",
//         output: [
//             {
//                 file: "dist/index.cjs",
//                 format: "cjs",
//             },
//             {
//                 file: "dist/index.mjs",
//                 format: "esm",
//             },
//         ],
//         plugins,
//     },
// ];
