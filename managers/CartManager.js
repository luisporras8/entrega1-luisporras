import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, '../data/carts.json');

async function ensureFile() {
  try {
    await fs.access(dataPath);
  } catch {
    await fs.writeFile(dataPath, '[]', 'utf-8');
  }
}

export default class CartManager {
  static async _readAll() {
    await ensureFile();
    const raw = await fs.readFile(dataPath, 'utf-8');
    try { return JSON.parse(raw); } catch { return []; }
  }

  static async _writeAll(carts) {
    await fs.writeFile(dataPath, JSON.stringify(carts, null, 2), 'utf-8');
  }

  static async createCart() {
    const carts = await CartManager._readAll();
    const nextId = carts.length ? Math.max(...carts.map(c => Number(c.id) || 0)) + 1 : 1;
    const cart = { id: nextId, products: [] };
    carts.push(cart);
    await CartManager._writeAll(carts);
    return cart;
  }

  static async getCart(id) {
    const carts = await CartManager._readAll();
    return carts.find(c => String(c.id) == String(id)) || null;
  }

  static async addProduct(cid, pid, quantity = 1) {
    const carts = await CartManager._readAll();
    const idx = carts.findIndex(c => String(c.id) == String(cid));
    if (idx === -1) return null;

    const products = carts[idx].products || [];
    const pIndex = products.findIndex(p => String(p.product) == String(pid));
    if (pIndex === -1) {
      products.push({ product: pid, quantity: Number(quantity) || 1 });
    } else {
      products[pIndex].quantity += Number(quantity) || 1;
    }
    carts[idx].products = products;
    await CartManager._writeAll(carts);
    return carts[idx];
  }
}