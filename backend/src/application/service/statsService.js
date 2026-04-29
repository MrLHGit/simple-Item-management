const db = require('../../database');

function getOverview(userId) {
  const count = db.prepare('SELECT COUNT(*) as count FROM items WHERE user_id = ?').get(userId).count;
  const totalValue = db.prepare('SELECT COALESCE(SUM(price), 0) as total FROM items WHERE user_id = ? AND status IN (?, ?)').get(userId, '在用', '闲置').total;
  return { code: 0, data: { totalItems: count, totalValue: Number(totalValue.toFixed(2)) } };
}

function getByCategory(userId) {
  const rows = db.prepare(`
    SELECT category, COUNT(*) as count, COALESCE(SUM(price), 0) as value
    FROM items WHERE user_id = ? AND category IS NOT NULL
    GROUP BY category
  `).all(userId);
  return { code: 0, data: rows.map(r => ({ ...r, value: Number(r.value.toFixed(2)) })) };
}

module.exports = { getOverview, getByCategory };
