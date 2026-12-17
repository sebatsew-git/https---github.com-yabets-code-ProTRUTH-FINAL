import { pool } from '../config/db.js'

export const Folder = {
  list: () => pool.query('SELECT * FROM folders ORDER BY name'),
  create: (name) =>
    pool.query('INSERT INTO folders (name) VALUES ($1) RETURNING *', [name]),
  update: (id, name) =>
    pool.query('UPDATE folders SET name = $1 WHERE id = $2 RETURNING *', [name, id]),
  remove: (id) =>
    pool.query('DELETE FROM folders WHERE id = $1 RETURNING id', [id]),
}
