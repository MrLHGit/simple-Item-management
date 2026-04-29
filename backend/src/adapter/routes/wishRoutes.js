const express = require('express');
const router = express.Router();
const { getWishes, createWish, updateWish, deleteWish, convertToItem } = require('../../application/service/wishService');

router.get('/', (req, res) => {
  res.json(getWishes(req.userId));
});

router.post('/', (req, res) => {
  res.json(createWish(req.userId, req.body));
});

router.put('/:id', (req, res) => {
  res.json(updateWish(req.userId, req.params.id, req.body));
});

router.delete('/:id', (req, res) => {
  res.json(deleteWish(req.userId, req.params.id));
});

router.post('/:id/convert', (req, res) => {
  res.json(convertToItem(req.userId, req.params.id));
});

module.exports = router;
