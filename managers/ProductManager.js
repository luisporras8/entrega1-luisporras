import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, '../data/products.json');

async function ensureFile() {
  try {
    await fs.access(dataPath);
  } catch {
    await fs.writeFile(dataPath, '[]', 'utf-8');
  }
}

export default class ProductManager {
  static requiredFields = ['title','description','code','price','status','stock','category','thumbnails'];

  static async _readAll() {
    await ensureFile();
    const raw = await fs.readFile(dataPath, 'utf-8');
    try { return JSON.parse(raw); } catch { return []; }
  }

  static async _writeAll(products) {
    await fs.writeFile(dataPath, JSON.stringify(products, null, 2), 'utf-8');
  }

  static _validatePayload(payload, forUpdate = false) {
    const errors = [];
    if (!forUpdate) {
      for (const f of ProductManager.requiredFields) {
        if (payload[f] === undefined) errors.append?.(f) || errors.push(f);
      }
      if (errors.length) {
        throw new Error(`Campos obligatorios faltantes: ${errors.join(', ')}`);
      }
    }
    if (payload.price !== undefined && typeof payload.price !== 'number') throw new Error('price debe ser Number');
    if (payload.status !== undefined && typeof payload.status !== 'boolean') throw new Error('status debe ser Boolean');
    if (payload.stock !== undefined && typeof payload.stock !== 'number') throw new Error('stock debe ser Number');
    if (payload.thumbnails !== undefined && !Array.isArray(payload.thumbnails)) throw new Error('thumbnails debe ser Array de Strings');
  }

  static async getAll() {
    return await ProductManager._readAll();
  }

  static async getById(id) {
    const all = await ProductManager._readAll();
    return all.find(p => String(p.id) == String(id)) || null;
  }

  static async create(payload) {
    ProductManager._validatePayload(payload, false);
    const all = await ProductManager._readAll();
    const nextId = all.length ? Math.max(...all.map(p => Number(p.id) || 0)) + 1 : 1;
    const product = { id: nextId, ...payload };
    all.push(product);
    await ProductManager._writeAll(all);
    return product;
  }

  static async update(id, updates) {
    ProductManager._validatePayload(updates, true);
    const all = await ProductManager._readAll();
    const idx = all.findIndex(p => String(p.id) == String(id));
    if (idx === -1) return null;
    // No permitir cambiar el id
    const { id: _omit, ...rest } = updates;
    all[idx] = { ...all[idx], ...rest };
    await ProductManager._writeAll(all);
    return all[idx];
  }

  static async delete(id) {
    const all = await ProductManager._readAll();
    const idx = all.findIndex(p => String(p.id) == String(id));
    if (idx === -1) return false;
    all.splice(idx, 1);
    await ProductManager._writeAll(all);
    return true;
  }
}