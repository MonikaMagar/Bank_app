const express = require('express');
const router = express.Router();
const {
  getAllKOTs,
  getActiveKOTs,
  getKOT,
  updateKOTItemStatus,
  updateKOTStatus,
} = require('../controllers/kotController');

router.get('/', getAllKOTs);
router.get('/active', getActiveKOTs);
router.get('/:id', getKOT);
router.patch('/:id/item', updateKOTItemStatus);
router.patch('/:id/status', updateKOTStatus);

module.exports = router;
