#!/bin/bash

# This script creates all project files

BASE_DIR="/home/claude/anagram-game-final"
cd $BASE_DIR

echo "Creating all project files..."

# Root level files
cat > .gitignore << 'EOF'
node_modules/
dist/
build/
*.db
*.db-*
.env
.env.local
data/
*.log
.DS_Store
.vscode/
.idea/
EOF

cat > .dockerignore << 'EOF'
node_modules
dist
.git
.env
*.md
.vscode
.idea
*.db
data/
EOF

cat > .env.template << 'EOF'
# Server Configuration
PORT=3000
NODE_ENV=production

# Database Configuration  
DATABASE_PATH=./data/anagram_game.db

# LLM Configuration (REQUIRED)
LLM_API_URL=https://openrouter.ai/api/v1/chat/completions
LLM_MODEL=google/gemini-2.0-flash-exp
LLM_API_KEY=your_openrouter_api_key_here
LLM_TEMPERATURE=0.5
LLM_MAX_TOKENS=100

# Game Configuration
NUM_RELATED_WORDS=3
NUM_RANDOM_WORDS=2
TOTAL_WORDS=5
MIN_WORD_LENGTH=6
MAX_WORD_LENGTH=8
GAME_TIME_SECONDS=90
HINT_PENALTY=0.5

# CORS Configuration
CORS_ORIGIN=*
EOF

cat > README.md << 'EOF'
# Anagram Challenge - Research Study

Web-based anagram game for research data collection.

## Quick Start

```bash
cp .env.template .env
# Edit .env and add your LLM_API_KEY
docker-compose up -d
# Access at http://localhost:3000
```

## Download Research Data

```bash
# Download database
docker cp anagram-game:/app/data/anagram_game.db ./data.db

# Export as CSV
docker exec anagram-game sqlite3 -header -csv /app/data/anagram_game.db \
  "SELECT * FROM game_sessions;" > sessions.csv
```

## Environment Variables

All game parameters configurable in .env:
- NUM_RELATED_WORDS (default: 3)
- NUM_RANDOM_WORDS (default: 2)  
- GAME_TIME_SECONDS (default: 90)
- LLM_API_KEY (required)

See .env.template for all options.

## Documentation

- QUICKSTART.md - 5-minute setup guide
- DEPLOYMENT.md - Production deployment
- PROJECT_SUMMARY.md - Technical details
EOF

echo "Root files created ✓"

# Create backend files
cd $BASE_DIR/backend

cat > package.json << 'EOF'
{
  "name": "anagram-game-backend",
  "version": "1.0.0",
  "main": "dist/server.js",
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "better-sqlite3": "^9.2.2",
    "axios": "^1.6.2",
    "helmet": "^7.1.0",
    "compression": "^1.7.4"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/better-sqlite3": "^7.6.8",
    "@types/compression": "^1.7.5",
    "@types/node": "^20.10.6",
    "typescript": "^5.3.3",
    "ts-node": "^10.9.2",
    "ts-node-dev": "^2.0.0"
  }
}
EOF

cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
EOF

cat > .env.example << 'EOF'
PORT=3000
NODE_ENV=development
DATABASE_PATH=./data/anagram_game.db
LLM_API_KEY=your_key_here
EOF

echo "Backend config files created ✓"

echo "All files created successfully!"
echo "Next: Run tar to create archive"

