const { v4: uuidv4 } = require('uuid');
const db = require('../../database');
const { STATUS_TRANSITIONS } = require('../../domain/enums');

function calculateDailyAvg(price, additionalCost, purchaseDate) {
  if (!purchaseDate) return 0;
  const days = Math.floor((Date.now() - new Date(purchaseDate).getTime()) / 86400000);
  if (days < 1) return 0;
  return Number(((price + additionalCost) / days).toFixed(2));
}

function enrichItem(item) {
  if (!item) return null;
  const companionDays = item.purchase_date
    ? Math.max(0, Math.floor((Date.now() - new Date(item.purchase_date).getTime()) / 86400000))
    : 0;
  const dailyAvgPrice = calculateDailyAvg(item.price || 0, item.additional_cost || 0, item.purchase_date);
  const tags = db.prepare('SELECT tag FROM item_tags WHERE item_id = ?').all(item.id).map(r => r.tag);
  return {
    ...item,
    images: JSON.parse(item.images || '[]'),
    shelfLife: item.shelf_life ? JSON.parse(item.shelf_life) : null,
    warranty: item.warranty ? JSON.parse(item.warranty) : null,
    subscriptionCycle: item.subscription_cycle ? JSON.parse(item.subscription_cycle) : null,
    tags,
    companionDays,
    dailyAvgPrice,
  };
}

function getItems(userId, { page = 1, pageSize = 20, category, status, keyword, sort = 'newest' }) {
  let where = 'WHERE user_id = ?';
  const params = [userId];

  if (category) { where += ' AND category = ?'; params.push(category); }
  if (status) { where += ' AND status = ?'; params.push(status); }
  if (keyword) { where += ' AND name LIKE ?'; params.push(`%${keyword}%`); }

  const sortMap = {
    newest: 'ORDER BY created_at DESC',
    oldest: 'ORDER BY created_at ASC',
    date_new: 'ORDER BY purchase_date DESC, created_at DESC',
    date_old: 'ORDER BY purchase_date ASC, created_at ASC',
    price_high: 'ORDER BY price DESC',
    price_low: 'ORDER BY price ASC',
  };
  const orderBy = sortMap[sort] || sortMap.newest;

  const total = db.prepare(`SELECT COUNT(*) as count FROM items ${where}`).get(...params).count;
  const offset = (page - 1) * pageSize;
  const rows = db.prepare(`SELECT * FROM items ${where} ${orderBy} LIMIT ? OFFSET ?`).all(...params, pageSize, offset);

  return { code: 0, data: { list: rows.map(enrichItem), total } };
}

function getItem(userId, id) {
  const item = db.prepare('SELECT * FROM items WHERE id = ? AND user_id = ?').get(id, userId);
  if (!item) return { code: 4040, message: '物品不存在' };
  return { code: 0, data: enrichItem(item) };
}

function createItem(userId, data) {
  const id = uuidv4();
  const { name, price, purchaseDate, status, category, images, quantity, shelfLife, warranty, usagePeriod, subscriptionCycle, usageCount, additionalCost, sellPrice, sellDate, channel, link, notes, tags } = data;
  if (!name) return { code: 4001, message: '物品名称不能为空' };

  db.prepare(`INSERT INTO items (id, user_id, name, price, purchase_date, status, category, images, quantity, shelf_life, warranty, usage_period, subscription_cycle, usage_count, additional_cost, sell_price, sell_date, channel, link, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, userId, name, price || 0, purchaseDate || null, status || '在用', category || null,
    JSON.stringify(images || []), quantity || 1,
    shelfLife ? JSON.stringify(shelfLife) : null,
    warranty ? JSON.stringify(warranty) : null,
    usagePeriod || null,
    subscriptionCycle ? JSON.stringify(subscriptionCycle) : null,
    usageCount || 0, additionalCost || 0, sellPrice || null, sellDate || null,
    channel || null, link || null, notes || null
  );

  if (tags && tags.length) {
    const stmt = db.prepare('INSERT OR IGNORE INTO item_tags (item_id, tag) VALUES (?, ?)');
    for (const tag of tags) stmt.run(id, tag);
  }

  return getItem(userId, id);
}

function updateItem(userId, id, data) {
  const existing = db.prepare('SELECT * FROM items WHERE id = ? AND user_id = ?').get(id, userId);
  if (!existing) return { code: 4040, message: '物品不存在' };

  const fields = ['name', 'price', 'purchase_date', 'status', 'category', 'images', 'quantity', 'shelf_life', 'warranty', 'usage_period', 'subscription_cycle', 'usage_count', 'additional_cost', 'sell_price', 'sell_date', 'channel', 'link', 'notes'];
  const keyMap = {
    name: 'name', price: 'price', purchaseDate: 'purchase_date', status: 'status',
    category: 'category', images: 'images', quantity: 'quantity', shelfLife: 'shelf_life',
    warranty: 'warranty', usagePeriod: 'usage_period', subscriptionCycle: 'subscription_cycle',
    usageCount: 'usage_count', additionalCost: 'additional_cost', sellPrice: 'sell_price',
    sellDate: 'sell_date', channel: 'channel', link: 'link', notes: 'notes',
  };

  // 状态流转校验
  if (data.status && data.status !== existing.status) {
    const allowed = STATUS_TRANSITIONS[existing.status] || [];
    if (!allowed.includes(data.status)) {
      return { code: 4001, message: `不能从「${existing.status}」转为「${data.status}」` };
    }
  }

  const sets = [];
  const vals = [];
  for (const [jsKey, dbKey] of Object.entries(keyMap)) {
    if (data[jsKey] !== undefined) {
      let val = data[jsKey];
      if (['images', 'shelfLife', 'warranty', 'subscriptionCycle'].includes(jsKey)) {
        val = JSON.stringify(val);
      }
      sets.push(`${dbKey} = ?`);
      vals.push(val);
    }
  }

  if (sets.length) {
    sets.push('updated_at = CURRENT_TIMESTAMP');
    db.prepare(`UPDATE items SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`).run(...vals, id, userId);
  }

  // 更新标签
  if (data.tags !== undefined) {
    db.prepare('DELETE FROM item_tags WHERE item_id = ?').run(id);
    if (data.tags.length) {
      const stmt = db.prepare('INSERT OR IGNORE INTO item_tags (item_id, tag) VALUES (?, ?)');
      for (const tag of data.tags) stmt.run(id, tag);
    }
  }

  return getItem(userId, id);
}

function deleteItem(userId, id) {
  const result = db.prepare('DELETE FROM items WHERE id = ? AND user_id = ?').run(id, userId);
  if (result.changes === 0) return { code: 4040, message: '物品不存在' };
  return { code: 0 };
}

module.exports = { getItems, getItem, createItem, updateItem, deleteItem, enrichItem };
