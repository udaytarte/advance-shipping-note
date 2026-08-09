const mongoose = require('mongoose');

const asnItemSchema = new mongoose.Schema({
  sku: { type: String, required: true },
  description: { type: String },
  quantityExpected: { type: Number, required: true, min: 1 },
  quantityReceived: { type: Number, default: 0 },
  unitOfMeasure: { type: String, default: 'units' },
  discrepancyReason: { 
    type: String, 
    enum: ['NONE', 'DAMAGED', 'SHORTAGE', 'OVERAGE', 'WRONG_ITEM'], 
    default: 'NONE' 
  }
});

const auditLogSchema = new mongoose.Schema({
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  previousStatus: { type: String },
  newStatus: { type: String },
  timestamp: { type: Date, default: Date.now },
  notes: { type: String }
});

const asnSchema = new mongoose.Schema({
  asnNumber: { type: String, required: true, unique: true, index: true },
  purchaseOrderNumber: { type: String, required: true },
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  carrier: { type: String, required: true },
  trackingNumber: { type: String, required: true },
  expectedDeliveryDate: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ['draft', 'submitted', 'in_transit', 'arrived', 'receiving', 'discrepancy', 'received', 'partially_received', 'cancelled'], 
    default: 'draft' 
  },
  destinationWarehouse: { type: String, required: true },
  qrCodeDataUrl: { type: String },
  hasDiscrepancies: { type: Boolean, default: false },
  auditLog: [auditLogSchema],
  items: [asnItemSchema]
}, { timestamps: true });

module.exports = mongoose.model('ASN', asnSchema);
