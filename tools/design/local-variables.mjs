// Keeps a design file on its own variables. Inserting a shadcn component that
// is new to the file adds a library collection (one with a `key`), also named
// `shadcn/ui`, and binds the component to it.
import { remapLibraryResources } from '@open-pencil/core/library';
import { layerVariableIds } from '@open-pencil/scene-graph/transfer';
import {
  mapVariableValueReferences,
  refreshBoundPaints,
  variableValueReferences,
} from '@open-pencil/scene-graph/variables';

export const COLLECTION = 'shadcn/ui';
const MODES = ['Light', 'Dark'];

const collectionsOf = (graph) => [...graph.variableCollections.values()];
const nodesOf = (graph) => [...graph.nodes.values()];

/** The ids of the library collections and of their modes. */
function libraryIds(graph) {
  const ids = new Set();
  for (const collection of collectionsOf(graph).filter((c) => c.key)) {
    ids.add(collection.id);
    for (const mode of collection.modes) ids.add(mode.modeId);
  }
  return ids;
}

const overrideMaps = ({ self, descendants }) => [self, ...descendants.values()];

/** Whether an instance override names a library collection or one of its modes. */
function overridesName(node, ids) {
  return overrideMaps(node.instanceOverrides).some((fields) =>
    [...fields].some(
      ([field, value]) =>
        ids.has(value) || field.split('/').some((part) => ids.has(part)),
    ),
  );
}

/** Everything in the file that is not local, one message each. Read only. */
export function findProblems(graph) {
  const problems = [];
  const describe = (id) => {
    const variable = graph.variables.get(id);
    const collection = graph.variableCollections.get(variable?.collectionId);
    if (!collection) return `missing variable ${id}`;
    if (collection.key) return `library variable "${variable.name}" (${id})`;
    return null;
  };

  for (const collection of collectionsOf(graph)) {
    if (collection.key) {
      problems.push(
        `Library collection "${collection.name}" (${collection.id}) is in the file`,
      );
      continue;
    }
    for (const id of collection.variableIds) {
      const variable = graph.variables.get(id);
      for (const value of Object.values(variable?.valuesByMode ?? {})) {
        for (const reference of variableValueReferences(value)) {
          const found = describe(reference);
          if (found) {
            problems.push(`Variable "${variable.name}" refers to ${found}`);
          }
        }
      }
    }
  }

  const bindings = new Map();
  const library = libraryIds(graph);
  for (const node of nodesOf(graph)) {
    for (const id of layerVariableIds(node)) {
      const found = describe(id);
      if (!found) continue;
      const entry = bindings.get(found) ?? { count: 0, layer: node.name };
      entry.count++;
      bindings.set(found, entry);
    }
    for (const id of Object.keys(node.variableModes)) {
      const collection = graph.variableCollections.get(id);
      if (!collection || collection.key) {
        problems.push(
          `Layer "${node.name}" sets a mode of ${collection ? 'library' : 'missing'} collection ${id}`,
        );
      }
    }
    if (overridesName(node, library)) {
      problems.push(`Layer "${node.name}" overrides a library mode`);
    }
  }
  for (const [found, { count, layer }] of bindings) {
    problems.push(`${count} binding(s) to ${found}, such as on "${layer}"`);
  }
  return problems;
}

function findLocalCollection(graph) {
  const found = collectionsOf(graph).filter(
    (c) => !c.key && !c.deleted && c.name === COLLECTION,
  );
  if (found.length !== 1) {
    throw new Error(
      found.length === 0
        ? `No local "${COLLECTION}" collection in the file`
        : `${found.length} local "${COLLECTION}" collections in the file, expected one`,
    );
  }
  return found[0];
}

/**
 * Decides what every library id becomes, without changing the graph. Throws on
 * the first thing that cannot be mapped.
 */
