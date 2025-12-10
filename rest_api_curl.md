# REST API HTTP Requests

This document contains HTTP requests demonstrating CRUD operations for 3 entities (Tag, Transaction, Source) and an additional complex query.

**Base URL:** `http://localhost:8080/api`  
**Authentication:** Bearer token (JWT) required for most endpoints

---

## Prerequisites: Authentication

Before making API requests, you need to authenticate and obtain a JWT token.

### 1. Register a new user
```http
POST http://localhost:8080/api/users
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

### 2. Login to get JWT token
```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "username": "testuser",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": 1
}
```

**Note:** Replace `YOUR_JWT_TOKEN` in all requests below with the token received from login.

---

## Entity 1: Tag - CRUD Operations

### CREATE - Create a new tag
```http
POST http://localhost:8080/api/users/1/tags
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Groceries",
  "type": "EXPENSE",
  "color": "#FF5733",
  "icon": "🛒"
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "name": "Groceries",
  "type": "EXPENSE",
  "color": "#FF5733",
  "icon": "🛒",
  "createdAt": "2024-01-15T10:30:00"
}
```

### READ - Get all tags for a user
```http
GET http://localhost:8080/api/users/1/tags
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "name": "Groceries",
    "type": "EXPENSE",
    "color": "#FF5733",
    "icon": "🛒",
    "createdAt": "2024-01-15T10:30:00"
  },
  {
    "id": 2,
    "name": "Salary",
    "type": "INCOME",
    "color": "#28A745",
    "icon": "💰",
    "createdAt": "2024-01-15T10:35:00"
  }
]
```

### READ - Get tag by ID
```http
GET http://localhost:8080/api/users/1/tags/1
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200 OK):**
```json
{
  "id": 1,
  "name": "Groceries",
  "type": "EXPENSE",
  "color": "#FF5733",
  "icon": "🛒",
  "createdAt": "2024-01-15T10:30:00"
}
```

### READ - Get tags filtered by type
```http
GET http://localhost:8080/api/users/1/tags?type=EXPENSE
Authorization: Bearer YOUR_JWT_TOKEN
```

### UPDATE - Update a tag
```http
PUT http://localhost:8080/api/users/1/tags/1
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Supermarket",
  "type": "EXPENSE",
  "color": "#FF0000",
  "icon": "🏪"
}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "name": "Supermarket",
  "type": "EXPENSE",
  "color": "#FF0000",
  "icon": "🏪",
  "createdAt": "2024-01-15T10:30:00"
}
```

### DELETE - Delete a tag
```http
DELETE http://localhost:8080/api/users/1/tags/1
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (204 No Content)**

---

## Entity 2: Transaction - CRUD Operations

### CREATE - Create a new transaction
```http
POST http://localhost:8080/api/transactions
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "sourceId": 1,
  "tagIds": [1, 2],
  "amount": 45.50,
  "title": "Weekly Groceries",
  "description": "Supermarket shopping for the week",
  "date": "2024-01-15",
  "type": "EXPENSE"
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "sourceId": 1,
  "sourceName": "Bank Debit Card",
  "tagIds": [1, 2],
  "tagNames": ["Groceries", "Food"],
  "amount": 45.50,
  "title": "Weekly Groceries",
  "description": "Supermarket shopping for the week",
  "date": "2024-01-15",
  "type": "EXPENSE"
}
```

### READ - Get all transactions for authenticated user
```http
GET http://localhost:8080/api/transactions
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "sourceId": 1,
    "sourceName": "Bank Debit Card",
    "tagIds": [1, 2],
    "tagNames": ["Groceries", "Food"],
    "amount": 45.50,
    "title": "Weekly Groceries",
    "description": "Supermarket shopping for the week",
    "date": "2024-01-15",
    "type": "EXPENSE"
  }
]
```

### READ - Get transactions filtered by date range
```http
GET http://localhost:8080/api/transactions?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer YOUR_JWT_TOKEN
```

### READ - Get transactions filtered by tags
```http
GET http://localhost:8080/api/transactions?tagIds=1,2
Authorization: Bearer YOUR_JWT_TOKEN
```

### READ - Get transaction by ID
```http
GET http://localhost:8080/api/transactions/1
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200 OK):**
```json
{
  "id": 1,
  "sourceId": 1,
  "sourceName": "Bank Debit Card",
  "tagIds": [1, 2],
  "tagNames": ["Groceries", "Food"],
  "amount": 45.50,
  "title": "Weekly Groceries",
  "description": "Supermarket shopping for the week",
  "date": "2024-01-15",
  "type": "EXPENSE"
}
```

### UPDATE - Update a transaction
```http
PUT http://localhost:8080/api/transactions/1
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "amount": 50.00,
  "description": "Updated description - larger shopping trip"
}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "sourceId": 1,
  "sourceName": "Bank Debit Card",
  "tagIds": [1, 2],
  "tagNames": ["Groceries", "Food"],
  "amount": 50.00,
  "title": "Weekly Groceries",
  "description": "Updated description - larger shopping trip",
  "date": "2024-01-15",
  "type": "EXPENSE"
}
```

