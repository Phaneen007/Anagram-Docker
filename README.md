# Anagram Challenge - Research Study

A web-based anagram game application designed for research purposes to collect user performance data on word puzzle solving. Built with TypeScript, React, Node.js, and SQLite.

## Features

- **User Registration**: Demographic information collection
- **Questionnaire**: Gaming experience assessment
- **Anagram Game**: 90-second timed challenge with 5 anagrams (3 related to user's topic, 2 random)
- **Hint System**: Optional hints with point penalty
- **LLM Integration**: AI-generated words using OpenRouter API
- **Data Collection**: Comprehensive tracking of user interactions and performance
- **SQLite Database**: Embedded database for easy deployment and data export

## Quick Start with Docker

```bash
# 1. Clone repository
git clone <repository-url>
cd anagram-game

# 2. Configure environment
cp .env.template .env
# Edit .env and set your LLM_API_KEY

# 3. Build and run
docker-compose up -d

# 4. Access at http://localhost:3000
```

## Environment Variables

All game parameters can be customized in `.env`:

- `LLM_API_KEY` - **REQUIRED** - Your OpenRouter API key
- `NUM_RELATED_WORDS=3` - Words related to user's topic
- `NUM_RANDOM_WORDS=2` - Random unrelated words
- `GAME_TIME_SECONDS=90` - Game duration
- `MIN_WORD_LENGTH=6` - Minimum word length
- `MAX_WORD_LENGTH=8` - Maximum word length
- `HINT_PENALTY=0.5` - Point penalty for hints

See `.env.template` for all options.

## Database Access & Data Export

### Download Database from Docker

```bash
# Copy database file from container
docker cp anagram-game:/app/data/anagram_game.db ./anagram_game.db

# Export as CSV
docker exec anagram-game sqlite3 -header -csv /app/data/anagram_game.db \
  "SELECT * FROM game_sessions;" > sessions.csv
```

### Access Database Inside Container

```bash
# Enter container
docker exec -it anagram-game sh

# Open SQLite
sqlite3 /app/data/anagram_game.db

# Useful queries
SELECT COUNT(*) FROM users;
SELECT * FROM game_sessions WHERE session_completed = 1;
```

### Export Complete Dataset

```bash
# Create backup
docker exec anagram-game sqlite3 /app/data/anagram_game.db ".backup '/tmp/backup.db'"
docker cp anagram-game:/tmp/backup.db ./research-backup.db

# Or export as SQL dump
docker exec anagram-game sqlite3 /app/data/anagram_game.db ".dump" > database-dump.sql
```

## Deployment

### AWS EC2
1. Launch Ubuntu instance
2. Install Docker: `curl -fsSL https://get.docker.com -o get-docker.sh && sh get-docker.sh`
3. Clone repo and configure `.env`
4. Run `docker-compose up -d`

### Hostinger/VPS
Same steps as AWS EC2 above.

## API Endpoints

- `POST /api/users/register` - Register user
- `POST /api/questionnaire` - Save questionnaire
- `POST /api/game/start` - Start game
- `POST /api/game/guess` - Submit guess
- `POST /api/game/hint` - Get hint
- `POST /api/game/complete` - Complete session

## Database Schema

**Tables:**
- `users` - Demographics
- `user_questionnaire` - Experience data
- `game_sessions` - Game records
- `anagrams` - Individual attempts
- `session_events` - Event logging

Full schema in `/backend/src/database/index.ts`

## License

MIT
