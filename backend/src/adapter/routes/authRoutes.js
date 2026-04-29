const express = require('express');
const router = express.Router();
const { register, login, getProfile } = require('../../application/service/authService');
const { authMiddleware } = require('../../infrastructure/auth/jwt');

router.post('/register', (req, res) => {
  res.json(register(req.body));
});

router.post('/login', (req, res) => {
  res.json(login(req.body));
});

router.get('/profile', authMiddleware, (req, res) => {
  res.json(getProfile(req.userId));
});

module.exports = router;
