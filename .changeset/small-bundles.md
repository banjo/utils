---
"@banjoanton/utils": patch
---

Smaller web bundles: unused code and dependencies are now tree-shaken, and `uniq` and `ObjectSet` no longer pull in SHA-256

Faster `difference`, `intersection`, `sortBy` with a key function, `earliest`, `latest`, `toMilliseconds`, `getCalendarMonths`, `getCalendarDays`, `wildcardMatch`, `attempt` and `createCache`
