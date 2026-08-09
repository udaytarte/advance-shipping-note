const QRCode = require('qrcode');

const generateASNQRCode = async (asnNumber, poNumber) => {
  try {
    const payload = JSON.stringify({ 
      asnNumber, 
      purchaseOrderNumber: poNumber, 
      createdAt: new Date().toISOString() 
    });
    return await QRCode.toDataURL(payload);
  } catch (err) {
    throw new Error('QR Code Generation Failed: ' + err.message);
  }
};

module.exports = generateASNQRCode;
