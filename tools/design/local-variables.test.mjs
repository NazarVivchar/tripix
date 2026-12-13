import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  copyFile,
  mkdtemp,
  readdir,
  readFile,
  rm,
  stat,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadFig, saveFig } from './fig.mjs';
import {
  DESIGN_FILE,
  libraryCollection,
  localCollection,
  named,
  variableIn,
  withInsertedComponent,
} from './fixture.mjs';
import { findProblems, localizeVariables } from './local-variables.mjs';

const CLI = fileURLToPath(new URL('./cli.mjs', import.meta.url));
const cli = (...args) =>
  spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });

// Only copies in a temporary folder are written to, never the repo file.
let folder;
let inserted;

before(async () => {
  folder = await mkdtemp(join(tmpdir(), 'tripix-design-'));
  inserted = join(folder, 'inserted.fig');
  await saveFig(await withInsertedComponent(), inserted);
});
after(() => rm(folder, { recursive: true, force: true }));

const copyOf = async (source, name) => {
  const file = join(folder, name);
  await copyFile(source, file);
  return file;
};
const snapshot = async (file) => ({
  bytes: await readFile(file),
  modified: (await stat(file)).mtimeMs,
});

const look = (node) => ({
  name: node.name,
  fills: node.fills,
  strokes: node.strokes,
  effects: node.effects,
  width: node.width,
  text: node.text,
  boundVariables: node.boundVariables,
  variableModes: node.variableModes,
});

/**
 * How the layers of the Home frames look. Instance children get new ids on each
 * load, so layers are walked by position; the inserted instance comes last.
 */
function homeLayers(graph, original = graph) {
  const layers = [];
  const walk = (node, was) => {
    layers.push(look(node));
    const children = graph.getChildren(node.id);
    original
      .getChildren(was.id)
      .forEach((child, index) => walk(children[index], child));
  };
  for (const frame of original.nodes.values()) {
    if (frame.name.startsWith('TRIPI-26 / Home')) {
      walk(graph.getNode(frame.id), frame);
    }
  }
  return layers;
}

const shadowBindings = (graph, layers) => {
  const shadow = named(graph.variables, 'shadow').id;
  return layers.flatMap((layer) =>
    Object.entries(layer.boundVariables)
      .filter(([, id]) => id === shadow)
      .map(([field]) => `${layer.name} ${field}`),
  );
};

