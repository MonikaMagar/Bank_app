const express = require('express');
const router = express.Router();
const {
  getAllMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleAvailability,
} = require('../controllers/menuController');

// Public routes
router.get('/', getAllMenuItems);
router.get('/:id', getMenuItem);

// Admin routes (add auth middleware later)
router.post('/', createMenuItem);
router.put('/:id', updateMenuItem);
router.delete('/:id', deleteMenuItem);
router.patch('/:id/toggle', toggleAvailability);

module.exports = router;
