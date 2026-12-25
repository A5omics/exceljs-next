# Changelog

This lists exceljs-next releases. For the history up to exceljs 4.4.0, see the [README](README.md#release-history).

## 4.5.2 - 2026-12-25

Security release.

- CSV reading: a CSV file with a very long unfinished row could keep the process busy for a long time. Affects 4.5.0 and 4.5.1, and is the same flaw as CVE-2026-154347 in `fast-csv`. Parsing time now grows in proportion to the size of the input.
- Shared formulas: a crafted formula could make each read of `cell.formula` slow (CVE-2026-128345, partly fixed before). Translating a formula now takes time in proportion to its length, and the results are the same.
- Merged cells: a file with a merge below row 1,048,576, the last row in Excel, is now rejected like other oversized row numbers (CVE-2026-128343, partly fixed before).
- README: a table of the exceljs CVEs published in 2026 with the status of each, in place of the earlier statement that known security issues were fixed.
- Added this changelog and a security policy.
- `package.json`: the `author` field now names the maintainer of this fork. Guyon Roche is credited as the original author under `contributors`.

## 4.5.1 - 2026-12-22

No library code changes.

- README: how to clear the `unzipper` security alert (GHSA-2756-j7rr-9464) that exceljs installs get.
- Added a regression test for the streaming reader failing with `Cannot read properties of undefined (reading 'sheets')`.
- Repository links point to `A5omics/exceljs-next`.

## 4.5.0 - 2026-11-11

First release, based on exceljs 4.4.0.

- `jszip`, `archiver` and `unzipper` replaced by `fflate`, Node's `zlib` and a small ZIP reader with output limits.
- `fast-csv` replaced by a built-in port.
- `tmp`, `uuid` and `readable-stream` removed from the runtime dependencies.
- Security fixes and regression tests from [exceljs-hardened](https://github.com/mateocallec/exceljs-hardened). CSV formula escaping is opt-in (`escapeFormulas`), and relative image paths still work (`safeJoin` for user input).
- Unreleased exceljs master commits since 4.4.0, including pivot tables.
- Requires Node.js 18 or later.

The `gitHead` recorded on npm for 4.5.0 points to a commit that is not in the repository. The source for 4.5.0 is commit `9c7e11c`.
