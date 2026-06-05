function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.redirect('/login');
  }
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.userId) {
      return res.redirect('/login');
    }
    if (!roles.includes(req.session.userRole)) {
      return res.status(403).render('error', { message: 'Acceso denegado. No tienes permisos suficientes.' });
    }
    next();
  };
}

function setUser(req, res, next) {
  res.locals.user = req.session.userId ? {
    id: req.session.userId,
    username: req.session.userName,
    role: req.session.userRole,
  } : null;
  next();
}

module.exports = { requireAuth, requireRole, setUser };
