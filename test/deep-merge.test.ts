import reference from "deepmerge";
import { describe, expect, it } from "vitest";
import { deepMerge } from "../src/internal/deep-merge";
import { createRandom } from "./random";

const mergeWithReference = (target: any, source: any): any =>
    reference(target, source, { arrayMerge: (_target, sourceArray) => sourceArray });

const run = (merge: (target: any, source: any) => unknown, target: unknown, source: unknown) => {
    try {
        return { value: merge(target, source) };
    } catch (error) {
        return { error: String(error) };
    }
};

const expectSame = (target: unknown, source: unknown) => {
    const actual = run(deepMerge, target, source);
    const expected = run(mergeWithReference, target, source);
    expect(actual).toStrictEqual(expected);
};

const array = [{ a: 1 }];
const symbol = Symbol("key");
const hidden = Object.defineProperty({ a: 1 }, "hidden", { value: 1, enumerable: false });

const cases: Record<string, [unknown, unknown]> = {
    nested: [{ a: { b: 1, c: 2 } }, { a: { b: 2 }, d: 1 }],
    "array over object": [{ a: { b: 1 } }, { a: [1] }],
    "object over array": [{ a: [1] }, { a: { b: 1 } }],
    "object over primitive": [{ a: 1 }, { a: { b: 1 } }],
    "undefined and null overwrite": [
        { a: 1, b: { c: 1 } },
        { a: undefined, b: null },
    ],
    "root arrays": [[1], [2, 3]],
    "root type mismatch": [[1], { a: 1 }],
    "map and class instances": [
        { a: new Map([[1, 2]]) },
        {
            b: new (class A {
                x = 1;
            })(),
        },
    ],
    "dates and regexps": [{ a: new Date(0) }, { a: /a/, b: new Date(1) }],
    "react elements": [{ a: 1 }, { a: { $$typeof: Symbol.for("react.element"), props: {} } }],
    "symbol keys": [{ [symbol]: { a: 1 } }, { [symbol]: { b: 2 } }],
    "inherited keys": [{}, { toString: 1, constructor: { a: 1 } }],
    "inherited target": [Object.create({ a: 1 }), { a: 2 }],
    "non-enumerable keys": [hidden, { hidden: 2 }],
    "null source": [{}, null],
    "null target": [null, { a: 1 }],
    "primitive source": [{ a: 1 }, 5],
};

describe("deepMerge", () => {
    for (const [name, [target, source]] of Object.entries(cases)) {
        it(`matches deepmerge: ${name}`, () => expectSame(target, source));
    }

    it("does not pollute the prototype", () => {
        const source = JSON.parse(
            '{"__proto__": {"polluted": true}, "a": {"__proto__": {"b": 1}}}'
        );
        expectSame({ a: {} }, source);
        deepMerge({ a: {} }, source);
        expect(({} as any).polluted).toBeUndefined();
    });

    it("clones objects but keeps the reference to arrays", () => {
        const source = { array, object: { a: 1 } };
        const result = deepMerge({}, source);
        expect(result.array).toBe(array);
        expect(result.object).not.toBe(source.object);
        expect(mergeWithReference({}, source).array).toBe(array);
    });

    it("matches deepmerge for random values", () => {
        const random = createRandom(2);
        for (let i = 0; i < 5000; i++) expectSame(random.object(4), random.object(4));
    });
});
