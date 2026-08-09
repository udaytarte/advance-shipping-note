const Inventory = require('../models/Inventory');

exports.getInventory = async (req, res, next) => {
  try {
    const { warehouse } = req.query;
    let filter = {};
    if (warehouse) {
      filter.warehouse = warehouse;
    }

    const stock = await Inventory.find(filter).populate('lastUpdatedByASN', 'asnNumber purchaseOrderNumber').sort({ warehouse: 1, sku: 1 });
    res.json(stock);
  } catch (error) {
    next(error);
  }
};
