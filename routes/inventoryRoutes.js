const express = require('express');
const router = express.Router();
const { getInventory } = require('../controllers/inventoryController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(authenticateToken);
router.get('/', authorizeRoles('warehouse_manager', 'admin'), getInventory);

module.exports = router;