function plan(graph, local) {
  const libraries = collectionsOf(graph).filter((c) => c.key);
  const modes = new Map();
  for (const library of libraries.filter((c) => c.name === COLLECTION)) {
    for (const { modeId, name } of library.modes) {
      const mode = local.modes.find((m) => m.name === name);
      if (!mode) {
        throw new Error(
          `The local "${COLLECTION}" collection has no "${name}" mode`,
        );
      }
      modes.set(modeId, mode.modeId);
    }
  }

  const localByName = Map.groupBy(
    local.variableIds.map((id) => graph.variables.get(id)),
    (variable) => variable.name,
  );
  const variables = new Map(); // library variable id -> local variable id
  const additions = new Map(); // name -> { source, ids }

  const pending = nodesOf(graph).flatMap(layerVariableIds);
  for (const collection of collectionsOf(graph).filter((c) => !c.key)) {
    for (const id of collection.variableIds) {
      const values = Object.values(graph.variables.get(id).valuesByMode);
      pending.push(...values.flatMap(variableValueReferences));
    }
  }

  const seen = new Set();
  while (pending.length > 0) {
    const id = pending.pop();
    if (seen.has(id)) continue;
    seen.add(id);

    const variable = graph.variables.get(id);
    const collection = graph.variableCollections.get(variable?.collectionId);
    if (!collection) {
      throw new Error(`Cannot map a reference to missing variable ${id}`);
    }
    if (!collection.key) continue;
    if (collection.name !== COLLECTION) {
      throw new Error(
        `Cannot map "${variable.name}": it is in library collection "${collection.name}", not "${COLLECTION}"`,
      );
    }

    const matches = localByName.get(variable.name) ?? [];
    const addition = additions.get(variable.name);
    const target = matches[0] ?? addition?.source;
    if (matches.length > 1) {
      throw new Error(
        `Cannot map "${variable.name}": the local "${COLLECTION}" collection has ${matches.length} variables with that name`,
      );
    }
    if (target && target.type !== variable.type) {
      throw new Error(
        `Cannot map "${variable.name}": it is ${variable.type} in the library and ${target.type} locally`,
      );
    }
    if (matches[0]) {
      variables.set(id, matches[0].id);
    } else if (addition) {
      addition.ids.push(id);
    } else {
      // Only an added variable brings what it refers to: a local one keeps its values.
      additions.set(variable.name, { source: variable, ids: [id] });
      const values = Object.values(variable.valuesByMode);
      pending.push(...values.flatMap(variableValueReferences));
    }
  }

  for (const { source } of additions.values()) {
    const library = graph.variableCollections.get(source.collectionId);
    for (const name of new Set([...MODES, ...local.modes.map((m) => m.name)])) {
      const mode = library.modes.find((m) => m.name === name);
      if (
        !local.modes.some((m) => m.name === name) ||
        source.valuesByMode[mode?.modeId] === undefined
      ) {
        throw new Error(
          `Cannot add "${source.name}": no "${name}" value in both the library and the local collection`,
        );
      }
    }
  }

  return { libraries, modes, variables, additions };
}

/** Adds the missing variables to the local collection, with the library's values. */
function addVariables(
  graph,
  local,
  { libraries, modes, variables, additions },
) {
  const created = [...additions.values()].map((addition) => {
    const { name, type } = addition.source;
    const variable = graph.createVariable(name, type, local.id);
    for (const id of addition.ids) variables.set(id, variable.id);
    return [addition.source, variable];
  });

  const variableId = (id) => variables.get(id) ?? id;
  const modeId = (id) => modes.get(id) ?? id;

  for (const [source, variable] of created) {
    const library = graph.variableCollections.get(source.collectionId);
    for (const field of [
      'description',
      'hiddenFromPublishing',
      'scopes',
      'codeSyntax',
      'unit',
    ]) {
      if (source[field] !== undefined) {
        variable[field] = structuredClone(source[field]);
      }
    }
    for (const mode of local.modes) {
      const from = library.modes.find((m) => m.name === mode.name);
      variable.valuesByMode[mode.modeId] = mapVariableValueReferences(
        structuredClone(source.valuesByMode[from.modeId]),
        variableId,
        modeId,
      );
    }
  }

  // Local variables that already referred to a library variable.
  const libraryCollectionIds = new Set(libraries.map((c) => c.id));
  for (const variable of graph.variables.values()) {
    if (libraryCollectionIds.has(variable.collectionId)) continue;
    for (const [mode, value] of Object.entries(variable.valuesByMode)) {
      if (variableValueReferences(value).some((id) => variables.has(id))) {
        variable.valuesByMode[mode] = mapVariableValueReferences(
          value,
          variableId,
          modeId,
        );
      }
    }
  }
}

