const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  warehouse: { type: String, required: true },
  sku: { type: String, required: true },
  quantityOnHand: { type: Number, default: 0, min: 0 },
  lastUpdatedByASN: { type: mongoose.Schema.Types.ObjectId, ref: 'ASN' }
}, { timestamps: true });

inventorySchema.index({ warehouse: 1, sku: 1 }, { unique: true });

module.exports = mongoose.model('Inventory', inventorySchema);
