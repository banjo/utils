const isMergeable = (value: any): boolean =>
    typeof value === "object" &&
    value !== null &&
    !/^\[object (RegExp|Date)]$/.test(Object.prototype.toString.call(value)) &&
    value.$$typeof !== Symbol.for("react.element");

const getKeys = (value: object): PropertyKey[] => [
    ...Object.keys(value),
    ...Object.getOwnPropertySymbols(value).filter(symbol => isEnumerable(value, symbol)),
];

const isEnumerable = (value: object, key: PropertyKey): boolean =>
    Object.prototype.propertyIsEnumerable.call(value, key);

const cloneValue = (value: any): any => (isMergeable(value) ? deepMerge({}, value) : value);

/**
 * Merge two values into a new object. Arrays are not merged, the source array is used as is.
 * Same result as `deepmerge` with an overwriting `arrayMerge`, at a fraction of the size.
 * `test/deep-merge.test.ts` compares the two.
 */
export const deepMerge = (target: any, source: any): any => {
    if (Array.isArray(source)) return source;
    if (Array.isArray(target)) return cloneValue(source);

    const result: any = {};
    if (isMergeable(target)) {
        for (const key of getKeys(target)) result[key] = cloneValue(target[key]);
    }

    for (const key of getKeys(source)) {
        const exists = Object(target) === target && key in target;
        // Inherited and non-enumerable keys, such as `__proto__`, are not safe to overwrite.
        if (exists && !isEnumerable(target, key)) continue;
        result[key] =
            exists && isMergeable(source[key])
                ? deepMerge(target[key], source[key])
                : cloneValue(source[key]);
    }
    return result;
};
