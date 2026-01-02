#!/bin/bash

# Anagram Game Deployment Script
# This script helps set up and deploy the application

set -e

echo "=================================="
echo "Anagram Game - Deployment Script"
echo "=================================="
echo ""

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "Checking prerequisites..."

if ! command_exists docker; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "   Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

if ! command_exists docker-compose; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    echo "   Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker is installed"
echo "✅ Docker Compose is installed"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cat > .env << 'EOF'
# LLM Configuration
LLM_API_URL=https://openrouter.ai/api/v1/chat/completions
LLM_MODEL=google/gemini-2.5-flash
LLM_API_KEY=your_api_key_here

# Game Configuration
NUM_RELATED_WORDS=3
NUM_RANDOM_WORDS=2
TOTAL_GAME_TIME_SECONDS=90
MIN_WORD_LENGTH=6
MAX_WORD_LENGTH=8

# Data Storage
DATA_PATH=./data
EOF
    echo "✅ Created .env file"
    echo ""
    echo "⚠️  IMPORTANT: Please edit .env and add your LLM_API_KEY"
    echo ""
    read -p "Press Enter after you've updated the .env file..."
fi

# Check if API key is set
API_KEY=$(grep "LLM_API_KEY=" .env | cut -d '=' -f2)
if [ "$API_KEY" = "your_api_key_here" ] || [ -z "$API_KEY" ]; then
    echo "⚠️  LLM_API_KEY is not set in .env file"
    echo ""
    read -p "Do you want to continue anyway? (y/n): " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Please edit .env file and add your API key, then run this script again."
        exit 1
    fi
    echo "⚠️  Warning: Application will use mock words without a valid API key"
fi

# Create data directory
echo "Creating data directory..."
mkdir -p ./data
chmod 755 ./data
echo "✅ Data directory created"
echo ""

# Build and start services
echo "Building and starting services..."
echo "This may take a few minutes on first run..."
echo ""

docker-compose build
docker-compose up -d

echo ""
echo "=================================="
echo "✅ Deployment Complete!"
echo "=================================="
echo ""
echo "Services:"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:3001"
echo ""
echo "Useful commands:"
echo "  View logs:        docker-compose logs -f"
echo "  Stop services:    docker-compose down"
echo "  Restart:          docker-compose restart"
echo "  Export data:      curl http://localhost:3001/api/analytics/export > data.json"
echo ""
echo "Database location: ./data/anagram_game.db"
echo ""
echo "To access the database:"
echo "  docker cp anagram-backend:/data/anagram_game.db ./anagram_game.db"
echo ""
echo "=================================="

# Wait a bit and check health
echo ""
echo "Checking service health..."
sleep 5

if curl -s http://localhost:3001/api/health > /dev/null 2>&1; then
    echo "✅ Backend is healthy"
else
    echo "⚠️  Backend health check failed. Check logs with: docker-compose logs backend"
fi

if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend is accessible"
else
    echo "⚠️  Frontend not accessible yet. It may still be starting up."
fi

echo ""
echo "🎉 Your Anagram Game is ready!"
echo "   Open http://localhost:3000 in your browser"
echo ""
