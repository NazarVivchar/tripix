// Reading and writing .fig files with the OpenPencil core API. Do not change
// bindings through the CLI's `script` command: it re-measures text.
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { BUILTIN_IO_FORMATS, IORegistry } from '@open-pencil/core/io';
import { populateAllFigPages } from '@open-pencil/core/io/formats/fig';

const io = new IORegistry(BUILTIN_IO_FORMATS);

export async function loadFig(file) {
  const data = new Uint8Array(await readFile(file));
  const { graph } = await io.readDocument({ name: basename(file), data });
  populateAllFigPages(graph);
  return graph;
}

/**
 * Writes `graph` to a temporary file next to `file` and renames it over `file`
 * once `verify` has accepted what was written. `file` stays as it was if
 * anything fails.
 */
export async function saveFig(graph, file, verify = () => undefined) {
  const temporary = join(dirname(file), `.${process.pid}-${basename(file)}`);
  try {
    const { data } = await io.writeDocument('fig', graph, {});
    await writeFile(temporary, data);
    verify(await loadFig(temporary));
    await rename(temporary, file);
  } finally {
    await rm(temporary, { force: true });
  }
}
