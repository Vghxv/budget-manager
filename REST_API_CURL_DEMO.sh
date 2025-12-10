#!/bin/bash

# REST API Demo using curl
# CRUD Operations for 3 Entities (Tag, Transaction, Source) + Complex Query
# 
# Usage: 
#   1. Make the script executable: chmod +x REST_API_CURL_DEMO.sh
#   2. Run: ./REST_API_CURL_DEMO.sh
#   3. Or copy individual commands as needed

BASE_URL="http://localhost:8080/api"
TOKEN=""
USER_ID=""

echo "=========================================="
echo "REST API Demo - curl Commands"
echo "=========================================="
echo ""

###############################################
### AUTHENTICATION (Prerequisites)
###############################################

echo "=== STEP 1: Register a new user ==="
echo ""
REGISTER_RESPONSE=$(curl -s -X POST "${BASE_URL}/users" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }')

echo "Register Response:"
echo "$REGISTER_RESPONSE" | jq '.' 2>/dev/null || echo "$REGISTER_RESPONSE"
echo ""

echo "=== STEP 2: Login and get JWT token ==="
echo ""
LOGIN_RESPONSE=$(curl -s -X POST "${BASE_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }')

echo "Login Response:"
echo "$LOGIN_RESPONSE" | jq '.' 2>/dev/null || echo "$LOGIN_RESPONSE"
echo ""

# Extract token and user ID from response (assuming JSON response with "token" and "user.id" fields)
TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token' 2>/dev/null)
USER_ID=$(echo "$LOGIN_RESPONSE" | jq -r '.user.id' 2>/dev/null)

# Fallback to grep if jq fails
if [ -z "$TOKEN" ]; then
  TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
fi
if [ -z "$USER_ID" ]; then
  USER_ID=$(echo "$LOGIN_RESPONSE" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
fi

if [ -z "$TOKEN" ]; then
  echo "ERROR: Could not extract token from login response."
  echo "Please manually set TOKEN variable with your JWT token."
  echo "Example: TOKEN='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'"
  exit 1
fi

echo "Token extracted: ${TOKEN:0:50}..."
echo "User ID: $USER_ID"
echo ""

###############################################
### ENTITY 1: TAG - CRUD Operations
###############################################

echo "=========================================="
echo "ENTITY 1: TAG - CRUD Operations"
echo "=========================================="
echo ""

echo "--- CREATE: Create a new tag ---"
TAG_CREATE_RESPONSE=$(curl -s -X POST "${BASE_URL}/users/${USER_ID}/tags" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Groceries",
    "type": "EXPENSE",
    "color": "#FF5733",
    "icon": "🛒"
  }')
echo "$TAG_CREATE_RESPONSE" | jq '.' 2>/dev/null || echo "$TAG_CREATE_RESPONSE"
echo ""

# Extract tag ID from the create response
TAG_ID=$(echo "$TAG_CREATE_RESPONSE" | jq -r '.id' 2>/dev/null)
if [ -z "$TAG_ID" ] || [ "$TAG_ID" = "null" ]; then
  # Fallback: try to extract from grep
  TAG_ID=$(echo "$TAG_CREATE_RESPONSE" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
fi

echo "--- CREATE: Create another tag (INCOME) ---"
TAG2_CREATE_RESPONSE=$(curl -s -X POST "${BASE_URL}/users/${USER_ID}/tags" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Salary",
    "type": "INCOME",
    "color": "#28A745",
    "icon": "💰"
  }')
echo "$TAG2_CREATE_RESPONSE" | jq '.' 2>/dev/null || echo "$TAG2_CREATE_RESPONSE"
echo ""

# Extract second tag ID
TAG2_ID=$(echo "$TAG2_CREATE_RESPONSE" | jq -r '.id' 2>/dev/null)
if [ -z "$TAG2_ID" ] || [ "$TAG2_ID" = "null" ]; then
  TAG2_ID=$(echo "$TAG2_CREATE_RESPONSE" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
fi

echo "--- READ: Get all tags for user ---"
curl -s -X GET "${BASE_URL}/users/${USER_ID}/tags" \
  -H "Authorization: Bearer ${TOKEN}" | jq '.' 2>/dev/null || cat
echo ""

echo "--- READ: Get tags filtered by type (EXPENSE) ---"
curl -s -X GET "${BASE_URL}/users/${USER_ID}/tags?type=EXPENSE" \
  -H "Authorization: Bearer ${TOKEN}" | jq '.' 2>/dev/null || cat
echo ""

if [ -n "$TAG_ID" ] && [ "$TAG_ID" != "null" ]; then
  echo "--- READ: Get tag by ID (tag ID = ${TAG_ID}) ---"
  curl -s -X GET "${BASE_URL}/users/${USER_ID}/tags/${TAG_ID}" \
    -H "Authorization: Bearer ${TOKEN}" | jq '.' 2>/dev/null || cat
  echo ""

  echo "--- UPDATE: Update tag with ID ${TAG_ID} ---"
  curl -s -X PUT "${BASE_URL}/users/${USER_ID}/tags/${TAG_ID}" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d '{
      "name": "Supermarket",
      "type": "EXPENSE",
      "color": "#FF0000",
      "icon": "🏪"
    }' | jq '.' 2>/dev/null || cat
  echo ""

  echo "--- DELETE: Delete tag with ID ${TAG_ID} (commented out to keep data for other operations) ---"
else
  echo "--- READ: Get tag by ID (could not extract tag ID from create response) ---"
  echo "Warning: Tag ID not extracted, skipping READ/UPDATE operations"
  echo ""

  echo "--- UPDATE: Update tag (skipped - tag ID not available) ---"
  echo ""

  echo "--- DELETE: Delete tag (skipped - tag ID not available) ---"
fi
# curl -s -X DELETE "${BASE_URL}/users/${USER_ID}/tags/1" \
#   -H "Authorization: Bearer ${TOKEN}" \
#   -w "\nHTTP Status: %{http_code}\n"
echo ""

###############################################
### ENTITY 3: SOURCE - CRUD Operations
###############################################

echo "=========================================="
echo "ENTITY 3: SOURCE - CRUD Operations"
echo "=========================================="
echo ""

echo "--- CREATE: Create a new money source ---"
SOURCE_CREATE_RESPONSE=$(curl -s -X POST "${BASE_URL}/sources" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bank Debit Card",
    "icon": "💳",
    "color": "#3498DB"
  }')
echo "$SOURCE_CREATE_RESPONSE" | jq '.' 2>/dev/null || echo "$SOURCE_CREATE_RESPONSE"
echo ""

# Extract source ID from the create response
SOURCE_ID=$(echo "$SOURCE_CREATE_RESPONSE" | jq -r '.id' 2>/dev/null)
if [ -z "$SOURCE_ID" ] || [ "$SOURCE_ID" = "null" ]; then
  SOURCE_ID=$(echo "$SOURCE_CREATE_RESPONSE" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
fi

echo "--- CREATE: Create another source ---"
curl -s -X POST "${BASE_URL}/sources" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Cash Wallet",
    "icon": "👛",
    "color": "#2ECC71"
  }' | jq '.' 2>/dev/null || cat
echo ""

echo "--- READ: Get all money sources for authenticated user ---"
curl -s -X GET "${BASE_URL}/sources" \
  -H "Authorization: Bearer ${TOKEN}" | jq '.' 2>/dev/null || cat
echo ""

if [ -n "$SOURCE_ID" ] && [ "$SOURCE_ID" != "null" ]; then
  echo "--- READ: Get source by ID (source ID = ${SOURCE_ID}) ---"
  curl -s -X GET "${BASE_URL}/sources/${SOURCE_ID}" \
    -H "Authorization: Bearer ${TOKEN}" | jq '.' 2>/dev/null || cat
  echo ""

  echo "--- UPDATE: Update source with ID ${SOURCE_ID} ---"
  curl -s -X PUT "${BASE_URL}/sources/${SOURCE_ID}" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d '{
      "name": "Primary Bank Card",
      "icon": "💳",
      "color": "#2980B9"
    }' | jq '.' 2>/dev/null || cat
  echo ""

  echo "--- DELETE: Delete source with ID ${SOURCE_ID} (commented out to keep data for transactions) ---"
else
  echo "--- READ: Get source by ID (could not extract source ID from create response) ---"
  echo "Warning: Source ID not extracted, skipping READ/UPDATE operations"
  echo ""

  echo "--- UPDATE: Update source (skipped - source ID not available) ---"
  echo ""

  echo "--- DELETE: Delete source (skipped - source ID not available) ---"
fi
# curl -s -X DELETE "${BASE_URL}/sources/1" \
#   -H "Authorization: Bearer ${TOKEN}" \
#   -w "\nHTTP Status: %{http_code}\n"
echo ""

###############################################
### ENTITY 2: TRANSACTION - CRUD Operations
###############################################

echo "=========================================="
echo "ENTITY 2: TRANSACTION - CRUD Operations"
echo "=========================================="
echo ""

echo "--- CREATE: Create a new transaction ---"
# Use extracted source ID and tag IDs if available, otherwise use defaults
if [ -n "$SOURCE_ID" ] && [ "$SOURCE_ID" != "null" ] && [ -n "$TAG_ID" ] && [ "$TAG_ID" != "null" ] && [ -n "$TAG2_ID" ] && [ "$TAG2_ID" != "null" ]; then
  TRANSACTION_CREATE_RESPONSE=$(curl -s -X POST "${BASE_URL}/transactions" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d "{
      \"sourceId\": ${SOURCE_ID},
      \"tagIds\": [${TAG_ID}, ${TAG2_ID}],
      \"amount\": 45.50,
      \"title\": \"Weekly Groceries\",
      \"description\": \"Supermarket shopping for the week\",
      \"date\": \"2024-01-15\",
      \"type\": \"EXPENSE\"
    }")
else
  echo "Warning: Using default IDs (sourceId=1, tagIds=[1,2]) - transaction may fail if these don't exist"
  TRANSACTION_CREATE_RESPONSE=$(curl -s -X POST "${BASE_URL}/transactions" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d '{
      "sourceId": 1,
      "tagIds": [1, 2],
      "amount": 45.50,
      "title": "Weekly Groceries",
      "description": "Supermarket shopping for the week",
      "date": "2024-01-15",
      "type": "EXPENSE"
    }')
fi
echo "$TRANSACTION_CREATE_RESPONSE" | jq '.' 2>/dev/null || echo "$TRANSACTION_CREATE_RESPONSE"
echo ""

# Extract transaction ID from the create response
TRANSACTION_ID=$(echo "$TRANSACTION_CREATE_RESPONSE" | jq -r '.id' 2>/dev/null)
if [ -z "$TRANSACTION_ID" ] || [ "$TRANSACTION_ID" = "null" ]; then
  TRANSACTION_ID=$(echo "$TRANSACTION_CREATE_RESPONSE" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
fi

echo "--- READ: Get all transactions for authenticated user ---"
curl -s -X GET "${BASE_URL}/transactions" \
  -H "Authorization: Bearer ${TOKEN}" | jq '.' 2>/dev/null || cat
echo ""

echo "--- READ: Get transactions filtered by date range ---"
curl -s -X GET "${BASE_URL}/transactions?startDate=2024-01-01&endDate=2024-01-31" \
  -H "Authorization: Bearer ${TOKEN}" | jq '.' 2>/dev/null || cat
echo ""

# Use extracted tag IDs for filtering if available
if [ -n "$TAG_ID" ] && [ "$TAG_ID" != "null" ] && [ -n "$TAG2_ID" ] && [ "$TAG2_ID" != "null" ]; then
  echo "--- READ: Get transactions filtered by tags (tag IDs = ${TAG_ID},${TAG2_ID}) ---"
  curl -s -X GET "${BASE_URL}/transactions?tagIds=${TAG_ID},${TAG2_ID}" \
    -H "Authorization: Bearer ${TOKEN}" | jq '.' 2>/dev/null || cat
else
  echo "--- READ: Get transactions filtered by tags (using default tag IDs = 1,2) ---"
  curl -s -X GET "${BASE_URL}/transactions?tagIds=1,2" \
    -H "Authorization: Bearer ${TOKEN}" | jq '.' 2>/dev/null || cat
fi
echo ""

if [ -n "$TRANSACTION_ID" ] && [ "$TRANSACTION_ID" != "null" ]; then
  echo "--- READ: Get transaction by ID (transaction ID = ${TRANSACTION_ID}) ---"
  curl -s -X GET "${BASE_URL}/transactions/${TRANSACTION_ID}" \
    -H "Authorization: Bearer ${TOKEN}" | jq '.' 2>/dev/null || cat
  echo ""

  echo "--- UPDATE: Update transaction with ID ${TRANSACTION_ID} ---"
  curl -s -X PUT "${BASE_URL}/transactions/${TRANSACTION_ID}" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d '{
      "amount": 50.00,
      "description": "Updated description - larger shopping trip"
    }' | jq '.' 2>/dev/null || cat
  echo ""

  echo "--- DELETE: Delete transaction with ID ${TRANSACTION_ID} (commented out to keep data for reports) ---"
else
  echo "--- READ: Get transaction by ID (could not extract transaction ID from create response) ---"
  echo "Warning: Transaction ID not extracted, skipping READ/UPDATE operations"
  echo ""

  echo "--- UPDATE: Update transaction (skipped - transaction ID not available) ---"
  echo ""

  echo "--- DELETE: Delete transaction (skipped - transaction ID not available) ---"
fi
# curl -s -X DELETE "${BASE_URL}/transactions/1" \
#   -H "Authorization: Bearer ${TOKEN}" \
#   -w "\nHTTP Status: %{http_code}\n"
echo ""

###############################################
### ADDITIONAL QUERY: Complex Monthly Spending Report
###############################################

echo "=========================================="
echo "ADDITIONAL QUERY: Monthly Spending Report"
echo "=========================================="
echo ""

echo "--- Complex Query: Get monthly spending report by tag and source ---"
echo "This query calculates total spending per tag and source for a user within a specific month."
echo "It handles multi-tag transactions and groups results by tag and source."
echo ""
curl -s -X GET "${BASE_URL}/reports/monthly-spending?month=2024-01" \
  -H "Authorization: Bearer ${TOKEN}" | jq '.' 2>/dev/null || cat
echo ""

echo "=========================================="
echo "Demo completed!"
echo "=========================================="

