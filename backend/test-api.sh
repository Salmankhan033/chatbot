#!/bin/bash

# Test script for backend API
# Usage: ./test-api.sh

echo "🧪 Testing Chatbot Backend API"
echo "================================"
echo ""

BASE_URL="http://localhost:3000"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test 1: Health Check
echo -e "${BLUE}Test 1: Health Check${NC}"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/health")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" -eq 200 ]; then
    echo -e "${GREEN}✓ Health check passed${NC}"
    echo "$body" | jq '.'
else
    echo -e "${RED}✗ Health check failed (HTTP $http_code)${NC}"
    exit 1
fi
echo ""

# Test 2: Create Session
echo -e "${BLUE}Test 2: Create Session${NC}"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/chat/session")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" -eq 200 ]; then
    echo -e "${GREEN}✓ Session created${NC}"
    SESSION_ID=$(echo "$body" | jq -r '.sessionId')
    echo "Session ID: $SESSION_ID"
else
    echo -e "${RED}✗ Session creation failed (HTTP $http_code)${NC}"
    exit 1
fi
echo ""

# Test 3: Send Message
echo -e "${BLUE}Test 3: Send Message${NC}"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/chat/message" \
  -H "Content-Type: application/json" \
  -d "{
    \"sessionId\": \"$SESSION_ID\",
    \"message\": \"Hello\",
    \"context\": {
      \"product\": null,
      \"issue\": null,
      \"urgency\": null,
      \"ticketId\": null,
      \"state\": \"greeting\"
    }
  }")

http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" -eq 200 ]; then
    echo -e "${GREEN}✓ Message sent successfully${NC}"
    echo "$body" | jq '.'
    latency=$(echo "$body" | jq -r '.latencyMs')
    echo -e "Latency: ${latency}ms"
else
    echo -e "${RED}✗ Message failed (HTTP $http_code)${NC}"
    echo "$body"
    exit 1
fi
echo ""

# Test 4: Full Conversation Flow
echo -e "${BLUE}Test 4: Full Conversation Flow${NC}"

messages=(
  "The mobile app"
  "It crashes when uploading photos"
  "High"
  "Yes"
)

context='{
  "product": null,
  "issue": null,
  "urgency": null,
  "ticketId": null,
  "state": "greeting"
}'

for msg in "${messages[@]}"; do
  echo -e "\n${BLUE}User: $msg${NC}"
  
  response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/chat/message" \
    -H "Content-Type: application/json" \
    -d "{
      \"sessionId\": \"$SESSION_ID\",
      \"message\": \"$msg\",
      \"context\": $context
    }")
  
  http_code=$(echo "$response" | tail -n1)
  body=$(echo "$response" | sed '$d')
  
  if [ "$http_code" -eq 200 ]; then
    reply=$(echo "$body" | jq -r '.reply')
    latency=$(echo "$body" | jq -r '.latencyMs')
    state=$(echo "$body" | jq -r '.context.state')
    
    echo -e "${GREEN}Assistant: $reply${NC}"
    echo -e "State: $state | Latency: ${latency}ms"
    
    # Update context for next message
    context=$(echo "$body" | jq -c '.context')
  else
    echo -e "${RED}✗ Message failed (HTTP $http_code)${NC}"
    echo "$body"
    exit 1
  fi
  
  sleep 1
done

echo ""
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}✓ All tests passed!${NC}"
echo -e "${GREEN}================================${NC}"
