// @vitest-environment node
import { build as esbuild } from "esbuild";
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { rollup } from "rollup";
import { build as vite } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import rollupConfig from "../rollup.config.js";

// Inside the repo so that external dependencies resolve, and with a copy of
// package.json so that bundlers see the same `sideEffects` field as consumers.
const ROOT = resolve(__dirname, "../temp/bundle-size");

const bundleWithVite = async entry => {
    const result = await vite({
        configFile: false,
        logLevel: "silent",
        build: { write: false, rollupOptions: { input: entry } },
    });
    return result.output.map(file => (file.type === "chunk" ? file.code : "")).join("");
};

const bundleWithEsbuild = async entry => {
    const result = await esbuild({
        entryPoints: [entry],
        bundle: true,
        minify: true,
        format: "esm",
        write: false,
    });
    return result.outputFiles[0].text;
};

const bundlers = [
    { name: "vite", bundle: bundleWithVite },
    { name: "esbuild", bundle: bundleWithEsbuild },
];

// Minified bytes, not compressed. Raise a limit only if the growth is intended.
const cases = [
    { imports: ["capitalize"], maxBytes: 150 },
    { imports: ["shuffle", "capitalize", "isEmpty", "range"], maxBytes: 1000 },
    { imports: ["toMilliseconds"], maxBytes: 500 },
    { imports: ["uniq"], maxBytes: 2700 },
    { imports: ["merge", "clone", "defaults"], maxBytes: 1000 },
];

describe("bundle size", () => {
    beforeAll(async () => {
        mkdirSync(ROOT, { recursive: true });
        copyFileSync(resolve(__dirname, "../package.json"), resolve(ROOT, "package.json"));

        const [{ input, plugins, external }] = rollupConfig;
        const bundle = await rollup({
            input: resolve(__dirname, "..", input),
            plugins,
            external,
        });
        await bundle.write({ file: resolve(ROOT, "dist/index.esm.js"), format: "esm" });
        await bundle.close();
    }, 30_000);

    afterAll(() => {
        rmSync(ROOT, { recursive: true, force: true });
    });

    for (const { name, bundle } of bundlers) {
        for (const { imports, maxBytes } of cases) {
            it(`${name}: ${imports.join(", ")} stays below ${maxBytes} bytes`, async () => {
                const names = imports.join(", ");
                const entry = resolve(ROOT, `${name}-${imports.join("-")}.js`);
                writeFileSync(
                    entry,
                    `import { ${names} } from "./dist/index.esm.js";\nglobalThis.used = [${names}];\n`
                );

                const code = await bundle(entry);

                expect(code).toContain("globalThis.used");
                expect(Buffer.byteLength(code)).toBeLessThan(maxBytes);
            }, 30_000);
        }
    }
});
