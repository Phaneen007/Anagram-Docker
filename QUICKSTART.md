# Quick Start Guide - Anagram Game

## 🚀 Getting Started in 5 Minutes

### Step 1: Prerequisites
Make sure you have Docker and Docker Compose installed on your system.

**Check installation:**
```bash
docker --version
docker-compose --version
```

If not installed, visit: https://docs.docker.com/get-docker/

### Step 2: Get Your LLM API Key

You need an API key from one of these providers:
- **OpenRouter** (recommended): https://openrouter.ai/
- **OpenAI**: https://platform.openai.com/
- **Anthropic**: https://console.anthropic.com/

Free tier is usually sufficient for testing!

### Step 3: Configure

1. Edit the `.env` file:
```bash
nano .env  # or use any text editor
```

2. Add your API key:
```env
LLM_API_KEY=sk-or-v1-your-actual-key-here
```

3. Save and close

### Step 4: Deploy

Run the deployment script:
```bash
./deploy.sh
```

Or manually:
```bash
docker-compose up -d
```

### Step 5: Access

Open your browser:
- **Game**: http://localhost:3000
- **API**: http://localhost:3001

## 🎮 How to Play

1. **Register**: Enter your information
2. **Questionnaire**: Answer questions about your gaming experience  
3. **Game**: Solve 5 anagrams in 90 seconds
4. **Results**: View your score and performance

## 📊 Data Collection

After your 2-week study:

```bash
# Export all data
./export-data.sh

# Or manually
curl http://localhost:3001/api/analytics/export > data.json
docker cp anagram-backend:/data/anagram_game.db ./backup.db
```

## ⚙️ Customization

Edit `.env` to change:
- `NUM_RELATED_WORDS`: How many words related to topic (default: 3)
- `NUM_RANDOM_WORDS`: How many random words (default: 2)
- `TOTAL_GAME_TIME_SECONDS`: Game duration (default: 90)
- `LLM_MODEL`: Which AI model to use

Restart after changes:
```bash
docker-compose restart
```

## 🔧 Useful Commands

```bash
# View logs
docker-compose logs -f

# Stop everything
docker-compose down

# Restart services
docker-compose restart

# Check service status
docker-compose ps

# Access database
docker exec -it anagram-backend sh
cd /data
```

## 🌐 Production Deployment

### AWS EC2

1. Launch Ubuntu EC2 instance
2. Install Docker:
```bash
sudo apt update
sudo apt install -y docker.io docker-compose
sudo systemctl start docker
```

3. Upload project:
```bash
scp -r anagram-game ubuntu@your-ec2-ip:~/
```

4. SSH and deploy:
```bash
ssh ubuntu@your-ec2-ip
cd anagram-game
./deploy.sh
```

5. Configure security group: Allow ports 3000, 3001

### Custom Domain

Use nginx reverse proxy:

```bash
sudo apt install nginx
sudo nano /etc/nginx/sites-available/anagram
```

Add:
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
    }
    
    location /api {
        proxy_pass http://localhost:3001;
    }
}
```

Enable and restart:
```bash
sudo ln -s /etc/nginx/sites-available/anagram /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## ❓ Troubleshooting

**Problem**: "API key not set" warning
- **Solution**: Edit `.env` and add your actual API key

**Problem**: CORS errors
- **Solution**: Update `CORS_ORIGINS` in `.env` with your domain

**Problem**: Can't access at localhost:3000
- **Solution**: Check if services are running: `docker-compose ps`

**Problem**: Database not found
- **Solution**: `mkdir -p ./data && docker-compose restart`

## 📞 Support

- Check logs: `docker-compose logs backend`
- Verify config: `cat .env`
- Test API: `curl http://localhost:3001/api/health`
- Test frontend: `curl http://localhost:3000`

---

**Need help?** Check the full README.md for detailed documentation.
