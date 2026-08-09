# Enterprise Advanced Shipment Notice (ASN) Backend

An enterprise-grade Node.js/Express.js & MongoDB REST API for Managing Advanced Shipment Notices (ASN) with integrated JWT Authentication, Role-Based Access Control (RBAC), Automated State Machines, QR Code encoding, Discrepancy Tracking, and Atomic Inventory Ledger Sync.

## Features

- **JWT Authentication & RBAC**: Roles include `supplier`, `warehouse_manager`, and `admin`.
- **ASN State Machine**: Strict status transitions (`draft` -> `submitted` -> `in_transit` -> `arrived` -> `receiving` -> `received`/`discrepancy`).
- **QR Code Encoding**: Automatic Base64 QR code payload generation upon ASN creation for quick dock scanning.
- **Receiving & Discrepancy Handling**: Flags short shipments, overages, damages, or wrong item delivery with item-level discrepancy reason tags.
- **ACID Atomic Inventory Ledger Sync**: Uses MongoDB Sessions to atomically update warehouse inventory balances upon item receipt.
- **Audit Trails**: Full history tracking who changed status, when, and why.

## Project Structure

```text
asn-backend/
├── config/
│   └── db.js
├── controllers/
│   ├── asnController.js
│   ├── authController.js
│   └── inventoryController.js
├── middleware/
│   ├── authMiddleware.js
│   └── errorMiddleware.js
├── models/
│   ├── ASN.js
│   ├── Inventory.js
│   └── User.js
├── routes/
│   ├── asnRoutes.js
│   ├── authRoutes.js
│   └── inventoryRoutes.js
├── utils/
│   ├── asnStateMachine.js
│   └── qrGenerator.js
├── .env.example
├── package.json
├── README.md
└── server.js
```

## Setup & Running

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

3. Ensure MongoDB is running locally or provide a MongoDB Atlas URI in `.env`.

4. Start the server:
   ```bash
   npm run dev
   # or
   npm start
   ```

## API Endpoints

### Auth Routes (`/api/auth`)
- `POST /api/auth/register` - Register user (`supplier`, `warehouse_manager`, `admin`)
- `POST /api/auth/login` - Authenticate and get JWT token

### ASN Routes (`/api/asn`)
- `POST /api/asn` - Create new ASN (`supplier`, `admin`)
- `GET /api/asn` - List ASNs (Suppliers view theirs, Managers/Admins view all)
- `GET /api/asn/:id` - Fetch ASN detail
- `PATCH /api/asn/:id/status` - Advance ASN state machine (`warehouse_manager`, `admin`)
- `PATCH /api/asn/:id/receive` - Process receiving & sync inventory (`warehouse_manager`, `admin`)
- `DELETE /api/asn/:id` - Delete ASN (`admin`)

### Inventory Routes (`/api/inventory`)
- `GET /api/inventory` - View inventory ledger by warehouse (`warehouse_manager`, `admin`)
