const express = require('express');
const router = express.Router();
const { exportData, importData } = require('../../application/service/dataService');

router.get('/export', (req, res) => {
  res.json(exportData(req.userId));
});

router.post('/import', (req, res) => {
  res.json(importData(req.userId, req.body));
});

module.exports = router;
