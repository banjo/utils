import { describe, expect, expectTypeOf, it, vi } from "vitest";
import {
    chunk,
    compact,
    difference,
    first,
    groupBy,
    includes,
    intersection,
    keyBy,
    last,
    move,
    partition,
    range,
    remove,
    sample,
    shuffle,
    sortBy,
    take,
    toArray,
    union,
    uniq,
    uniqBy,
    zip,
} from "../src/utils/array";

describe("array", () => {
    vi.resetModules();
    it("first", () => {
        expect(first([1, 2, 3])).toBe(1);
        expect(first([1])).toBe(1);
        expect(first([])).toBe(undefined);
    });

    it("last", () => {
        expect(last([1, 2, 3])).toBe(3);
        expect(last([1])).toBe(1);
        expect(last([])).toBe(undefined);
    });

    it("take", () => {
        expect(take([1, 2, 3], 1)).toEqual([1]);
        expect(take([1, 2, 3], 2)).toEqual([1, 2]);
        expect(take([1, 2, 3], 3)).toEqual([1, 2, 3]);
        expect(take([1, 2, 3], 4)).toEqual([1, 2, 3]);
        expect(take([1, 2, 3], 0)).toEqual([]);
    });

    it("toArray", () => {
        expect(toArray(1)).toEqual([1]);
        expect(toArray([1])).toEqual([1]);
        expect(toArray([])).toEqual([]);
        expect(toArray(null)).toEqual([null]);
        expect(toArray(undefined)).toEqual([undefined]);
        expect(toArray("1")).toEqual(["1"]);
    });

    it("uniq", () => {
        expect(uniq([1, 2, 3, 1, 2, 3])).toEqual([1, 2, 3]);
        expect(uniq([1, 2, 3])).toEqual([1, 2, 3]);
        expect(uniq([])).toEqual([]);
        expect(uniq([1])).toEqual([1]);
        expect(uniq([1, 1])).toEqual([1]);

        const point1 = { x: 1, y: 1 };
        const point2 = { x: 2, y: 2 };
        const point3 = { x: 3, y: 3 };
        const point3ButSame = { x: 3, y: 3 };

        expect(uniq([point1, point2, point3, point3ButSame])).toEqual([point1, point2, point3]);
    });

    it("uniqBy", () => {
        expect(uniqBy([1, 2, 3, 1, 2, 3], x => x)).toEqual([1, 2, 3]);

        const a = { age: 10, name: "jack" };
        const b = { age: 20, name: "jack" };
        const c = { age: 10, name: "john" };

        expect(uniqBy([a, b, c], x => x.age)).toEqual([a, b]);
        expect(uniqBy([a, b, c], x => x.name)).toEqual([a, c]);

        expect(uniqBy([a, b, c], "age")).toEqual([a, b]);
        expect(uniqBy([a, b, c], "name")).toEqual([a, c]);
    });

    it("shuffle", () => {
        const arr = Array.from({ length: 40 }, (_, i) => i + 1);
        expect(shuffle(arr)).not.toEqual(arr);
        expect(shuffle(arr).length).toBe(40);

        const first = Array.from({ length: 40 }, (_, i) => i + 1);
        const copyFirst = [...first];
        const second = shuffle(first);
        expect(first).not.toEqual(second);
        expect(first).toEqual(copyFirst);
    });

    it("chunk", () => {
        expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
        expect(chunk([1, 2, 3, 4, 5], 3)).toEqual([
            [1, 2, 3],
            [4, 5],
        ]);
        expect(chunk([1, 2, 3, 4, 5], 5)).toEqual([[1, 2, 3, 4, 5]]);
        expect(chunk([1, 2, 3, 4, 5], 6)).toEqual([[1, 2, 3, 4, 5]]);
        expect(chunk([1, 2, 3, 4, 5], 1)).toEqual([[1], [2], [3], [4], [5]]);
        expect(chunk([1, 2, 3, 4, 5], 0)).toEqual([]);
        expect(chunk([1, 2, 3, 4, 5], -1)).toEqual([]);
        expect(chunk([], 2)).toEqual([]);
        expect(chunk([1], 2)).toEqual([[1]]);
    });

    it("range", () => {
        expect(range(0)).toEqual([]);
        expect(range(1)).toEqual([0]);
        expect(range(2)).toEqual([0, 1]);
        expect(range(3)).toEqual([0, 1, 2]);

        expect(range(0, 5)).toEqual([0, 1, 2, 3, 4]);
        expect(range(1, 5)).toEqual([1, 2, 3, 4]);
        expect(range(2, 5)).toEqual([2, 3, 4]);

        expect(range(0, 5, 2)).toEqual([0, 2, 4]);
        expect(range(1, 5, 2)).toEqual([1, 3]);
        expect(range(2, 5, 2)).toEqual([2, 4]);
    });

    it("move", () => {
        expect(move([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
        expect(move([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
        expect(move([1, 2, 3], 1, 0)).toEqual([2, 1, 3]);
        expect(move([1, 2, 3], 1, 2)).toEqual([1, 3, 2]);
        expect(move([1, 2, 3], 2, 0)).toEqual([3, 1, 2]);
        expect(move([1, 2, 3], 2, 1)).toEqual([1, 3, 2]);
    });

    it("sample", () => {
        const arr = [1, 2, 3];
        const result = range(100).map(() => sample(arr));
        expect(result).toContain(1);
        expect(result).toContain(2);
        expect(result).toContain(3);
    });

    it("remove", () => {
        expect(remove([1, 2, 3], 1)).toEqual([2, 3]);
        expect(remove([1, 2, 3], 2)).toEqual([1, 3]);
        expect(remove([1, 2, 3], 3)).toEqual([1, 2]);
        expect(remove([1, 2, 3], 4)).toEqual([1, 2, 3]);

        expect(remove([1, 2, 3], x => x === 1)).toEqual([2, 3]);
        expect(remove([1, 2, 3], x => x === 2)).toEqual([1, 3]);

        expect(remove(["abc", "def", "ghi"], x => x === "abc")).toEqual(["def", "ghi"]);
        expect(remove(["abc", "abcd", "ghi"], x => x.startsWith("abc"))).toEqual(["ghi"]);
    });

    it("compact", () => {
        expect(compact([1, 2, 3])).toEqual([1, 2, 3]);
        expect(compact([1, 2, 3, null])).toEqual([1, 2, 3]);
        expect(compact([1, 2, 3, undefined])).toEqual([1, 2, 3]);
        expect(compact([1, 2, 3, null, undefined])).toEqual([1, 2, 3]);
        expect(compact([1, 2, 3, null, undefined, 0])).toEqual([1, 2, 3]);
        expect(compact([1, 2, 3, null, undefined, 0, false])).toEqual([1, 2, 3]);
        expect(compact([1, 2, 3, null, undefined, 0, false, ""])).toEqual([1, 2, 3]);
        expect(compact([1, 2, 3, null, undefined, 0, false, "", NaN])).toEqual([1, 2, 3]);
    });

    it("difference", () => {
        expect(difference([1, 2, 3], [1, 2])).toEqual([3]);
        expect(difference([1, 2, 3], [1, 2, 3])).toEqual([]);
        expect(difference([1, 2, 3], [1, 2, 3, 4])).toEqual([]);
        expect(difference([1, 2, 3], [4])).toEqual([1, 2, 3]);

        expect(difference(["a", "b", "c"], ["a", "b"])).toEqual(["c"]);
        expect(difference(["a", "b", "c"], ["a", "b", "c"])).toEqual([]);
        expect(difference(["a", "b", "c"], ["a", "b", "c", "d"])).toEqual([]);
        expect(difference(["a", "b", "c"], ["d"])).toEqual(["a", "b", "c"]);

        expect(difference([{ a: 1 }, { a: 2 }, { a: 3 }], [{ a: 1 }, { a: 2 }])).toEqual([
            { a: 3 },
        ]);
        expect(difference([{ a: 1 }, { a: 2 }, { a: 3 }], [{ a: 1 }, { a: 2 }, { a: 3 }])).toEqual(
            []
        );
        expect(
            difference([{ a: 1 }, { a: 2 }, { a: 3 }], [{ a: 1 }, { a: 2 }, { a: 3 }, { a: 4 }])
        ).toEqual([]);
        expect(difference([{ a: 1 }, { a: 2 }, { a: 3 }], [{ a: 4 }])).toEqual([
            { a: 1 },
            { a: 2 },
            { a: 3 },
        ]);
    });

    it("intersection", () => {
        expect(intersection([1, 2, 3], [1, 2])).toEqual([1, 2]);
        expect(intersection([1, 2, 3], [1, 2, 3])).toEqual([1, 2, 3]);
        expect(intersection([1, 2, 3], [1, 2, 3, 4])).toEqual([1, 2, 3]);
        expect(intersection([1, 2, 3], [4])).toEqual([]);

        expect(intersection(["a", "b", "c"], ["a", "b"])).toEqual(["a", "b"]);
        expect(intersection(["a", "b", "c"], ["a", "b", "c"])).toEqual(["a", "b", "c"]);
        expect(intersection(["a", "b", "c"], ["a", "b", "c", "d"])).toEqual(["a", "b", "c"]);
        expect(intersection(["a", "b", "c"], ["d"])).toEqual([]);

        expect(intersection([{ a: 1 }, { a: 2 }, { a: 3 }], [{ a: 1 }, { a: 2 }])).toEqual([
            { a: 1 },
            { a: 2 },
        ]);
        expect(
            intersection([{ a: 1 }, { a: 2 }, { a: 3 }], [{ a: 1 }, { a: 2 }, { a: 3 }])
        ).toEqual([{ a: 1 }, { a: 2 }, { a: 3 }]);
        expect(
            intersection([{ a: 1 }, { a: 2 }, { a: 3 }], [{ a: 1 }, { a: 2 }, { a: 3 }, { a: 4 }])
        ).toEqual([{ a: 1 }, { a: 2 }, { a: 3 }]);
        expect(intersection([{ a: 1 }, { a: 2 }, { a: 3 }], [{ a: 4 }])).toEqual([]);
    });

    it("union", () => {
        expect(union([1, 2, 3], [1, 2])).toEqual([1, 2, 3]);
        expect(union([1, 2, 3], [1, 2, 3])).toEqual([1, 2, 3]);
        expect(union([1, 2, 3], [1, 2, 3, 4])).toEqual([1, 2, 3, 4]);

        const a = { a: 1 };
        const b = { a: 2 };
        const c = { a: 3 };
        const d = { a: 3 };

        expect(union([a, b, c], [a, b])).toEqual([a, b, c]);
        expect(union([a, b, c], [a, b, c])).toEqual([a, b, c]);
        expect(union([a, b, c], [a, b, c, d])).toEqual([a, b, c]);
    });

    it("sortBy", () => {
        const a = { name: "a", age: 10 };
        const b = { name: "a", age: 20 };
        const c = { name: "b", age: 10 };
        const d = { name: "b", age: 20 };

        // asc
        expect(sortBy([a, b, c, d], "name")).toEqual([a, b, c, d]);
        expect(sortBy([a, b, c, d], "age")).toEqual([a, c, b, d]);
        expect(sortBy([a, b, c, d], ["name", "age"])).toEqual([a, b, c, d]);
        expect(sortBy([a, b, c, d], ["age", "name"])).toEqual([a, c, b, d]);
        expect(sortBy([b, c, d, a], ["name", "age"])).toEqual([a, b, c, d]);
        expect(sortBy([a, b, c, d], x => x.name)).toEqual([a, b, c, d]);
        expect(sortBy([a, b, c, d], x => x.age)).toEqual([a, c, b, d]);

        // desc
        expect(sortBy([a, b, c, d], "name", "desc")).toEqual([c, d, a, b]);
        expect(sortBy([a, b, c, d], "age", "desc")).toEqual([b, d, a, c]);
        expect(sortBy([a, b, c, d], ["name", "age"], "desc")).toEqual([d, c, b, a]);
        expect(sortBy([a, b, c, d], ["age", "name"], "desc")).toEqual([d, b, c, a]);
        expect(sortBy([b, c, d, a], ["name", "age"], "desc")).toEqual([d, c, b, a]);
        expect(sortBy([a, b, c, d], x => x.name, "desc")).toEqual([c, d, a, b]);
        expect(sortBy([a, b, c, d], x => x.age, "desc")).toEqual([b, d, a, c]);

        const a1 = { name: "Alex", age: 20 };
        const b1 = { name: "Alex", age: 15 };
        const c1 = { name: "Bony", age: 5 };

        expect(sortBy([a1, b1, c1], ["name", "age"])).toEqual([b1, a1, c1]); // returns [a, c, b]
    });

    it("sortBy calls the key function once per item", () => {
        const key = vi.fn((x: number) => x);
        const input = [3, 1, 2, 5, 4];
        expect(sortBy(input, key)).toEqual([1, 2, 3, 4, 5]);
        expect(key).toHaveBeenCalledTimes(5);
        expect(input).toEqual([3, 1, 2, 5, 4]);
    });

    it("sortBy puts undefined items last without passing them to the key function", () => {
        const items = [undefined, { a: 2 }, undefined, { a: 1 }] as { a: number }[];
        const expected = [{ a: 1 }, { a: 2 }, undefined, undefined];
        expect(sortBy(items, x => x.a)).toEqual(expected);
        expect(sortBy([undefined, { a: 1 }] as { a: number }[], x => x.a)).toEqual([
            { a: 1 },
            undefined,
        ]);
    });

    it("difference and intersection handle mixed values", () => {
        const array = [1, "1", NaN, null, undefined, { a: 1 }, true, -0];
        const values = ["1", NaN, undefined, { a: 1 }, 0];
        expect(difference<unknown>(array, values)).toEqual([1, null, true]);
        expect(intersection<unknown>(array, values)).toEqual(["1", NaN, undefined, { a: 1 }, -0]);
    });

    it("groupBy", () => {
        const a = { name: "a", age: 10 };
        const b = { name: "a", age: 20 };
        const c = { name: "b", age: 10 };
        const d = { name: "b", age: 20 };

        // group by string
        expect(groupBy([a, b, c, d], "name")).toEqual({
            a: [a, b],
            b: [c, d],
        });
        expect(groupBy([a, b, c, d], "age")).toEqual({
            10: [a, c],
            20: [b, d],
        });

        // group by function
        expect(groupBy([a, b, c, d], x => x.name)).toEqual({
            a: [a, b],
            b: [c, d],
        });

        expect(groupBy([a, b, c, d], x => x.age)).toEqual({
            10: [a, c],
            20: [b, d],
        });
    });

    it("includes", () => {
        const values = ["a", "b", "c"] as const;
        expect(includes(values, "a")).toBe(true);

        const values2 = [1, 2, 3] as const;
        const expectedValue: unknown = 1;

        expectTypeOf(expectedValue).toEqualTypeOf<unknown>();
        if (includes(values2, expectedValue)) {
            expectTypeOf(expectedValue).toEqualTypeOf<(typeof values2)[number]>();
        }
    });

    it("zip", () => {
        const a = [1, 2, 3];
        const b = ["a", "b", "c"];

        expect(zip(a, b)).toEqual([
            [1, "a"],
            [2, "b"],
            [3, "c"],
        ]);

        expect(zip(a, b, [true, false, true])).toEqual([
            [1, "a", true],
            [2, "b", false],
            [3, "c", true],
        ]);

        expect(zip(a, b, [true, false, true], [1, 2, 3])).toEqual([
            [1, "a", true, 1],
            [2, "b", false, 2],
            [3, "c", true, 3],
        ]);
    });

    it("partition", () => {
        const a = [1, 2, 3];
        expect(partition(a, x => x > 2)).toEqual([[3], [1, 2]]);

        const b = ["a", "b", "c"];
        expect(partition(b, x => x === "a")).toEqual([["a"], ["b", "c"]]);

        const c = [{ a: 1 }, { a: 2 }, { a: 3 }];
        expect(partition(c, x => x.a > 2)).toEqual([[{ a: 3 }], [{ a: 1 }, { a: 2 }]]);

        const d = [
            { name: "john", age: 10 },
            { name: "john", age: 20 },
            { name: "jack", age: 10 },
        ];
        expect(partition(d, x => x.name === "john")).toEqual([
            [
                { name: "john", age: 10 },
                { name: "john", age: 20 },
            ],
            [{ name: "jack", age: 10 }],
        ]);
    });

    describe("keyBy", () => {
        it("should key by a property", () => {
            const users = [
                { id: 1, name: "Alice" },
                { id: 2, name: "Bob" },
                { id: 3, name: "Charlie" },
            ];
            expect(keyBy(users, "id")).toEqual({
                1: { id: 1, name: "Alice" },
                2: { id: 2, name: "Bob" },
                3: { id: 3, name: "Charlie" },
            });
            expect(keyBy(users, "name")).toEqual({
                Alice: { id: 1, name: "Alice" },
                Bob: { id: 2, name: "Bob" },
                Charlie: { id: 3, name: "Charlie" },
            });
        });

        it("should key by a function", () => {
            const users = [
                { id: 1, name: "Alice" },
                { id: 2, name: "Bob" },
                { id: 3, name: "Charlie" },
            ];
            expect(keyBy(users, user => user.id)).toEqual({
                1: { id: 1, name: "Alice" },
                2: { id: 2, name: "Bob" },
                3: { id: 3, name: "Charlie" },
            });
            expect(keyBy(users, user => user.name.toUpperCase())).toEqual({
                ALICE: { id: 1, name: "Alice" },
                BOB: { id: 2, name: "Bob" },
                CHARLIE: { id: 3, name: "Charlie" },
            });
        });

        it("should use the last item for duplicate keys", () => {
            const users = [
                { id: 1, name: "Alice" },
                { id: 2, name: "Alice" },
                { id: 3, name: "Bob" },
            ];
            expect(keyBy(users, "name")).toEqual({
                Alice: { id: 2, name: "Alice" },
                Bob: { id: 3, name: "Bob" },
            });
        });

        it("should return an empty object for an empty array", () => {
            expect(keyBy([], "id")).toEqual({});
            expect(keyBy([], x => x)).toEqual({});
        });

        it("should work with numbers as keys", () => {
            const arr = [
                { num: 1, value: "a" },
                { num: 2, value: "b" },
            ];
            expect(keyBy(arr, "num")).toEqual({
                1: { num: 1, value: "a" },
                2: { num: 2, value: "b" },
            });
        });
    });
});
