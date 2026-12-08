const path = require('path');
const express = require('express');
const rutasPublicas = require('./routes/rutasPublicas');
const rutasInternas = require('./routes/rutasInternas');
const { manejarErrores, rutaNoEncontrada } = require('./middlewares/manejarErrores');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/', (req, res) => res.redirect('/portal/index.html'));
app.get('/panel', (req, res) => res.redirect('/panel/login.html'));

app.use('/api', rutasPublicas);
app.use('/api/internos', rutasInternas);
app.use('/api', rutaNoEncontrada);
app.use(manejarErrores);

module.exports = app;
