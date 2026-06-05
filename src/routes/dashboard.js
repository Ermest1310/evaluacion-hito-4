const { Router } = require('express');
const { queryAll, queryOne } = require('../config/database');
const { requireAuth } = require('../middleware/auth');

const router = Router();

router.get('/', requireAuth, (req, res) => {
  const lowStock = queryAll('SELECT * FROM products WHERE stock < 5 ORDER BY stock ASC');

  const todaySales = queryOne(
    "SELECT COUNT(*) as count, COALESCE(SUM(total), 0) as total FROM sales WHERE DATE(created_at) = DATE('now')"
  ) || { count: 0, total: 0 };

  const topProducts = queryAll(`
    SELECT p.name, SUM(s.quantity) as total_qty, SUM(s.total) as total_revenue
    FROM sales s JOIN products p ON s.product_id = p.id
    WHERE DATE(s.created_at) = DATE('now')
    GROUP BY p.id ORDER BY total_qty DESC LIMIT 5
  `);

  const recentSales = queryAll(`
    SELECT s.id, p.name as product_name, s.quantity, s.total, u.username, s.created_at
    FROM sales s JOIN products p ON s.product_id = p.id JOIN users u ON s.user_id = u.id
    ORDER BY s.created_at DESC LIMIT 10
  `);

  const totalProducts = queryOne('SELECT COUNT(*) as count FROM products') || { count: 0 };
  const totalSales = queryOne('SELECT COUNT(*) as count FROM sales') || { count: 0 };

  res.render('dashboard/index', {
    lowStock, todaySales, topProducts, recentSales,
    totalProducts, totalSales, isAdmin: req.session.userRole === 'ADMIN'
  });
});

module.exports = router;
