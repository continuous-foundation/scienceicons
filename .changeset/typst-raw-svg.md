---
'@scienceicons/typst': patch
---

SVG strings use an explicit `svg` language tag on the raw block. This removes the "no whitespace before raw text" warnings in Typst 0.15 and keeps the package working when Typst starts reading that text as a language tag. Also adds the Semble icon.
