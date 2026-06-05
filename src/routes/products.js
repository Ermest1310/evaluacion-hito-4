const { Router } = require('express');
const { queryAll, queryOne, queryInsert, queryRun } = require('../config/database');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = Router();

router.use(requireAuth);
router.use(requireRole('ADMIN'));

// Refactored: unified product search to eliminate duplicate ORDER BY
function searchProducts(searchTerm) {
  if (!searchTerm) {
    return queryAll('SELECT * FROM products ORDER BY name');
  }
  return queryAll(
    "SELECT * FROM products WHERE name LIKE ? OR code LIKE ? OR laboratory LIKE ? ORDER BY name",
    [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`]
  );
}

router.get('/', (req, res) => {
  const products = searchProducts(req.query.search);
  res.render('products/index', { products, search: req.query.search || '' });
});

router.get('/create', (req, res) => {
  res.render('products/create', { error: null, product: {} });
});

router.post('/store', (req, res) => {
  const { code, name, price, stock, laboratory } = req.body;
  if (!code || !name || !price || stock === undefined || !laboratory) {
    return res.render('products/create', { error: 'Todos los campos son obligatorios.', product: req.body });
  }

  const existing = queryOne('SELECT id FROM products WHERE code = ?', [code]);
  if (existing) {
    return res.render('products/create', { error: 'El código ya existe.', product: req.body });
  }

  queryInsert('INSERT INTO products (code, name, price, stock, laboratory) VALUES (?, ?, ?, ?, ?)',
    [code, name, parseFloat(price), parseInt(stock), laboratory]);
  res.redirect('/products');
});

router.get('/:id/edit', (req, res) => {
  const product = queryOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!product) return res.status(404).render('error', { message: 'Producto no encontrado.' });
  res.render('products/edit', { error: null, product });
});

router.post('/:id/update', (req, res) => {
  const { code, name, price, stock, laboratory } = req.body;
  if (!code || !name || !price || stock === undefined || !laboratory) {
    const product = queryOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
    return res.render('products/edit', { error: 'Todos los campos son obligatorios.', product });
  }

  const existing = queryOne('SELECT id FROM products WHERE code = ? AND id != ?', [code, req.params.id]);
  if (existing) {
    const product = queryOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
    return res.render('products/edit', { error: 'El código ya está en uso.', product });
  }

  queryRun('UPDATE products SET code=?, name=?, price=?, stock=?, laboratory=?, updated_at=CURRENT_TIMESTAMP WHERE id=?',
    [code, name, parseFloat(price), parseInt(stock), laboratory, req.params.id]);
  res.redirect('/products');
});

router.post('/:id/delete', (req, res) => {
  queryRun('DELETE FROM products WHERE id = ?', [req.params.id]);
  res.redirect('/products');
});

module.exports = router;
