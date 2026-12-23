---
"@banjoanton/utils": patch
---

Smaller web bundles: unused code and dependencies are now tree-shaken, and `uniq`, `ObjectSet`, `merge`, `clone`, `defaults` and `attempt` no longer pull in `ohash` or `deepmerge`

Faster `difference`, `intersection`, `sortBy` with a key function, `earliest`, `latest`, `toMilliseconds`, `getCalendarMonths`, `getCalendarDays`, `wildcardMatch`, `attempt` and `createCache`
