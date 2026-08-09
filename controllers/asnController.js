const ASN = require('../models/ASN');
const Inventory = require('../models/Inventory');
const generateASNQRCode = require('../utils/qrGenerator');
const { validateStateTransition } = require('../utils/asnStateMachine');
const mongoose = require('mongoose');

exports.createASN = async (req, res, next) => {
  try {
    const { asnNumber, purchaseOrderNumber, carrier, trackingNumber, expectedDeliveryDate, destinationWarehouse, items } = req.body;

    const existingASN = await ASN.findOne({ asnNumber });
    if (existingASN) {
      return res.status(400).json({ error: `ASN Number '${asnNumber}' already exists` });
    }

    const qrCodeDataUrl = await generateASNQRCode(asnNumber, purchaseOrderNumber);

    const asn = new ASN({
      asnNumber,
      purchaseOrderNumber,
      supplier: req.user.id,
      carrier,
      trackingNumber,
      expectedDeliveryDate,
      destinationWarehouse,
      qrCodeDataUrl,
      items,
      auditLog: [{
        updatedBy: req.user.id,
        previousStatus: 'none',
        newStatus: 'draft',
        notes: 'ASN Initial Creation'
      }]
    });

    await asn.save();
    res.status(201).json({ message: 'ASN created successfully', asn });
  } catch (error) {
    next(error);
  }
};

exports.getASNs = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'supplier') {
      filter.supplier = req.user.id;
    }

    const asns = await ASN.find(filter)
      .populate('supplier', 'name email')
      .populate('auditLog.updatedBy', 'name email role')
      .sort({ createdAt: -1 });

    res.json(asns);
  } catch (error) {
    next(error);
  }
};

exports.getASNById = async (req, res, next) => {
  try {
    const asn = await ASN.findById(req.params.id)
      .populate('supplier', 'name email')
      .populate('auditLog.updatedBy', 'name email role');

    if (!asn) {
      return res.status(404).json({ error: 'ASN record not found' });
    }

    if (req.user.role === 'supplier' && asn.supplier._id.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied to this ASN record' });
    }

    res.json(asn);
  } catch (error) {
    next(error);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { newStatus, notes } = req.body;
    const asn = await ASN.findById(req.params.id);

    if (!asn) {
      return res.status(404).json({ error: 'ASN record not found' });
    }

    if (!validateStateTransition(asn.status, newStatus)) {
      return res.status(400).json({
        error: `Invalid transition from state '${asn.status}' to '${newStatus}'`
      });
    }

    const previousStatus = asn.status;
    asn.status = newStatus;
    asn.auditLog.push({
      updatedBy: req.user.id,
      previousStatus,
      newStatus,
      notes: notes || `Status changed from ${previousStatus} to ${newStatus}`
    });

    await asn.save();
    res.json({ message: `ASN status updated to '${newStatus}'`, asn });
  } catch (error) {
    next(error);
  }
};

exports.receiveCargo = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { items } = req.body; // array of { itemId, quantityReceived, discrepancyReason }
    const asn = await ASN.findById(req.params.id).session(session);

    if (!asn) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ error: 'ASN record not found' });
    }

    if (!['receiving', 'arrived', 'discrepancy'].includes(asn.status)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ error: `Cannot process cargo receiving when ASN is in state '${asn.status}'` });
    }

    let flaggedDiscrepancy = false;

    if (items && Array.isArray(items)) {
      for (const update of items) {
        const item = asn.items.id(update.itemId);
        if (item) {
          item.quantityReceived = update.quantityReceived;
          item.discrepancyReason = update.discrepancyReason || 'NONE';

          if (item.quantityReceived !== item.quantityExpected || item.discrepancyReason !== 'NONE') {
            flaggedDiscrepancy = true;
          }

          // Atomic inventory ledger update
          await Inventory.findOneAndUpdate(
            { warehouse: asn.destinationWarehouse, sku: item.sku },
            { 
              $inc: { quantityOnHand: item.quantityReceived },
              $set: { lastUpdatedByASN: asn._id }
            },
            { upsert: true, new: true, session }
          );
        }
      }
    }

    const previousStatus = asn.status;
    asn.hasDiscrepancies = flaggedDiscrepancy;
    asn.status = flaggedDiscrepancy ? 'discrepancy' : 'received';

    asn.auditLog.push({
      updatedBy: req.user.id,
      previousStatus,
      newStatus: asn.status,
      notes: flaggedDiscrepancy 
        ? 'Cargo received with flagged discrepancies' 
        : 'Cargo fully received and synced to inventory ledger'
    });

    await asn.save({ session });
    await session.commitTransaction();
    session.endSession();

    res.json({ message: 'Cargo receiving completed & inventory synced', asn });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

exports.deleteASN = async (req, res, next) => {
  try {
    const asn = await ASN.findByIdAndDelete(req.params.id);
    if (!asn) {
      return res.status(404).json({ error: 'ASN not found' });
    }
    res.json({ message: 'ASN deleted successfully' });
  } catch (error) {
    next(error);
  }
};
