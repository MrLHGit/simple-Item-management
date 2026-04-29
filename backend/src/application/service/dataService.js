const db = require('../../database');
const { v4: uuidv4 } = require('uuid');
const { enrichItem } = require('./itemService');

function exportData(userId) {
  const items = db.prepare('SELECT * FROM items WHERE user_id = ?').all(userId).map(enrichItem);
  const wishes = db.prepare('SELECT * FROM wishes WHERE user_id = ?').all(userId).map(w => ({
    ...w, images: JSON.parse(w.images || '[]'), converted: !!w.converted,
  }));
  const tags = db.prepare('SELECT * FROM user_tags WHERE user_id = ?').all(userId);

  return { code: 0, data: { items, wishes, userTags: tags, exportTime: new Date().toISOString() } };
}

function importData(userId, data) {
  let imported = 0;
  const insertItem = db.prepare(`INSERT INTO items (id, user_id, name, price, purchase_date, status, category, images, quantity, shelf_life, warranty, usage_period, subscription_cycle, usage_count, additional_cost, sell_price, sell_date, channel, link, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  const transaction = db.transaction(() => {
    if (data.items && Array.isArray(data.items)) {
      for (const item of data.items) {
        insertItem.run(
          item.id || uuidv4(), userId, item.name, item.price || 0, item.purchase_date || null,
          item.status || '在用', item.category || null,
          JSON.stringify(item.images || []), item.quantity || 1,
          item.shelf_life ? JSON.stringify(item.shelf_life) : null,
          item.warranty ? JSON.stringify(item.warranty) : null,
          item.usage_period || null,
          item.subscription_cycle ? JSON.stringify(item.subscription_cycle) : null,
          item.usage_count || 0, item.additional_cost || 0,
          item.sell_price || null, item.sell_date || null,
          item.channel || null, item.link || null, item.notes || null
        );
        imported++;
      }
    }
  });

  try {
    transaction();
    return { code: 0, data: { imported } };
  } catch (err) {
    return { code: 5000, message: '导入失败: ' + err.message };
  }
}

module.exports = { exportData, importData };