/**
 * Sets local modes where a layer set library modes. A layer that already sets a
 * local mode keeps it. Returns the ids of the layers that changed.
 */
function moveModes(graph, local, { libraries, modes }) {
  const changed = [];
  for (const node of nodesOf(graph)) {
    const next = { ...node.variableModes };
    let found = false;
    for (const library of libraries) {
      const modeId = next[library.id];
      if (modeId === undefined) continue;
      found = true;
      delete next[library.id];
      if (library.name === COLLECTION) next[local.id] ??= modes.get(modeId);
    }
    if (found) {
      graph.updateNode(node.id, { variableModes: next });
      changed.push(node.id);
    }
  }
  return changed;
}

function rebind(graph, local, { libraries, modes, variables }) {
  const ids = nodesOf(graph).map((node) => node.id);
  const rebound = nodesOf(graph)
    .filter((node) => layerVariableIds(node).some((id) => variables.has(id)))
    .map((node) => node.id);

  remapLibraryResources(graph, ids, {
    variable: (id) => variables.get(id) ?? id,
    // Only instance overrides still name library collections here; a mode of a
    // collection with no local counterpart is dropped.
    collection: (id) => {
      const library = libraries.find((c) => c.id === id);
      if (!library) return id;
      return library.name === COLLECTION ? local.id : undefined;
    },
    mode: (id) => modes.get(id) ?? id,
    style: (id) => id,
  });

  // The remap renames override fields, not the mode ids they hold.
  for (const node of nodesOf(graph)) {
    let found = false;
    for (const fields of overrideMaps(node.instanceOverrides)) {
      for (const [field, value] of fields) {
        if (!modes.has(value)) continue;
        fields.set(field, modes.get(value));
        found = true;
      }
    }
    if (found) {
      graph.updateNode(node.id, { instanceOverrides: node.instanceOverrides });
    }
  }
  return rebound;
}

/** Gives the bound paints in these subtrees the colors their local variables give. */
function refreshPaints(graph, roots) {
  const pending = [...roots];
  const done = new Set();
  while (pending.length > 0) {
    const id = pending.pop();
    const node = graph.nodes.get(id);
    if (!node || done.has(id)) continue;
    done.add(id);
    refreshBoundPaints(graph, node);
    pending.push(...node.childIds);
  }
}

/**
 * Moves every library binding in `graph` to the local collection and removes
 * the library collections. Returns null, leaving the graph as it was, when there
 * is nothing to fix. Throws, also leaving it as it was, when something cannot be
 * mapped.
 */
export function localizeVariables(graph) {
  const local = findLocalCollection(graph);
  if (findProblems(graph).length === 0) return null;

  const changes = plan(graph, local);
  addVariables(graph, local, changes);
  // Modes first, so each color resolves in its frame's mode when rebound.
  const moded = moveModes(graph, local, changes);
  const rebound = rebind(graph, local, changes);
  refreshPaints(graph, [...moded, ...rebound]);
  for (const library of changes.libraries) graph.removeCollection(library.id);

  return {
    added: [...changes.additions.keys()].sort(),
    removed: changes.libraries.map((library) => library.name),
  };
}

/** Throws with every problem left in `graph`. */
export function assertLocal(graph) {
  const problems = findProblems(graph);
  if (problems.length > 0) {
    throw new Error(`Not everything is local:\n  ${problems.join('\n  ')}`);
  }
}
