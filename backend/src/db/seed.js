const bcrypt = require('bcrypt');
const pool = require('./pool');

async function seed() {
  console.log('Limpiando tablas...');
  await pool.query('TRUNCATE factura_items, facturas, productos, usuarios RESTART IDENTITY CASCADE');

  const usuarios = [
    { nombre: 'Admin Retro', email: 'admin@retromarket.com', pass: 'admin123', rol: 'administrador', dir: 'Oficina central' },
    { nombre: 'Mario Ruiz',  email: 'mario@retromarket.com', pass: 'mario123', rol: 'vendedor',      dir: 'Calle Arcade 10' },
    { nombre: 'Luna García', email: 'luna@retromarket.com',  pass: 'luna123',  rol: 'comprador',     dir: 'Av. Pixel 42' },
    { nombre: 'Sara Vega',   email: 'sara@retromarket.com',  pass: 'sara123',  rol: 'comprador',     dir: 'Plaza 8-bit 7' },
  ];

  const ids = {};
  for (const u of usuarios) {
    const h = await bcrypt.hash(u.pass, 10);
    const r = await pool.query(
      `INSERT INTO usuarios (nombre, email, password_hash, rol, direccion)
       VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      [u.nombre, u.email, h, u.rol, u.dir]
    );
    ids[u.email] = r.rows[0].id;
  }

  const vendedorId = ids['mario@retromarket.com'];
  const productos = [
    { nombre: 'Nintendo Game Boy',    cat: 'Consolas',   precio: 129.90, stock: 4 },
    { nombre: 'Control SNES Classic', cat: 'Accesorios', precio: 48.50,  stock: 8 },
    { nombre: 'Arcade Cabinet 1987',  cat: 'Consolas',   precio: 890.00, stock: 1 },
    { nombre: 'PlayStation Classic',  cat: 'Consolas',   precio: 179.00, stock: 3 },
    { nombre: 'Zelda: Ocarina N64',   cat: 'Juegos',     precio: 65.00,  stock: 5 },
    { nombre: 'Super Mario World',    cat: 'Juegos',     precio: 55.00,  stock: 7 },
  ];
  for (const p of productos) {
    await pool.query(
      `INSERT INTO productos (vendedor_id, nombre, descripcion, precio, stock, categoria)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [vendedorId, p.nombre, `Pieza clásica: ${p.nombre}. Revisada y lista para jugar.`, p.precio, p.stock, p.cat]
    );
  }
  console.log('Seed completo');
  await pool.end();
}
seed().catch((e) => { console.error(e); process.exit(1); });