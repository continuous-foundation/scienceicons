const fs = require('fs').promises;
const path = require('path');
const camelcase = require('camelcase').default;
const { transform: svgr } = require('@svgr/core');
const babel = require('@babel/core');
const reactJsx = require('@babel/plugin-transform-react-jsx').default;
const { compile: compileVue } = require('@vue/compiler-dom');
const { dirname } = require('path');

let transform = {
  react: async (svg, componentName, format) => {
    let component = await svgr(
      svg,
      { ref: true, titleProp: true, jsxRuntime: 'classic', plugins: ['@svgr/plugin-jsx'] },
      { componentName },
    );
    let { code } = await babel.transformAsync(component, {
      plugins: [[reactJsx, { runtime: 'classic' }]],
    });

    if (format === 'esm') {
      return code;
    }

    return code
      .replace('import * as React from "react"', 'const React = require("react")')
      .replace(
        /import \{ ([^}]+) \} from "react"/,
        (_m, names) => `const { ${names} } = require("react")`,
      )
      .replace('export default', 'module.exports =');
  },
  vue: (svg, componentName, format) => {
    let { code } = compileVue(svg, {
      mode: 'module',
    });

    if (format === 'esm') {
      return code.replace('export function', 'export default function');
    }

    return code
      .replace(
        /import\s+\{\s*([^}]+)\s*\}\s+from\s+(['"])(.*?)\2/,
        (_match, imports, _quote, mod) => {
          let newImports = imports
            .split(',')
            .map((i) => i.trim().replace(/\s+as\s+/, ': '))
            .join(', ');

          return `const { ${newImports} } = require("${mod}")`;
        },
      )
      .replace('export function render', 'module.exports = function render');
  },
};

async function getIcons(style) {
  let files = (await fs.readdir(`./optimized/${style}`)).filter((f) => f.endsWith('.svg')).sort();
  return Promise.all(
    files.map(async (file) => ({
      file,
      svg: await fs.readFile(`./optimized/${style}/${file}`, 'utf8'),
      componentName: `${camelcase(file.replace(/\.svg$/, ''), {
        pascalCase: true,
      })}Icon`,
    })),
  );
}

function exportAll(icons, format, includeExtension = true) {
  const iconExports = icons
    .map(({ componentName }) => {
      let extension = includeExtension ? '.js' : '';
      if (format === 'esm') {
        return `export { default as ${componentName} } from './${componentName}${extension}'`;
      }
      return `module.exports.${componentName} = require("./${componentName}${extension}")`;
    })
    .join('\n');

  const names = icons.map(({ file, componentName }) => ({
    name: path.basename(file, '.svg'),
    componentName,
  }));
  let namesExport;
  if (format === 'esm') {
    namesExport = `export const names = ${JSON.stringify(names)}`;
  } else {
    namesExport = `module.exports.names = ${JSON.stringify(names)}`;
  }

  return iconExports + `\n` + namesExport;
}

async function ensureWrite(file, text) {
  await fs.mkdir(dirname(file), { recursive: true });
  await fs.writeFile(file, text, 'utf8');
}

async function ensureWriteJson(file, json) {
  await ensureWrite(file, JSON.stringify(json, null, 2));
}

async function buildIcons(package, style, format) {
  let outDir = `./${package}/${style}`;
  if (format === 'esm') {
    outDir += '/esm';
  }

  let icons = await getIcons(style);

  await Promise.all(
    icons.flatMap(async ({ componentName, svg }) => {
      let content = await transform[package](svg, componentName, format);
      let types =
        package === 'react'
          ? `import * as React from 'react';\ndeclare function ${componentName}(props: React.ComponentProps<'svg'> & { title?: string, titleId?: string }): JSX.Element;\nexport default ${componentName};\n`
          : `import type { FunctionalComponent, HTMLAttributes, VNodeProps } from 'vue';\ndeclare const ${componentName}: FunctionalComponent<HTMLAttributes & VNodeProps>;\nexport default ${componentName};\n`;

      return [
        ensureWrite(`${outDir}/${componentName}.js`, content),
        ...(types ? [ensureWrite(`${outDir}/${componentName}.d.ts`, types)] : []),
      ];
    }),
  );

  await ensureWrite(`${outDir}/index.js`, exportAll(icons, format));

  await ensureWrite(`${outDir}/index.d.ts`, exportAll(icons, 'esm', false));
}

// The MyST role accepts exactly the icons in 24/solid.
async function writeMystNames() {
  const icons = await getIcons('24/solid');
  const rows = icons.map(
    ({ file, componentName }) =>
      `  ${JSON.stringify({ name: path.basename(file, '.svg'), componentName })
        .replace(/([{,:])/g, '$1 ')
        .replace(/}$/, ' }')}`,
  );
  await ensureWrite('./myst/src/names.json', `[\n${rows.join(',\n')}\n]\n`);
}

async function main(package) {
  const cjsPackageJson = { module: './esm/index.js', sideEffects: false };
  const esmPackageJson = { type: 'module', sideEffects: false };

  console.log(`Building ${package} package...`);

  await Promise.all(
    ['20/solid', '24/outline', '24/solid'].map((style) =>
      fs.rm(`./${package}/${style}`, { recursive: true, force: true }),
    ),
  );

  await Promise.all([
    buildIcons(package, '20/solid', 'cjs'),
    buildIcons(package, '20/solid', 'esm'),
    buildIcons(package, '24/outline', 'cjs'),
    buildIcons(package, '24/outline', 'esm'),
    buildIcons(package, '24/solid', 'cjs'),
    buildIcons(package, '24/solid', 'esm'),
    ensureWriteJson(`./${package}/20/solid/esm/package.json`, esmPackageJson),
    ensureWriteJson(`./${package}/20/solid/package.json`, cjsPackageJson),
    ensureWriteJson(`./${package}/24/outline/esm/package.json`, esmPackageJson),
    ensureWriteJson(`./${package}/24/outline/package.json`, cjsPackageJson),
    ensureWriteJson(`./${package}/24/solid/esm/package.json`, esmPackageJson),
    ensureWriteJson(`./${package}/24/solid/package.json`, cjsPackageJson),
  ]);

  if (package === 'react') await writeMystNames();

  return console.log(`Finished building ${package} package.`);
}

let [package] = process.argv.slice(2);

if (!package) {
  throw new Error('Please specify a package');
}

main(package);
