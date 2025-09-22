# API Documentation

This document describes the API endpoints available in the QR Payment System.

## Base URL
- Development: `http://localhost:3000`
- Production: Your deployed app URL

## Authentication
Most admin endpoints require authentication via Supabase Auth. The frontend handles this automatically.

## Endpoints

### Admin Endpoints

#### Create Table
**POST** `/api/admin/table`

Create a new table with a unique QR code token.

**Request Body:**
```json
{
  "table_number": "Table 4"
}
```

**Response (201):**
```json
{
  "table": {
    "id": "uuid",
    "business_id": "uuid",
    "table_number": "Table 4",
    "table_token": "uuid",
    "is_active": true,
    "created_at": "2023-12-01T12:00:00Z",
    "updated_at": "2023-12-01T12:00:00Z"
  }
}
```

**Error Responses:**
- `400`: Missing table_number
- `409`: Table number already exists
- `500`: Internal server error

---

#### Delete Table
**DELETE** `/api/admin/table/{id}`

Delete a table and all related orders/items.

**Parameters:**
- `id` (path): Table UUID

**Response (200):**
```json
{
  "success": true
}
```

**Error Responses:**
- `400`: Missing table ID
- `404`: Table not found
- `500`: Internal server error

---

### Customer/Payment Endpoints

#### Get Order by Table Token
**GET** `/api/pay/{tableToken}`

Fetch the active order for a table using its QR token.

**Parameters:**
- `tableToken` (path): Table's unique token from QR code

**Response (200):**
```json
{
  "table": {
    "id": "uuid",
    "table_number": "Table 1",
    "table_token": "uuid"
  },
  "order": {
    "id": "uuid",
    "table_id": "uuid",
    "order_number": "ORD-001",
    "total_amount": 24.98,
    "status": "pending",
    "created_at": "2023-12-01T12:00:00Z",
    "updated_at": "2023-12-01T12:00:00Z",
    "order_items": [
      {
        "id": "uuid",
        "order_id": "uuid",
        "product_id": "uuid",
        "quantity": 1,
        "unit_price": 12.99,
        "total_price": 12.99,
        "created_at": "2023-12-01T12:00:00Z",
        "product": {
          "id": "uuid",
          "business_id": "uuid",
          "name": "Margherita Pizza",
          "price": 12.99,
          "is_active": true,
          "created_at": "2023-12-01T12:00:00Z"
        }
      }
    ]
  }
}
```

**Error Responses:**
- `400`: Missing table token
- `404`: Table not found or inactive
- `500`: Internal server error

**Note:** If no active order exists, `order` will be `null`.

---

#### Process Payment
**POST** `/api/pay/charge`

Process a mock payment for an order.

**Request Body:**
```json
{
  "order_id": "uuid",
  "amount": 24.98
}
```

**Success Response (200):**
```json
{
  "success": true,
  "transaction_id": "txn_1701432000000_abc123def",
  "message": "Payment processed successfully"
}
```

**Failed Payment Response (200):**
```json
{
  "success": false,
  "transaction_id": "txn_1701432000000_xyz789ghi",
  "message": "Payment was declined. Please try again or use a different payment method."
}
```

**Error Responses:**
- `400`: Missing order_id or amount, or order not in pending status
- `404`: Order not found
- `500`: Internal server error

**Note:** This is a mock payment system with ~80% success rate for demonstration purposes.

---

## Error Handling

All endpoints return errors in the following format:

```json
{
  "error": "Error message describing what went wrong"
}
```

Common HTTP status codes:
- `200`: Success
- `201`: Created successfully
- `400`: Bad request (missing/invalid parameters)
- `404`: Resource not found
- `409`: Conflict (duplicate data)
- `500`: Internal server error

## Rate Limiting

Currently no rate limiting is implemented, but it's recommended for production use.

## CORS

CORS is configured to allow requests from your frontend domain. In development, all origins are allowed.

## Testing

You can test the API endpoints using tools like:
- Postman
- curl
- Thunder Client (VS Code extension)
- Your browser's fetch API

### Example curl commands:

**Create a table:**
```bash
curl -X POST http://localhost:3000/api/admin/table \
  -H "Content-Type: application/json" \
  -d '{"table_number": "Table 5"}'
```

**Get order by table token:**
```bash
curl http://localhost:3000/api/pay/11111111-2222-3333-4444-555555555551
```

**Process payment:**
```bash
curl -X POST http://localhost:3000/api/pay/charge \
  -H "Content-Type: application/json" \
  -d '{"order_id": "your-order-uuid", "amount": 24.98}'
```