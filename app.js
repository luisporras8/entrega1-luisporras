import express from 'express';
import productsRouter from './routes/products.js';
import cartsRouter from './routes/carts.js';

const app = express();
const PORT = 8888;

app.use(express.json());

app.get('/', (_req, res) => {
  res.json({status: 'ok', message: 'Entrega N°1 API running', routes: ['/api/products', '/api/carts']});
});

app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.originalUrl });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  res.status(500).json({ error: 'Internal Server Error', details: err.message });
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});