const express = require('express');
const router = express.Router();
const { getOverview, getByCategory } = require('../../application/service/statsService');

router.get('/overview', (req, res) => {
  res.json(getOverview(req.userId));
});

router.get('/by-category', (req, res) => {
  res.json(getByCategory(req.userId));
});

module.exports = router;
