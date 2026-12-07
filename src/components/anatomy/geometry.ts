import { asset } from '../../data/assets';

export type Level = 'overview' | 'full';
type XYZ = [number, number, number];

export interface Neuron {
  id: string;
  family: string;
  type: string;
}

interface Bundle {
  file: string;
  bytes: number;
  sha256: string;
  vertices: number;
  edges: number;
  records: Array<[offset: number, vertices: number, edges: number]>;
}

export interface AnatomyMetadata {
  source: string;
  license: string;
  record: string;
  units: string;
  bounds: { center: XYZ; size: XYZ };
  families: string[];
  neurons: Neuron[];
  levels: Record<Level, Bundle>;
}

export interface Geometry {
  vertices: Float32Array;
  cells: Float32Array;
  families: Float32Array;
  indices: Uint32Array;
  sections: Array<{ index: number; count: number; firstVertex: number; vertices: number }>;
}

export interface ModelPartners {
  name: string;
  neurons: Array<{
    incoming: number;
    outgoing: number;
    strongestInputs: Array<[number, number]>;
    strongestOutputs: Array<[number, number]>;
  }>;
}

export const anatomyAsset = (path: string) => asset('research/flywire-783/' + path);

async function get(path: string, signal: AbortSignal) {
  const response = await fetch(anatomyAsset(path), { signal });
  if (!response.ok) throw new Error('FlyWire data could not be loaded.');
  return response;
}

export async function readMetadata(signal: AbortSignal): Promise<AnatomyMetadata> {
  const response = await get('metadata.json', signal);
  return response.json();
}

export async function readPartners(signal: AbortSignal): Promise<ModelPartners[]> {
  const response = await get('model-partners.json', signal);
  return response.json();
}

export async function readGeometry(metadata: AnatomyMetadata, level: Level, signal: AbortSignal): Promise<Geometry> {
  const spec = metadata.levels[level];
  const response = await get(spec.file, signal);
  const buffer = await response.arrayBuffer();
  const header = new TextDecoder().decode(new Uint8Array(buffer, 0, Math.min(8, buffer.byteLength)));
  if (header !== 'CTSK0001' || buffer.byteLength !== spec.bytes || spec.records.length !== metadata.neurons.length) {
    throw new Error('FlyWire bundle does not match the manifest.');
  }
  if (globalThis.crypto?.subtle) {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer));
    const hash = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
    if (hash !== spec.sha256) throw new Error('FlyWire bundle checksum did not match.');
  }
  signal.throwIfAborted();

  const view = new DataView(buffer);
  const vertices = new Float32Array(spec.vertices * 3);
  const cells = new Float32Array(spec.vertices);
  const families = new Float32Array(spec.vertices);
  const indices = new Uint32Array(spec.edges * 2);
  const sections: Geometry['sections'] = [];
  const scale = 2 / Math.max(...metadata.bounds.size);
  let pointCursor = 0;
  let indexCursor = 0;
  for (const [cell, [offset, count, edges]] of spec.records.entries()) {
    const end = offset + 8 + count * 12 + edges * 8;
    if (offset < 8 || end > buffer.byteLength || pointCursor + count > spec.vertices ||
        indexCursor + edges * 2 > indices.length || view.getUint32(offset, true) !== count ||
        view.getUint32(offset + 4, true) !== edges) {
      throw new Error('Invalid FlyWire skeleton record.');
    }
    const family = metadata.families.indexOf(metadata.neurons[cell].family);
    const firstCoordinate = offset + 8;
    for (let coordinate = 0; coordinate < count * 3; coordinate++) {
      const value = view.getFloat32(firstCoordinate + coordinate * 4, true);
      if (!Number.isFinite(value)) throw new Error('Invalid FlyWire coordinate.');
      vertices[pointCursor * 3 + coordinate] = (value - metadata.bounds.center[coordinate % 3]) * scale;
    }
    cells.fill(cell, pointCursor, pointCursor + count);
    families.fill(family, pointCursor, pointCursor + count);
    const firstIndex = firstCoordinate + count * 12;
    for (let index = 0; index < edges * 2; index++) {
      const local = view.getUint32(firstIndex + index * 4, true);
      if (local >= count) throw new Error('Invalid FlyWire edge endpoint.');
      indices[indexCursor + index] = pointCursor + local;
    }
    sections.push({ index: indexCursor, count: edges * 2, firstVertex: pointCursor, vertices: count });
    pointCursor += count;
    indexCursor += edges * 2;
  }
  if (pointCursor !== spec.vertices || indexCursor !== indices.length) throw new Error('Incomplete FlyWire bundle.');
  return { vertices, cells, families, indices, sections };
}
