// Optimize the source SVGs with svgo and copy them into the `scienceicons` package.
//   src/<style>/*.svg -> optimized/<style>/*.svg -> scienceicons/<style>/*.svg
const fs = require('fs');
const path = require('path');
const { optimize } = require('svgo');

const root = path.resolve(__dirname, '..');

const solid = [
  { name: 'removeAttrs', params: { attrs: 'fill' } },
  {
    name: 'addAttributesToSVGElement',
    params: { attributes: [{ fill: 'currentColor' }, { 'aria-hidden': 'true' }] },
  },
];

const styles = {
  '24/outline': [
    { name: 'removeAttrs', params: { attrs: ['stroke', 'path:stroke-width'] } },
    {
      name: 'addAttributesToSVGElement',
      params: {
        attributes: [
          { 'stroke-width': '1.5' },
          { stroke: 'currentColor' },
          { 'aria-hidden': 'true' },
        ],
      },
    },
  ],
  '20/solid': solid,
  '24/solid': solid,
};

// svgo 1 dropped xml:space; svgo 4 keeps it, and it means nothing on an icon.
const removeXmlSpace = {
  name: 'removeXmlSpace',
  fn: () => ({
    element: {
      enter: (node) => {
        delete node.attributes['xml:space'];
      },
    },
  }),
};

function config(plugins) {
  return {
    multipass: false,
    js2svg: { pretty: true, indent: 2 },
    plugins: [
      { name: 'preset-default', params: { overrides: { convertPathData: { convertToQ: false } } } },
      'removeDimensions',
      'removeTitle',
      'convertStyleToAttrs',
      'sortAttrs',
      removeXmlSpace,
      ...plugins,
    ],
  };
}

for (const [style, plugins] of Object.entries(styles)) {
  const src = path.join(root, 'src', style);
  const outs = [path.join(root, 'optimized', style), path.join(root, 'scienceicons', style)];
  outs.forEach((dir) => fs.mkdirSync(dir, { recursive: true }));
  const files = fs
    .readdirSync(src)
    .filter((f) => f.endsWith('.svg'))
    .sort();
  for (const file of files) {
    const input = fs.readFileSync(path.join(src, file), 'utf8');
    const { data } = optimize(input, { path: file, ...config(plugins) });
    outs.forEach((dir) => fs.writeFileSync(path.join(dir, file), data));
  }
  console.log(`Optimized ${files.length} icons in ${style}`);
}

// The npm package ships the repository README.
fs.copyFileSync(path.join(root, 'README.md'), path.join(root, 'scienceicons', 'README.md'));
