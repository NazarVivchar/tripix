// Test support: a copy of the design file with a newly inserted shadcn
// component, made with the same core steps the app takes to insert one: publish
// a library revision, materialize its component, create an instance.
import { fileURLToPath } from 'node:url';
import {
  createLibraryRevision,
  ensureLibraryAssetKeys,
  materializeLibraryAsset,
} from '@open-pencil/core/library';
import { SceneGraph } from '@open-pencil/scene-graph';
import { loadFig } from './fig.mjs';

export const DESIGN_FILE = fileURLToPath(
  new URL('../../design/Tripix.fig', import.meta.url),
);

export const only = (items, what) => {
  const [item, ...rest] = [...items];
  if (!item || rest.length > 0) throw new Error(`Expected one ${what}`);
  return item;
};
// A variable deleted in OpenPencil stays in the saved file marked `deleted`.
export const named = (map, name) =>
  only(
    [...map.values()].filter((item) => item.name === name && !item.deleted),
    name,
  );
export const libraryCollection = (graph) =>
  only(
    [...graph.variableCollections.values()].filter((c) => c.key),
    'library collection',
  );
export const localCollection = (graph) =>
  only(
    [...graph.variableCollections.values()].filter(
      (c) => !c.key && c.name === 'shadcn/ui',
    ),
    'local shadcn/ui collection',
  );
export const variableIn = (graph, collection, name) =>
  only(
    collection.variableIds
      .map((id) => graph.variables.get(id))
      .filter((variable) => variable.name === name),
    name,
  );

const RED = { r: 1, g: 0, b: 0, a: 1 };
const BLUE = { r: 0, g: 0, b: 1, a: 1 };
const GREY = { r: 0.5, g: 0.5, b: 0.5, a: 1 };
const solid = { type: 'SOLID', color: GREY, opacity: 1, visible: true };

/** A shadcn/ui library holding one component, "Probe". */
function sourceLibrary(collectionName) {
  const graph = new SceneGraph();
  const collection = graph.createCollection(collectionName);
  const light = collection.modes[0].modeId;
  graph.renameMode(collection.id, light, 'Light');
  const dark = graph.createMode(collection.id, 'Dark');

  const variable = (name, type, inLight, inDark = inLight) => {
    const created = graph.createVariable(name, type, collection.id);
    created.valuesByMode = { [light]: inLight, [dark]: inDark };
    return created;
  };
  // "background" and "radius" are also in the local collection, with other values.
  const background = variable('background', 'COLOR', GREY);
  const radius = variable('radius', 'FLOAT', 99);
  // Not in the local collection: an alias of an alias, and a formula.
  const base = variable('probe-base', 'COLOR', RED, BLUE);
  const accent = variable('probe-accent', 'COLOR', { aliasId: base.id });
  accent.codeSyntax = { WEB: 'var(--probe-accent)' };
  const corner = variable('probe-radius', 'FLOAT', {
    expression: 'FORMULA',
    type: 'FLOAT',
    value: { operator: 'multiply', operands: [{ aliasId: radius.id }, 2] },
  });
  variable('probe-unused', 'COLOR', GREY);

  const page = graph.getPages()[0];
  const component = graph.createNode('COMPONENT', page.id, {
    name: 'Probe',
    width: 100,
    height: 40,
    cornerRadius: 8,
    fills: [{ ...solid }],
    strokes: [{ ...solid, weight: 1, align: 'INSIDE' }],
  });
  graph.bindVariable(component.id, 'fills/0/color', background.id);
  graph.bindVariable(component.id, 'strokes/0/color', accent.id);
  graph.bindVariable(component.id, 'cornerRadius', corner.id);
  graph.createNode('TEXT', component.id, {
    name: 'Label',
    text: 'Probe',
    width: 60,
    height: 20,
    fills: [{ ...solid }],
    styleRuns: [
      {
        start: 0,
        length: 2,
        style: { boundVariables: { fontSize: radius.id } },
      },
    ],
  });
  return graph;
}

/**
 * The design file with a "Probe" instance in a new frame set to the library's
 * Dark mode, and another in an existing Dark Home frame.
 */
export async function withInsertedComponent({
  collectionName = 'shadcn/ui',
} = {}) {
  const source = sourceLibrary(collectionName);
  ensureLibraryAssetKeys(source);
  const graph = await loadFig(DESIGN_FILE);
  const revision = await createLibraryRevision({
    libraryId: 'test-shadcn',
    name: 'shadcn',
    graph: source,
  });
  const asset = only(
    revision.manifest.assets.filter((a) => a.name === 'Probe'),
    'Probe asset',
  );
  const { componentId } = materializeLibraryAsset(graph, revision, asset.key);

  const home = named(graph.nodes, 'Home');
  const frame = graph.createNode('FRAME', home.id, {
    name: 'Probe frame',
    width: 200,
    height: 100,
  });
  const library = libraryCollection(graph);
  const dark = library.modes.find((m) => m.name === 'Dark').modeId;
  graph.updateNode(frame.id, { variableModes: { [library.id]: dark } });
  const instance = graph.createInstance(componentId, frame.id);
  const darkHome = named(graph.nodes, 'TRIPI-26 / Home / Desktop / Dark');
  graph.createInstance(componentId, darkHome.id);

  // Overridden on the instance: another library color and a library mode.
  const label = only(graph.getChildren(instance.id), 'label of the instance');
  graph.bindVariable(
    label.id,
    'fills/0/color',
    variableIn(graph, library, 'probe-base').id,
  );
  return graph;
}
