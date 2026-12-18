# Changelog

## 0.2.0

`scienceicons`, `@scienceicons/react`, `@scienceicons/vue` and the Typst package now share one version.

- Add the Open Source Hardware (`oshw`) icon.
- Typst: SVG strings use an explicit `svg` language tag on the raw block, removing the "no whitespace before raw text" warnings in Typst 0.15 and keeping the package working when Typst starts reading that text as a language tag.
- Typst: adds the Semble icon.
- React: components are now arrow functions wrapped in `forwardRef` and use object spread (ES2018) for props, instead of `Object.assign`.
- Built with svgo 4, svgr 8 and Babel 8. Path data is shorter, and every icon renders the same as in 0.0.14.

## [0.0.14] - 2026-04-28

Add Semble icon

## [0.0.13] - 2025-04-25

Add x and Bluesky icons.

## [0.0.12] - 2025-02-06

Add Binder icon.

## [0.0.11] - 2024-06-28

Extended `names` to export plain and component names

## [0.0.10] - 2024-06-28

Added `names` exports

## [0.0.9] - 2024-06-28

## [0.0.8] - 2024-06-27

Fix spacing of Discourse icon.

## [0.0.7] - 2024-06-25

Add Discourse icon.

## [0.0.2] - 2023-03-22

Update typo in MastodonIcon. 🐘

## [0.0.1] - 2023-01-06

Initial release!
