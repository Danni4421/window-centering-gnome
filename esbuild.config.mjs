import * as esbuild from 'esbuild';

const isWatch = process.argv.includes('--watch');

/** @type {esbuild.BuildOptions} */
const commonOptions = {
  bundle: true,
  format: 'esm',
  target: 'es2022',
  platform: 'neutral',
  external: [
    'gi://*',
    'resource://*',
  ],
  alias: {
    '@managers': './src/managers',
    '@types': './src/types',
    '@utils': './src/utils',
  },
  logLevel: 'info',
};

const builds = [
  {
    ...commonOptions,
    entryPoints: ['src/extension.ts'],
    outfile: 'extension.js',
  },
  {
    ...commonOptions,
    entryPoints: ['src/prefs.ts'],
    outfile: 'prefs.js',
  },
];

async function build() {
  try {
    if (isWatch) {
      const contexts = await Promise.all(
        builds.map(config => esbuild.context(config))
      );
      
      await Promise.all(contexts.map(ctx => ctx.watch()));
      console.log('Watching for changes...');
    } else {
      await Promise.all(builds.map(config => esbuild.build(config)));
      console.log('Build complete!');
    }
  } catch (error) {
    console.error('Build failed:', error);
    process.exit(1);
  }
}

build();
