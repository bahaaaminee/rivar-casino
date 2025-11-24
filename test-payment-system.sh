#!/bin/bash

# Get token
echo "🔐 Getting authentication token..."
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "real@rivar.com", "password": "password123"}' | \
  grep -o '"token":"[^"]*"' | cut -d'"' -f4)

echo "Token: $TOKEN"
echo ""

# Check initial balance
echo "💰 Checking initial balance..."
curl -s http://localhost:5000/api/payment/balance \
  -H "Authorization: Bearer $TOKEN" | jq '.data'
echo ""

# Make deposit
echo "💳 Making deposit..."
curl -s -X POST http://localhost:5000/api/payment/deposit \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amount": 1000, "description": "Test deposit"}' | jq '.data'
echo ""

# Check new balance
echo "💰 Checking new balance..."
curl -s http://localhost:5000/api/payment/balance \
  -H "Authorization: Bearer $TOKEN" | jq '.data'
echo ""

# Check transactions
echo "📊 Checking transactions..."
curl -s http://localhost:5000/api/payment/transactions \
  -H "Authorization: Bearer $TOKEN" | jq '.data.transactions[0:3]'
echo ""

echo "🎮 Now play some games in browser console, then run this again to see transactions!"
