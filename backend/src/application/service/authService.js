const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../../database');

function register({ username, password, nickname }) {
  if (!username || username.length < 3 || username.length > 20) {
    return { code: 4001, message: '用户名需 3-20 字符' };
  }
  if (!password || password.length < 6 || password.length > 20) {
    return { code: 4001, message: '密码需 6-20 字符' };
  }
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) {
    return { code: 4002, message: '用户名已存在' };
  }
  const id = uuidv4();
  const hashed = bcrypt.hashSync(password, 10);
  db.prepare('INSERT INTO users (id, username, password, nickname) VALUES (?, ?, ?, ?)').run(id, username, hashed, nickname || null);
  return { code: 0, data: { id, username } };
}

function login({ username, password }) {
  if (!username || !password) {
    return { code: 4001, message: '参数错误' };
  }
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return { code: 4003, message: '用户名或密码错误' };
  }
  const { signToken } = require('../../infrastructure/auth/jwt');
  const token = signToken({ userId: user.id, username: user.username });
  return {
    code: 0,
    data: {
      token,
      user: { id: user.id, username: user.username, nickname: user.nickname, avatar: user.avatar },
    },
  };
}

function getProfile(userId) {
  const user = db.prepare('SELECT id, username, nickname, avatar, created_at FROM users WHERE id = ?').get(userId);
  if (!user) return { code: 4040, message: '用户不存在' };
  return { code: 0, data: user };
}

module.exports = { register, login, getProfile };
