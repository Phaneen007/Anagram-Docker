# Deployment Guide

## Quick Deployment with Docker

### Prerequisites
- Docker and Docker Compose installed
- OpenRouter API key (get one at https://openrouter.ai/)

### Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd anagram-game
   ```

2. **Configure environment variables**
   ```bash
   cp .env.template .env
   nano .env  # Edit and add your LLM_API_KEY
   ```

3. **Build and start the container**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - Open browser to `http://localhost:3000`
   - Or `http://your-server-ip:3000` for remote deployment

5. **Check logs**
   ```bash
   docker-compose logs -f
   ```

## Production Deployment

### AWS EC2

1. **Launch EC2 Instance**
   - AMI: Ubuntu 22.04 LTS
   - Instance Type: t3.micro or larger
   - Security Group: Allow inbound on port 3000 (or 80 with reverse proxy)

2. **Install Docker**
   ```bash
   ssh ubuntu@your-ec2-ip
   
   # Install Docker
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo usermod -aG docker $USER
   newgrp docker
   
   # Install Docker Compose
   sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
   sudo chmod +x /usr/local/bin/docker-compose
   ```

3. **Deploy Application**
   ```bash
   git clone <repository-url>
   cd anagram-game
   cp .env.template .env
   nano .env  # Add your configuration
   docker-compose up -d
   ```

4. **Optional: Setup Nginx Reverse Proxy**
   ```bash
   sudo apt install nginx
   sudo nano /etc/nginx/sites-available/anagram-game
   ```
   
   Add this configuration:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   
   Enable and restart:
   ```bash
   sudo ln -s /etc/nginx/sites-available/anagram-game /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

### Hostinger VPS / Other Providers

Same steps as AWS EC2:
1. SSH into your VPS
2. Install Docker and Docker Compose
3. Clone repository
4. Configure `.env`
5. Run `docker-compose up -d`

## Data Management

### Download Database

```bash
# Method 1: Direct copy
docker cp anagram-game:/app/data/anagram_game.db ./anagram_game.db

# Method 2: Create backup first
docker exec anagram-game sqlite3 /app/data/anagram_game.db ".backup '/tmp/backup.db'"
docker cp anagram-game:/tmp/backup.db ./backup.db
```

### Export as CSV

```bash
# Export all tables
docker exec anagram-game sh -c '
  sqlite3 /app/data/anagram_game.db <<EOF
.headers on
.mode csv
.output /tmp/users.csv
SELECT * FROM users;
.output /tmp/sessions.csv
SELECT * FROM game_sessions;
.output /tmp/anagrams.csv
SELECT * FROM anagrams;
.output /tmp/questionnaire.csv
SELECT * FROM user_questionnaire;
EOF
'

# Copy to host
docker cp anagram-game:/tmp/users.csv ./
docker cp anagram-game:/tmp/sessions.csv ./
docker cp anagram-game:/tmp/anagrams.csv ./
docker cp anagram-game:/tmp/questionnaire.csv ./
```

### Backup Database Regularly

Create a cron job:
```bash
crontab -e
```

Add:
```
0 0 * * * docker exec anagram-game sqlite3 /app/data/anagram_game.db ".backup '/app/data/backup-$(date +\%Y\%m\%d).db'"
```

## Environment Variables

### Required
- `LLM_API_KEY` - Your OpenRouter API key

### Game Configuration
- `NUM_RELATED_WORDS` (default: 3)
- `NUM_RANDOM_WORDS` (default: 2)
- `TOTAL_WORDS` (default: 5)
- `MIN_WORD_LENGTH` (default: 6)
- `MAX_WORD_LENGTH` (default: 8)
- `GAME_TIME_SECONDS` (default: 90)
- `HINT_PENALTY` (default: 0.5)

### LLM Configuration
- `LLM_API_URL` (default: OpenRouter endpoint)
- `LLM_MODEL` (default: google/gemini-2.0-flash-exp)
- `LLM_TEMPERATURE` (default: 0.5)
- `LLM_MAX_TOKENS` (default: 100)

## Troubleshooting

### Container won't start
```bash
# Check logs
docker-compose logs

# Check if port is in use
sudo lsof -i :3000

# Rebuild
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### Database issues
```bash
# Check database file exists
docker exec anagram-game ls -la /app/data/

# Check permissions
docker exec anagram-game ls -la /app/data/anagram_game.db

# Reset database (WARNING: deletes all data)
docker-compose down
docker volume rm anagram-game_anagram-data
docker-compose up -d
```

### LLM not working
- Check API key is correct in `.env`
- Check API limits/quota
- Application will fallback to mock words if LLM fails

## Monitoring

### View logs
```bash
docker-compose logs -f
```

### Check container status
```bash
docker-compose ps
```

### Check health
```bash
curl http://localhost:3000/api/health
```

## Updating

```bash
git pull
docker-compose down
docker-compose build
docker-compose up -d
```

## Stopping the Application

```bash
# Stop but keep data
docker-compose down

# Stop and remove all data (WARNING)
docker-compose down -v
```
