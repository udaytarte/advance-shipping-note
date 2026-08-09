const express = require('express');
const router = express.Router();
const { createASN, getASNs, getASNById, updateStatus, receiveCargo, deleteASN } = require('../controllers/asnController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.post('/', authorizeRoles('supplier', 'admin'), createASN);
router.get('/', getASNs);
router.get('/:id', getASNById);
router.patch('/:id/status', authorizeRoles('warehouse_manager', 'admin'), updateStatus);
router.patch('/:id/receive', authorizeRoles('warehouse_manager', 'admin'), receiveCargo);
router.delete('/:id', authorizeRoles('admin'), deleteASN);

module.exports = router;
