import { pool } from '../config/db.js'

export const Media = {
  list: () =>
    pool.query(`
      SELECT m.*, f.name AS folder_name,
      COALESCE(json_agg(t.name) FILTER (WHERE t.id IS NOT NULL), '[]') AS tags
      FROM media m
      LEFT JOIN folders f ON f.id = m.folder_id
      LEFT JOIN media_tags mt ON mt.media_id = m.id
      LEFT JOIN tags t ON t.id = mt.tag_id
      GROUP BY m.id, f.name
      ORDER BY m.created_at DESC
    `),
  create: (record) =>
    pool.query(
      'INSERT INTO media (alt, filename, mime_type, size, folder_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [record.alt, record.filename, record.mimeType, record.size, record.folderId],
    ),
  remove: (id) => pool.query('DELETE FROM media WHERE id = $1 RETURNING *', [id]),
}
