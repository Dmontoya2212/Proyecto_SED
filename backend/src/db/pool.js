const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5433,
  user: 'retro',
  password: 'retro123',
  database: 'retromarket',
});

module.exports = pool;