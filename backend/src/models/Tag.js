import { pool } from '../config/db.js'

export const Tag = {
  list: () => pool.query('SELECT * FROM tags ORDER BY name'),
  create: (name) =>
    pool.query('INSERT INTO tags (name) VALUES ($1) RETURNING *', [name]),
  update: (id, name) =>
    pool.query('UPDATE tags SET name = $1 WHERE id = $2 RETURNING *', [name, id]),
  remove: (id) =>
    pool.query('DELETE FROM tags WHERE id = $1 RETURNING id', [id]),
}
