const express = require('express');
const router = express.Router();
const { getItems, getItem, createItem, updateItem, deleteItem } = require('../../application/service/itemService');

router.get('/', (req, res) => {
  res.json(getItems(req.userId, req.query));
});

router.post('/', (req, res) => {
  res.json(createItem(req.userId, req.body));
});

router.get('/:id', (req, res) => {
  res.json(getItem(req.userId, req.params.id));
});

router.put('/:id', (req, res) => {
  res.json(updateItem(req.userId, req.params.id, req.body));
});

router.delete('/:id', (req, res) => {
  res.json(deleteItem(req.userId, req.params.id));
});

module.exports = router;
