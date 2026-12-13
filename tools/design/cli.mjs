// Usage: node tools/design/cli.mjs <check|fix> [file]
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFig, saveFig } from './fig.mjs';
import {
  assertLocal,
  findProblems,
  localizeVariables,
} from './local-variables.mjs';

const DEFAULT_FILE = fileURLToPath(
  new URL('../../design/Tripix.fig', import.meta.url),
);

async function check(file, name) {
  const problems = findProblems(await loadFig(file));
  if (problems.length === 0) {
    console.log(`${name}: every binding and collection is local.`);
    return;
  }
  console.error(`${name}: not everything is local:`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exitCode = 1;
}

async function fix(file, name) {
  const graph = await loadFig(file);
  const report = localizeVariables(graph);
  if (!report) {
    console.log(`${name}: nothing to fix, the file was not modified.`);
    return;
  }
  await saveFig(graph, file, assertLocal);
  console.log(`${name}: fixed.`);
  console.log(`Added variables: ${report.added.join(', ') || 'none'}`);
  console.log(`Removed library collections: ${report.removed.join(', ')}`);
}

const [command, path, ...rest] = process.argv.slice(2);
const run = { check, fix }[command];

if (!run || rest.length > 0) {
  console.error('Usage: node tools/design/cli.mjs <check|fix> [file]');
  process.exitCode = 2;
} else {
  // npm runs scripts from the package root; a given path is relative to where
  // the user ran npm.
  const base = process.env.INIT_CWD ?? process.cwd();
  const file = path ? resolve(base, path) : DEFAULT_FILE;
  const inside = relative(base, file);
  const name = inside.startsWith('..') ? file : inside;
  try {
    await run(file, name);
  } catch (error) {
    console.error(`${name}: ${error.message}`);
    process.exitCode = 1;
  }
}
