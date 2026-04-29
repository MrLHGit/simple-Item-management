const { v4: uuidv4 } = require('uuid');
const db = require('../../database');
const { createItem, enrichItem } = require('./itemService');

function getWishes(userId) {
  const rows = db.prepare('SELECT * FROM wishes WHERE user_id = ? ORDER BY sort_order ASC, created_at DESC').all(userId);
  return {
    code: 0,
    data: rows.map(w => ({
      ...w,
      images: JSON.parse(w.images || '[]'),
      converted: !!w.converted,
    })),
  };
}

function createWish(userId, data) {
  const id = uuidv4();
  const { name, expectedPrice, link, images, notes, sortOrder } = data;
  if (!name) return { code: 4001, message: '心愿名称不能为空' };

  db.prepare(`INSERT INTO wishes (id, user_id, name, expected_price, link, images, notes, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, userId, name, expectedPrice || null, link || null,
    JSON.stringify(images || []), notes || null, sortOrder || 0
  );

  const wish = db.prepare('SELECT * FROM wishes WHERE id = ?').get(id);
  return {
    code: 0,
    data: { ...wish, images: JSON.parse(wish.images || '[]'), converted: !!wish.converted },
  };
}

function updateWish(userId, id, data) {
  const existing = db.prepare('SELECT * FROM wishes WHERE id = ? AND user_id = ?').get(id, userId);
  if (!existing) return { code: 4040, message: '心愿不存在' };

  const keyMap = { name: 'name', expectedPrice: 'expected_price', link: 'link', images: 'images', notes: 'notes', sortOrder: 'sort_order' };
  const sets = [];
  const vals = [];
  for (const [jsKey, dbKey] of Object.entries(keyMap)) {
    if (data[jsKey] !== undefined) {
      let val = data[jsKey];
      if (jsKey === 'images') val = JSON.stringify(val);
      sets.push(`${dbKey} = ?`);
      vals.push(val);
    }
  }
  if (sets.length) {
    db.prepare(`UPDATE wishes SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`).run(...vals, id, userId);
  }
  const wish = db.prepare('SELECT * FROM wishes WHERE id = ?').get(id);
  return { code: 0, data: { ...wish, images: JSON.parse(wish.images || '[]'), converted: !!wish.converted } };
}

function deleteWish(userId, id) {
  const result = db.prepare('DELETE FROM wishes WHERE id = ? AND user_id = ?').run(id, userId);
  if (result.changes === 0) return { code: 4040, message: '心愿不存在' };
  return { code: 0 };
}

function convertToItem(userId, wishId) {
  const wish = db.prepare('SELECT * FROM wishes WHERE id = ? AND user_id = ?').get(wishId, userId);
  if (!wish) return { code: 4040, message: '心愿不存在' };
  if (wish.converted) return { code: 4001, message: '心愿已转化' };

  const result = createItem(userId, {
    name: wish.name,
    price: wish.expected_price,
    link: wish.link,
    images: JSON.parse(wish.images || '[]'),
    notes: wish.notes,
  });

  if (result.code === 0) {
    db.prepare('UPDATE wishes SET converted = 1, converted_item_id = ? WHERE id = ?').run(result.data.id, wishId);
  }
  return result;
}

module.exports = { getWishes, createWish, updateWish, deleteWish, convertToItem };
