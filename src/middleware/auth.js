function requireAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/signin');
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) return res.redirect('/signin');
  if (req.session.user.role !== 'admin') return res.status(403).send('Forbidden');
  next();
}

module.exports = { requireAuth, requireAdmin };


