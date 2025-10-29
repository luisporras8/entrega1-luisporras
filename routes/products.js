import { Router } from 'express';
import ProductManager from '../managers/ProductManager.js';

const router = Router();

// GET / - listar todos
router.get('/', async (_req, res, next) => {
  try {
    const products = await ProductManager.getAll();
    res.json(products);
  } catch (e) { next(e); }
});

// GET /:pid - obtener por id
router.get('/:pid', async (req, res, next) => {
  try {
    const p = await ProductManager.getById(req.params.pid);
    if (!p) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(p);
  } catch (e) { next(e); }
});

// POST / - crear
router.post('/', async (req, res, next) => {
  try {
    const created = await ProductManager.create(req.body);
    res.status(201).json(created);
  } catch (e) { next(e); }
});

// PUT /:pid - actualizar
router.put('/:pid', async (req, res, next) => {
  try {
    const updated = await ProductManager.update(req.params.pid, req.body);
    if (!updated) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(updated);
  } catch (e) { next(e); }
});

// DELETE /:pid - eliminar
router.delete('/:pid', async (req, res, next) => {
  try {
    const ok = await ProductManager.delete(req.params.pid);
    if (!ok) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ status: 'deleted' });
  } catch (e) { next(e); }
});

export default router;