### DELETE - Delete a transaction
```http
DELETE http://localhost:8080/api/transactions/1
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (204 No Content)**

---

## Entity 3: Source - CRUD Operations

### CREATE - Create a new money source
```http
POST http://localhost:8080/api/sources
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Bank Debit Card",
  "icon": "💳",
  "color": "#3498DB"
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "name": "Bank Debit Card",
  "icon": "💳",
  "color": "#3498DB",
  "createdAt": "2024-01-15T10:00:00"
}
```

### READ - Get all money sources for authenticated user
```http
GET http://localhost:8080/api/sources
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "name": "Bank Debit Card",
    "icon": "💳",
    "color": "#3498DB",
    "createdAt": "2024-01-15T10:00:00"
  },
  {
    "id": 2,
    "name": "Cash Wallet",
    "icon": "👛",
    "color": "#2ECC71",
    "createdAt": "2024-01-15T10:05:00"
  }
]
```

### READ - Get source by ID
```http
GET http://localhost:8080/api/sources/1
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200 OK):**
```json
{
  "id": 1,
  "name": "Bank Debit Card",
  "icon": "💳",
  "color": "#3498DB",
  "createdAt": "2024-01-15T10:00:00"
}
```

### UPDATE - Update a money source
```http
PUT http://localhost:8080/api/sources/1
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Primary Bank Card",
  "icon": "💳",
  "color": "#2980B9"
}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "name": "Primary Bank Card",
  "icon": "💳",
  "color": "#2980B9",
  "createdAt": "2024-01-15T10:00:00"
}
```

### DELETE - Delete a money source
```http
DELETE http://localhost:8080/api/sources/1
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (204 No Content)**

---

## Additional Query: Monthly Spending Report

This is a complex query that calculates total spending per tag and source for a user within a specific month. It handles multi-tag transactions and groups results by tag and source.

### Get monthly spending report by tag and source
```http
GET http://localhost:8080/api/reports/monthly-spending?month=2024-01
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200 OK):**
```json
[
  {
    "tagName": "Groceries",
    "sourceName": "Bank Debit Card",
    "totalAmount": 245.50,
    "transactionCount": 5
  },
  {
    "tagName": "Groceries",
    "sourceName": "Cash Wallet",
    "totalAmount": 30.00,
    "transactionCount": 1
  },
  {
    "tagName": "Entertainment",
    "sourceName": "Bank Debit Card",
    "totalAmount": 120.00,
    "transactionCount": 3
  }
]
```

**Query Description:**
This endpoint executes a complex JPQL query that:
- Joins transactions with tags (via transaction_tags junction table) and sources
- Filters by user, date range (month), and transaction type (EXPENSE)
- Groups results by tag and source
- Calculates total amount and transaction count per group
- Orders results by total amount descending

---

## Using curl Commands

If you prefer using `curl` from the command line, here are equivalent commands:

### Authentication
```bash
# Register
curl -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"password123"}'
```

### Tag Operations
```bash
# Create tag
curl -X POST http://localhost:8080/api/users/1/tags \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Groceries","type":"EXPENSE","color":"#FF5733","icon":"🛒"}'

# Get all tags
curl -X GET http://localhost:8080/api/users/1/tags \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get tag by ID
curl -X GET http://localhost:8080/api/users/1/tags/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Update tag
curl -X PUT http://localhost:8080/api/users/1/tags/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Supermarket","type":"EXPENSE","color":"#FF0000","icon":"🏪"}'

# Delete tag
curl -X DELETE http://localhost:8080/api/users/1/tags/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Transaction Operations
```bash
# Create transaction
curl -X POST http://localhost:8080/api/transactions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sourceId":1,"tagIds":[1,2],"amount":45.50,"title":"Weekly Groceries","description":"Supermarket shopping","date":"2024-01-15","type":"EXPENSE"}'

# Get all transactions
curl -X GET http://localhost:8080/api/transactions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get transaction by ID
curl -X GET http://localhost:8080/api/transactions/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Update transaction
curl -X PUT http://localhost:8080/api/transactions/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amount":50.00,"description":"Updated description"}'

# Delete transaction
curl -X DELETE http://localhost:8080/api/transactions/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Source Operations
```bash
# Create source
curl -X POST http://localhost:8080/api/sources \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Bank Debit Card","icon":"💳","color":"#3498DB"}'

# Get all sources
curl -X GET http://localhost:8080/api/sources \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get source by ID
curl -X GET http://localhost:8080/api/sources/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Update source
curl -X PUT http://localhost:8080/api/sources/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Primary Bank Card","icon":"💳","color":"#2980B9"}'

# Delete source
curl -X DELETE http://localhost:8080/api/sources/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Complex Query
```bash
# Get monthly spending report
curl -X GET "http://localhost:8080/api/reports/monthly-spending?month=2024-01" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Notes

1. **Authentication:** Most endpoints require a valid JWT token in the `Authorization: Bearer <token>` header. The token is obtained from the login endpoint.

2. **User ID:** For tag operations, the user ID is specified in the URL path (`/api/users/{userId}/tags`). For transactions and sources, the user ID is automatically extracted from the JWT token.

3. **Date Format:** Dates should be in ISO format: `YYYY-MM-DD` (e.g., `2024-01-15`).

4. **Month Format:** For the monthly spending report, use format: `YYYY-MM` (e.g., `2024-01`).

5. **Tag Types:** Valid values are `EXPENSE` or `INCOME`.

6. **Transaction Types:** Valid values are `EXPENSE` or `INCOME`.

7. **Multi-tag Support:** Transactions can have multiple tags. Provide an array of tag IDs in the `tagIds` field.

8. **Error Responses:** 
   - `400 Bad Request` - Invalid input data
   - `401 Unauthorized` - Missing or invalid token
   - `404 Not Found` - Resource not found
   - `204 No Content` - Successful deletion

