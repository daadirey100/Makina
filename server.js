const express = require('express');
const path = require('path');
const cors = require('cors');
const config = require('./src/config');
const db = require('./src/db');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => res.json({ ok: true, driver: db.isPg ? 'postgres' : 'sqlite', time: new Date().toISOString() }));
// Public Safaricom callback — must precede all auth-guarded /api routers
app.post('/api/mpesa/callback', require('./src/routes/mpesa').mpesaCallback);

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/companies', require('./src/routes/companies'));
app.use('/api/invoices', require('./src/routes/invoices').router);
app.use('/api/share', require('./src/routes/share'));
app.use('/api/payments', require('./src/routes/payments'));
app.use('/api', require('./src/routes/reports')); // /api/expenses, /api/sales, ...
app.use('/api/recurring', require('./src/routes/recurring'));
app.use('/api/services', require('./src/routes/services'));
app.use('/api/mpesa', require('./src/routes/mpesa'));
app.use('/api/admin', require('./src/routes/admin'));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next({ status: 404, message: 'Not found' });
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.message || 'Server error' }));

async function start() {
  await require('./src/migrate').migrate();
  const { runRecurringTick } = require('./src/routes/recurring');
  runRecurringTick();
  setInterval(runRecurringTick, 6 * 3600 * 1000); // recurring invoice tick every 6h
  app.listen(config.port, () => console.log(`[makina] listening on http://localhost:${config.port} (${db.isPg ? 'postgres' : 'sqlite'})`));
}
if (require.main === module) start();
module.exports = app;
