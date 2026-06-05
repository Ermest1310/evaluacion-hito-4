const { Router } = require('express');
const { queryAll, queryOne, queryInsert, queryRun } = require('../config/database');
const { requireAuth } = require('../middleware/auth');

const router = Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const filter = req.session.userRole === 'ADMIN' ? '' : 'AND s.user_id = ?';
  const params = req.session.userRole === 'ADMIN' ? [] : [req.session.userId];

  const sales = queryAll(`
    SELECT s.id, p.name as product_name, p.code as product_code,
           s.quantity, s.total, u.username, s.created_at
    FROM sales s
    JOIN products p ON s.product_id = p.id
    JOIN users u ON s.user_id = u.id
    WHERE 1=1 ${filter}
    ORDER BY s.created_at DESC
  `, params);

  res.render('sales/index', { sales, isAdmin: req.session.userRole === 'ADMIN' });
});

router.get('/create', (req, res) => {
  const products = queryAll('SELECT * FROM products WHERE stock > 0 ORDER BY name');
  res.render('sales/create', { error: null, products, sale: {} });
});

router.post('/store', (req, res) => {
  const { product_id, quantity } = req.body;
  if (!product_id || !quantity) {
    const products = queryAll('SELECT * FROM products WHERE stock > 0 ORDER BY name');
    return res.render('sales/create', { error: 'Todos los campos son obligatorios.', products, sale: req.body });
  }

  const product = queryOne('SELECT * FROM products WHERE id = ?', [product_id]);

  if (!product) {
    const products = queryAll('SELECT * FROM products WHERE stock > 0 ORDER BY name');
    return res.render('sales/create', { error: 'Producto no encontrado.', products, sale: req.body });
  }

  const qty = parseInt(quantity);
  if (qty <= 0) {
    const products = queryAll('SELECT * FROM products WHERE stock > 0 ORDER BY name');
    return res.render('sales/create', { error: 'La cantidad debe ser mayor a 0.', products, sale: req.body });
  }

  if (qty > product.stock) {
    const products = queryAll('SELECT * FROM products WHERE stock > 0 ORDER BY name');
    return res.render('sales/create', { error: `Stock insuficiente. Disponible: ${product.stock}`, products, sale: req.body });
  }

  const total = (product.price * qty).toFixed(2);

  queryInsert('INSERT INTO sales (product_id, quantity, total, user_id) VALUES (?, ?, ?, ?)',
    [product_id, qty, total, req.session.userId]);
  queryRun('UPDATE products SET stock = stock - ? WHERE id = ?', [qty, product_id]);

  res.redirect('/sales');
});

module.exports = router;