describe('a newly inserted shadcn component', () => {
  let file;
  let result;
  let graph;

  before(async () => {
    file = await copyOf(inserted, 'fixed.fig');
    result = cli('fix', file);
    graph = await loadFig(file);
  });

  it('AC1: the command succeeds and names the added variables', () => {
    assert.equal(result.status, 0, result.stderr);
    assert.match(
      result.stdout,
      /Added variables: probe-accent, probe-base, probe-radius\n/,
    );
  });

  it('AC1: leaves every binding local and no library collection', () => {
    assert.deepEqual(findProblems(graph), []);
    assert.ok([...graph.variableCollections.values()].every((c) => !c.key));
  });

  it('AC1: adds what the component needs with Light and Dark values', async () => {
    const original = localCollection(await loadFig(DESIGN_FILE));
    const local = localCollection(graph);
    assert.equal(local.variableIds.length, original.variableIds.length + 3);

    const [light, dark] = ['Light', 'Dark'].map(
      (name) => local.modes.find((m) => m.name === name).modeId,
    );
    const base = variableIn(graph, local, 'probe-base');
    assert.equal(base.valuesByMode[light].r, 1);
    assert.equal(base.valuesByMode[dark].b, 1);

    const accent = variableIn(graph, local, 'probe-accent');
    assert.deepEqual(accent.valuesByMode[dark], { aliasId: base.id });
    assert.deepEqual(accent.codeSyntax, { WEB: 'var(--probe-accent)' });

    const radius = variableIn(graph, local, 'radius');
    const corner = variableIn(graph, local, 'probe-radius');
    assert.deepEqual(corner.valuesByMode[light].value.operands, [
      { aliasId: radius.id },
      2,
    ]);
  });

  it('AC1: keeps the values of existing local variables', async () => {
    const original = await loadFig(DESIGN_FILE);
    for (const id of localCollection(original).variableIds) {
      assert.deepEqual(
        graph.variables.get(id).valuesByMode,
        original.variables.get(id).valuesByMode,
      );
    }
  });

  it('AC1: rebinds text runs, instance overrides and frame modes', () => {
    const local = localCollection(graph);
    const dark = local.modes.find((m) => m.name === 'Dark').modeId;
    const frame = named(graph.nodes, 'Probe frame');
    assert.deepEqual(frame.variableModes, { [local.id]: dark });

    const [instance] = graph.getChildren(frame.id);
    const [label] = graph.getChildren(instance.id);
    assert.equal(
      label.boundVariables['fills/0/color'],
      variableIn(graph, local, 'probe-base').id,
    );
    assert.equal(
      label.styleRuns[0].style.boundVariables.fontSize,
      variableIn(graph, local, 'radius').id,
    );
    // Bound paints show the local colors of the frame's Dark mode.
    assert.equal(label.fills[0].color.b, 1);
    assert.equal(instance.strokes[0].color.b, 1);
  });

  it('AC1: keeps the local mode of a layer that also sets a library one', async () => {
    const graph = await withInsertedComponent();
    const local = localCollection(graph);
    const library = libraryCollection(graph);
    const light = local.modes.find((m) => m.name === 'Light').modeId;
    const frame = named(graph.nodes, 'Probe frame');
    graph.updateNode(frame.id, {
      variableModes: { ...frame.variableModes, [local.id]: light },
    });
    assert.ok(frame.variableModes[library.id]);
    localizeVariables(graph);
    assert.deepEqual(frame.variableModes, { [local.id]: light });
  });

  it('AC3: leaves the layers of the Home frames as they were', async () => {
    const original = await loadFig(DESIGN_FILE);
    const layers = homeLayers(original);
    assert.ok(layers.length > 6);
    assert.deepEqual(homeLayers(graph, original), layers);
  });

  it('AC3: keeps the shadows bound to "shadow"', async () => {
    const original = await loadFig(DESIGN_FILE);
    const expected = shadowBindings(original, homeLayers(original));
    assert.ok(expected.length > 0);
    assert.deepEqual(
      shadowBindings(graph, homeLayers(graph, original)),
      expected,
    );
  });

  it('AC2: a second run does not modify the fixed file', async () => {
    const before = await snapshot(file);
    const again = cli('fix', file);
    assert.equal(again.status, 0, again.stderr);
    assert.deepEqual(await snapshot(file), before);
  });
});

describe('a file with nothing to fix', () => {
  it('AC2: is not written', async () => {
    const file = await copyOf(DESIGN_FILE, 'clean.fig');
    const before = await snapshot(file);
    const result = cli('fix', file);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /nothing to fix/);
    assert.deepEqual(await snapshot(file), before);
  });

  it('AC5: passes the check', async () => {
    const file = await copyOf(DESIGN_FILE, 'checked-clean.fig');
    const before = await snapshot(file);
    const result = cli('check', file);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(await snapshot(file), before);
  });
});

