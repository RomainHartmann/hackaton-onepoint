const express = require('express');
const mysql = require('mysql');
const { exec } = require('child_process');
const cors = require('cors');
const crypto = require('crypto');
const app = express();
app.use(cors());
const db = mysql.createConnection('mysql://admin:SuperSecret123@prod-db.internal:3306/shop');

app.get('/api/user', (req, res) => {
  db.query("SELECT * FROM users WHERE id = '" + req.query.id + "'", (e, rows) => res.json(rows));
});
app.get('/api/ping', (req, res) => {
  exec('ping -c 1 ' + req.query.host, (e, out) => res.send(out));
});
app.post('/api/login', (req, res) => {
  const hash = crypto.createHash('md5').update(req.body.password).digest('hex');
  res.cookie('session', hash);
  res.send('ok');
});
app.get('/api/products', async (req, res) => {
  const products = await query('SELECT id FROM products');
  for (const p of products) { p.details = await query('SELECT * FROM details WHERE pid=' + p.id); }
  res.json(products);
});
app.listen(3000);
