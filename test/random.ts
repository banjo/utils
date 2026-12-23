/** Deterministic random values, so that a failing comparison can be reproduced. */
export const createRandom = (seed: number) => {
    let state = seed;
    const int = (max: number): number => {
        state = (state * 48271) % 2147483647;
        return state % max;
    };

    const pool: unknown[] = [];
    const list = (depth: number) => Array.from({ length: int(4) }, () => value(depth - 1));
    const object = (depth: number): Record<string, unknown> => {
        const result: Record<string, unknown> = {};
        for (let i = int(5); i > 0; i--) result["abcde"[int(5)]] = value(depth - 1);
        return result;
    };

    const value = (depth: number): unknown => {
        const leaves = [
            () => int(5),
            () => "xyz"[int(3)],
            () => null,
            () => undefined,
            () => int(2) === 1,
            () => NaN,
            () => new Date(int(3)),
            () => /a/,
            () => BigInt(int(3)),
        ];
        const nested = [
            () => object(depth),
            () => object(depth),
            () => object(depth),
            () => list(depth),
            () => list(depth),
            () => new Map([[value(depth - 1), value(depth - 1)]]),
            () => new Set(list(depth)),
            () => (pool.length > 0 ? pool[int(pool.length)] : {}),
        ];
        const choices = depth > 0 ? [...leaves, ...nested, ...nested] : leaves;
        const result = choices[int(choices.length)]();
        if (typeof result === "object" && result !== null && pool.length < 50) pool.push(result);
        return result;
    };

    return { int, object, value };
};