describe('the check', () => {
  it('AC5: fails on library bindings without changing the file', async () => {
    const file = await copyOf(inserted, 'checked.fig');
    const before = await snapshot(file);
    const result = cli('check', file);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Library collection "shadcn\/ui"/);
    assert.match(result.stderr, /library variable "probe-accent"/);
    assert.deepEqual(await snapshot(file), before);
  });

  it('AC5: fails on a library collection that nothing is bound to', async () => {
    const graph = await loadFig(DESIGN_FILE);
    graph.createCollection('Unused').key = 'library-key';
    assert.deepEqual(findProblems(graph).length, 1);
  });

  it('AC5: matches whole ids in instance overrides', async () => {
    const graph = await loadFig(DESIGN_FILE);
    graph.addCollection({
      id: '1:4',
      name: 'Unused',
      key: 'library-key',
      modes: [{ modeId: '1:5', name: 'Mode 1' }],
      defaultModeId: '1:5',
      variableIds: [],
    });
    const overridden = () =>
      findProblems(graph).filter((p) => p.endsWith('overrides a library mode'));
    const { self } = named(graph.nodes, 'Navbar').instanceOverrides;

    self.set('variableModes/11:45', '11:55');
    assert.deepEqual(overridden(), []);
    self.set('variableModes/1:4', '11:55');
    assert.equal(overridden().length, 1);
  });

  it('AC5: fails on a local variable that refers to a library one', async () => {
    const graph = await withInsertedComponent();
    const local = localCollection(graph);
    const target = variableIn(graph, libraryCollection(graph), 'probe-base');
    const primary = variableIn(graph, local, 'primary');
    primary.valuesByMode[local.modes[0].modeId] = { aliasId: target.id };
    assert.ok(
      findProblems(graph).some((p) => p.startsWith('Variable "primary"')),
    );
  });
});

describe('something that cannot be mapped', () => {
  /** Runs the command on a broken copy and expects it to stay as it was. */
  const assertRefused = async (name, graph, message) => {
    const file = join(folder, name);
    await saveFig(graph, file);
    const before = await snapshot(file);
    const files = await readdir(folder);
    const result = cli('fix', file);
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, message);
    assert.deepEqual(await snapshot(file), before);
    assert.deepEqual(await readdir(folder), files);
  };

  it('AC4: no local shadcn/ui collection', async () => {
    const graph = await withInsertedComponent();
    localCollection(graph).name = 'shadcn/ui copy';
    await assertRefused('no-local.fig', graph, /No local "shadcn\/ui"/);
  });

  it('AC4: a binding to another library collection', async () => {
    await assertRefused(
      'other-library.fig',
      await withInsertedComponent({ collectionName: 'Other' }),
      /library collection "Other"/,
    );
  });

  it('AC4: a local variable of the same name with another type', async () => {
    const graph = await withInsertedComponent();
    variableIn(graph, localCollection(graph), 'background').type = 'STRING';
    await assertRefused('type.fig', graph, /"background".*STRING locally/);
  });

  it('AC4: a local collection without the mode', async () => {
    const graph = await withInsertedComponent();
    const local = localCollection(graph);
    graph.renameMode(local.id, local.modes[1].modeId, 'Night');
    await assertRefused('mode.fig', graph, /no "Dark" mode/);
  });

  // The writer drops such a binding, so this case exists only in memory.
  it('AC4: a binding to a variable that does not exist', async () => {
    const graph = await withInsertedComponent();
    const frame = named(graph.nodes, 'Probe frame');
    graph.updateNode(frame.id, {
      boundVariables: { 'fills/0/color': '999:999' },
    });
    assert.throws(() => localizeVariables(graph), /missing variable 999:999/);
  });

  it('AC4: the graph is left as it was', async () => {
    const graph = await withInsertedComponent({ collectionName: 'Other' });
    const problems = findProblems(graph);
    assert.throws(() => localizeVariables(graph), /library collection "Other"/);
    assert.deepEqual(findProblems(graph), problems);
  });

  it('AC4: a result that fails verification is not written', async () => {
    const file = await copyOf(DESIGN_FILE, 'unverified.fig');
    const before = await snapshot(file);
    const files = await readdir(folder);
    const reject = () => {
      throw new Error('rejected');
    };
    await assert.rejects(
      saveFig(await loadFig(file), file, reject),
      /rejected/,
    );
    assert.deepEqual(await snapshot(file), before);
    assert.deepEqual(await readdir(folder), files);
  });
});
