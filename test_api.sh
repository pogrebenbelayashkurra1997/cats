#!/bin/bash

# Test script for Cats API

BASE_URL="http://localhost:8000/api"

echo "=== Testing Cats API ==="

# Test health check
echo "1. Health check:"
curl -s "$BASE_URL/health/" | jq . || curl -s "$BASE_URL/health/"
echo -e "\n"

# Test registration
echo "2. User registration:"
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register/" \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass123"}')
echo "$REGISTER_RESPONSE"
echo -e "\n"

# Test login
echo "3. User login:"
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login/" \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass123"}')
echo "$LOGIN_RESPONSE"

# Extract token
ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"access":"[^"]*"' | cut -d'"' -f4)
echo "Access token: ${ACCESS_TOKEN:0:50}..."
echo -e "\n"

if [ -n "$ACCESS_TOKEN" ]; then
    # Test creating a cat
    echo "4. Creating a cat:"
    CREATE_CAT_RESPONSE=$(curl -s -X POST "$BASE_URL/cats/" \
      -H "Authorization: Bearer $ACCESS_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{"name":"Мурзик","age":3,"breed":"Персидская","hair_length":10}')
    echo "$CREATE_CAT_RESPONSE"
    echo -e "\n"

    # Test getting cats
    echo "5. Getting cats:"
    GET_CATS_RESPONSE=$(curl -s "$BASE_URL/cats/" \
      -H "Authorization: Bearer $ACCESS_TOKEN")
    echo "$GET_CATS_RESPONSE"
    echo -e "\n"

    # Test chat endpoints
    echo "6. Getting conversations:"
    CONVERSATIONS_RESPONSE=$(curl -s "$BASE_URL/chat/messages/conversations/" \
      -H "Authorization: Bearer $ACCESS_TOKEN")
    echo "$CONVERSATIONS_RESPONSE"
    echo -e "\n"
fi

echo "=== Tests completed ==="