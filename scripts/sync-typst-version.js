// Copy the changesets-managed version in typst/package.json into typst/typst.toml
// and the import line in typst/README.md, so the Typst package stays in step.
const fs = require('fs');
const path = require('path');

const dir = path.resolve(__dirname, '../typst');
const { version } = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));

const toml = path.join(dir, 'typst.toml');
fs.writeFileSync(
  toml,
  fs.readFileSync(toml, 'utf8').replace(/^version = ".*"$/m, `version = "${version}"`),
);

const readme = path.join(dir, 'README.md');
fs.writeFileSync(
  readme,
  fs
    .readFileSync(readme, 'utf8')
    .replace(/@preview\/scienceicons:\d+\.\d+\.\d+/g, `@preview/scienceicons:${version}`),
);

console.log(`typst.toml -> ${version}`);
