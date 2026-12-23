const TYPED_ARRAY = /^(uint8clamped|u?int(8|16|32)|float(32|64))array$/;
const NATIVE_FUNCTION = "[native code] }";

type Context = Map<unknown, number>;

const serializeWithContext = (root: unknown): [string, Context] => {
    let output = "";
    let context: Context = new Map();

    const writeArray = (items: unknown[]) => {
        output += `array:${items.length}:`;
        for (const item of items) write(item);
    };

    const writeUnordered = (items: unknown[]) => {
        if (items.length < 2) return writeArray(items);
        output += `array:${items.length}:`;
        const merged: Context = new Map();
        const parts = items.map(item => {
            const [text, itemContext] = serializeWithContext(item);
            itemContext.forEach((index, key) => merged.set(key, index));
            return text;
        });
        context = merged;
        writeArray(parts.sort());
    };

    const writeType = (type: string, value: any): void => {
        if (type === "string") {
            output += `string:${value.length}:${value}`;
        } else if (type === "null") {
            output += "Null";
        } else if (type === "undefined") {
            output += "Undefined";
        } else if (type === "boolean") {
            output += `bool:${value}`;
        } else if (type === "regexp") {
            output += `regex:${value}`;
        } else if (/^(number|bigint|symbol|error)$/.test(type)) {
            output += `${type}:${value.toString()}`;
        } else if (type === "function") {
            const isNative = Function.prototype.toString.call(value).endsWith(NATIVE_FUNCTION);
            output += "fn:";
            write(isNative ? "[native]" : value.toString());
        } else if (type === "array") {
            writeArray(value);
        } else if (type === "blob") {
            throw new Error("Hashing Blob objects is currently not supported");
        } else {
            output += `${type}:`;
            if (type === "map" || type === "set") {
                writeArray([...value]);
            } else if (type === "arraybuffer") {
                write(new Uint8Array(value));
            } else if (TYPED_ARRAY.test(type)) {
                write([...value]);
            } else if (type === "file") {
                write([value.name, value.size, value.type, undefined]);
            } else if (typeof value.entries === "function") {
                writeUnordered(Array.from(value.entries()));
            }
        }
    };

    const writeObject = (value: any): void => {
        if (typeof value?.toJSON === "function") return writeObject(value.toJSON());

        const type = Object.prototype.toString.call(value).slice(8, -1).toLowerCase();
        const seenIndex = context.get(value);
        if (seenIndex !== undefined) return write(`[CIRCULAR:${seenIndex}]`);
        context.set(value, context.size);

        if (!/^(async)?function$|^object$/.test(type)) return writeType(type, value);

        const keys = Object.keys(value).sort();
        output += `object:${keys.length}:`;
        for (const key of keys) {
            write(key);
            output += ":";
            write(value[key]);
            output += ",";
        }
    };

    const write = (value: unknown): void => {
        if (typeof value === "object" && value !== null) return writeObject(value);
        writeType(value === null ? "null" : typeof value, value);
    };

    write(root);
    return [output, context];
};

/**
 * Serialize a value to a string that is equal for values with the same content, regardless of
 * key order. Same output as `objectHash` from `ohash` for the types that can end up in an
 * `ObjectSet`, at a fraction of the size. `test/serialize.test.ts` compares the two.
 */
export const serialize = (value: unknown): string => serializeWithContext(value)[0];
