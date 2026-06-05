const { Router } = require('express');
const bcrypt = require('bcryptjs');
const { queryOne } = require('../config/database');

const router = Router();

router.get('/login', (req, res) => {
  if (req.session.userId) return res.redirect('/dashboard');
  res.render('auth/login', { error: null, layout: false });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.render('auth/login', { error: 'Todos los campos son obligatorios.', layout: false });
  }

  const user = queryOne('SELECT * FROM users WHERE email = ?', [email]);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.render('auth/login', { error: 'Credenciales inválidas.', layout: false });
  }

  req.session.userId = user.id;
  req.session.userName = user.username;
  req.session.userRole = user.role;
  res.redirect('/dashboard');
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

module.exports = router;
