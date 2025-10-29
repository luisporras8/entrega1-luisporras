import { Router } from 'express';
import CartManager from '../managers/CartManager.js';

const router = Router();

// POST / - crear carrito
router.post('/', async (_req, res, next) => {
  try {
    const cart = await CartManager.createCart();
    res.status(201).json(cart);
  } catch (e) { next(e); }
});

// GET /:cid - listar productos del carrito
router.get('/:cid', async (req, res, next) => {
  try {
    const cart = await CartManager.getCart(req.params.cid);
    if (!cart) return res.status(404).json({ error: 'Carrito no encontrado' });
    res.json(cart.products || []);
  } catch (e) { next(e); }
});

// POST /:cid/product/:pid - agregar producto al carrito
router.post('/:cid/product/:pid', async (req, res, next) => {
  try {
    const { quantity } = req.body ?? {};
    const cart = await CartManager.addProduct(req.params.cid, req.params.pid, quantity ?? 1);
    if (!cart) return res.status(404).json({ error: 'Carrito no encontrado' });
    res.json(cart);
  } catch (e) { next(e); }
});

export default router;