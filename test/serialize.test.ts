// @vitest-environment node
import { objectHash } from "ohash";
import { describe, expect, it } from "vitest";
import { serialize } from "../src/internal/serialize";
import { createRandom } from "./random";

const shared = { id: 1 };
const circular: Record<string, unknown> = { name: "a" };
circular.self = circular;

class Point {
    constructor(public x: number) {}
}

const values: Record<string, unknown> = {
    primitives: ["", "a:b", 0, -0, 1.5, NaN, Infinity, BigInt(10), true, false, null, undefined],
    symbols: [Symbol("a"), Symbol.iterator, Object(Symbol("b"))],
    boxed: [Object("a"), Object(1), Object(true), Object(BigInt(1))],
    "key order": { b: 1, a: { d: 1, c: 2 } },
    "sparse array": [1, , 3],
    "repeated reference": [shared, shared, { shared }],
    circular,
    "class instance": new Point(1),
    "null prototype": Object.assign(Object.create(null), { a: 1 }),
    dates: [new Date(0), new Date(0), new Date(1), new Date(NaN), new Date(NaN)],
    toJSON: [{ toJSON: () => ({ a: 1 }) }, { toJSON: () => 5 }, { toJSON: () => undefined }],
    regexps: [/a/g, /a/g, /b/],
    errors: [new Error("a"), new TypeError("a")],
    functions: [() => 1, async () => 1, function* () {}, Math.max, Point],
    maps: new Map<unknown, unknown>([
        ["b", shared],
        ["a", shared],
    ]),
    sets: new Set([2, 1, shared]),
    "typed arrays": [
        new Uint8Array([1]),
        new Uint8ClampedArray([1]),
        new Int8Array([1]),
        new Uint16Array([1]),
        new Int16Array([1]),
        new Uint32Array([1]),
        new Int32Array([1]),
        new Float32Array([1.5]),
        new Float64Array([1.5]),
        new BigInt64Array([BigInt(2), BigInt(1)]),
    ],
    buffers: [new Uint8Array([1, 2]).buffer, Buffer.from("a")],
    "unordered entries": [new URLSearchParams("b=1&a=2"), new URLSearchParams("a=2")],
    "context after unordered entries": [shared, new URLSearchParams("b=1&a=2"), shared, shared],
    others: [new URL("https://a.b/c"), new WeakMap(), Promise.resolve(), Math, JSON],
    file: new File(["a"], "a.txt", { type: "text/plain" }),
};

describe("serialize", () => {
    for (const [name, value] of Object.entries(values)) {
        it(`matches ohash: ${name}`, () => {
            expect(serialize(value)).toBe(objectHash(value));
        });
    }

    it("throws for blobs, like ohash", () => {
        const blob = new Blob(["a"]);
        expect(() => objectHash(blob)).toThrow();
        expect(() => serialize(blob)).toThrow();
    });

    it("matches ohash for random values", () => {
        const random = createRandom(1);
        for (let i = 0; i < 5000; i++) {
            const value = random.value(3);
            expect(serialize(value)).toBe(objectHash(value));
        }
    });
});
