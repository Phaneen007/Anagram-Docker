#!/bin/bash

# Data Export Script for Anagram Game
# Exports database and JSON data after study completion

set -e

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
EXPORT_DIR="./exports/${TIMESTAMP}"

echo "=================================="
echo "Anagram Game - Data Export"
echo "=================================="
echo ""

# Create export directory
mkdir -p "$EXPORT_DIR"

echo "Exporting data to: $EXPORT_DIR"
echo ""

# Export database file
echo "📦 Exporting SQLite database..."
docker cp anagram-backend:/data/anagram_game.db "${EXPORT_DIR}/anagram_game.db"
echo "✅ Database exported: ${EXPORT_DIR}/anagram_game.db"

# Export JSON data via API
echo ""
echo "📦 Exporting JSON data via API..."
curl -s http://localhost:3001/api/analytics/export > "${EXPORT_DIR}/game_data.json"
echo "✅ JSON data exported: ${EXPORT_DIR}/game_data.json"

# Generate summary statistics
echo ""
echo "📊 Generating summary statistics..."

TOTAL_USERS=$(curl -s http://localhost:3001/api/analytics/export | jq '.users | length')
TOTAL_SESSIONS=$(curl -s http://localhost:3001/api/analytics/export | jq '.sessions | length')
TOTAL_ANAGRAMS=$(curl -s http://localhost:3001/api/analytics/export | jq '.anagrams | length')

cat > "${EXPORT_DIR}/summary.txt" << EOF
Anagram Game Study - Data Export Summary
Generated: $(date)

Statistics:
-----------
Total Users: ${TOTAL_USERS}
Total Sessions: ${TOTAL_SESSIONS}
Total Anagram Attempts: ${TOTAL_ANAGRAMS}

Files Exported:
--------------
1. anagram_game.db - SQLite database (all tables)
2. game_data.json - Complete data export in JSON format
3. summary.txt - This summary file

Database Tables:
---------------
- users: User demographic information
- user_questionnaire: Gaming experience responses  
- game_sessions: Game session metadata
- anagrams: Individual anagram attempts
- session_events: Event tracking logs
- similarity_scores: String similarity metrics

To analyze the database:
----------------------
sqlite3 anagram_game.db

Example queries:
- SELECT COUNT(*) FROM users;
- SELECT * FROM game_sessions WHERE session_completed = 1;
- SELECT AVG(total_score) FROM game_sessions;
- SELECT original_word, COUNT(*) as attempts, 
  SUM(is_correct) as correct 
  FROM anagrams 
  GROUP BY original_word;

Notes:
------
- All timestamps are in ISO 8601 format (UTC)
- Boolean values stored as 0/1
- All data is anonymized (no PII beyond what users provided)
EOF

echo "✅ Summary generated: ${EXPORT_DIR}/summary.txt"

# Create compressed archive
echo ""
echo "📦 Creating compressed archive..."
cd exports
tar -czf "${TIMESTAMP}.tar.gz" "$TIMESTAMP"
cd ..
echo "✅ Archive created: exports/${TIMESTAMP}.tar.gz"

# Display summary
echo ""
echo "=================================="
echo "✅ Export Complete!"
echo "=================================="
echo ""
echo "Summary:"
echo "  Total Users: ${TOTAL_USERS}"
echo "  Total Sessions: ${TOTAL_SESSIONS}"
echo "  Total Anagrams: ${TOTAL_ANAGRAMS}"
echo ""
echo "Files:"
echo "  Directory:  ${EXPORT_DIR}"
echo "  Archive:    exports/${TIMESTAMP}.tar.gz"
echo ""
echo "To download the archive:"
echo "  scp user@server:$(pwd)/exports/${TIMESTAMP}.tar.gz ./"
echo ""
echo "=================================="
