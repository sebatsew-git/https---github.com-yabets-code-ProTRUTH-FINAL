import { pool } from '../config/db.js'

export const Admin = {
  findByEmail: (email) => pool.query('SELECT * FROM admins WHERE email = $1', [email]),
  create: (email, passwordHash) =>
    pool.query(
      'INSERT INTO admins (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [email, passwordHash],
    ),
  list: () => pool.query('SELECT id, email, created_at FROM admins ORDER BY created_at DESC'),
  remove: (id) => pool.query('DELETE FROM admins WHERE id = $1 RETURNING id', [id]),
}
