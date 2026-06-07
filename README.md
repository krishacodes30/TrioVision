# 🚀 HyperReview AI
<img width="1118" height="1600" alt="WhatsApp Image 2026-06-07 at 20 36 50" src="[https://github.com/user-attachments/assets/fa1506bc-5d34-466d-b3c6-14804d2bfb2a](https://github.com/krishacodes30/TrioVision/blob/main/Full_Architecture_Diagram.png)" />


video =https://youtu.be/l7C3MihhA_Y

**AI-powered code review agent that learns from your team's coding standards and improves over time.**

HyperReview AI uses multiple AI agents to review pull requests and learns which suggestions your team accepts, rejects, or modifies. Over time, it becomes smarter and more aligned with your team's coding practices.

![Python](https://img.shields.io/badge/Frontend-Python%20%2B%20Streamlit-3776ab?logo=python)
![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?logo=node.js)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

### 🤖 Multi-Agent Code Review
- **Security Agent** - Detects authentication, authorization, and data protection issues
- **Architecture Agent** - Enforces design patterns and architectural principles
- **Performance Agent** - Identifies performance bottlenecks and optimization opportunities
- **Style Agent** - Ensures code quality and style consistency

### 📚 Learning from Feedback
- **Accept** → Increases rule confidence for future reviews
- **Reject** → Decreases confidence, removes false positives
- **Modify** → Creates new rule candidates based on custom feedback

### 🧠 Memory Integration
- **Hindsight Cloud** - Persistent cloud memory for team standards (optional)
- **Local Storage** - Built-in fallback that works offline
- **Intelligent Retrieval** - Finds most relevant past decisions for current code

### 📊 Dashboard Analytics
- Total reviews analyzed
- Rules learned over time
- Confidence trends
- Team coding DNA snapshot

### 💾 Works Everywhere
- ✅ Local development (no setup)
- ✅ Without external APIs (hardcoded fallbacks)
- ✅ With Hindsight Cloud (persistent memory)
- ✅ With Supabase (production database)

---

## 🚀 Quick Start

### Prerequisites
- **Backend**: Node.js 16+
- **Frontend**: Python 3.9+
- **Optional**: Git, Docker

### Installation

#### 1. Clone Repository
```bash
git clone https://github.com/krishacodes30/hyper_review.git
cd hyper_review
```

#### 2. Backend Setup (Node.js)
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

**Backend runs on**: `http://localhost:5000/api`

#### 3. Frontend Setup (Python)
```bash
cd frontend
pip install -r requirements.txt
cp .env.example .env
streamlit run app.py
```

**Frontend opens in browser**: `http://localhost:8501`

---

## 📖 How It Works

### 1️⃣ User Submits Code
Open **Review PR** page and submit code or PR diff:
```typescript
export class CreateUserDto {
  username: string
  email: string
}
```

### 2️⃣ System Reviews with Context
- Retrieves relevant past decisions (memories)
- Runs 4 agents in parallel
- Ranks suggestions by severity × confidence
- Returns top 5 suggestions

### 3️⃣ User Reviews Suggestions
Each suggestion shows:
- Issue and explanation
- Suggested fix
- Which team standard it relates to
- Memory context used

### 4️⃣ User Gives Feedback
- **✅ Accept** → Rule confidence increases (e.g., 88% → 92%)
- **❌ Reject** → Rule confidence decreases
- **✏️ Modify** → Creates new rule based on feedback

### 5️⃣ System Learns
- Updates confidence scores
- Stores feedback in memory
- Next time similar code appears, suggestions are smarter!

**Result**: After 10-15 reviews, suggestions match your team's actual standards 🎯

---

## 🏗️ Architecture

```
┌─────────────────────────────────────┐
│    Frontend (Streamlit/Python)      │
│  • Dashboard  • Review PR            │
│  • Memory Explorer  • Analytics      │
└────────────────┬────────────────────┘
                 │ HTTP/REST
                 ▼
┌─────────────────────────────────────┐
│    Backend (Node.js/Express)        │
│  • API Server  • Agents  • Routes   │
└────────────────┬────────────────────┘
                 │
    ┌────────────┼────────────┐
    ▼            ▼            ▼
 [Groq]    [Hindsight]   [In-Memory]
 LLM API   Cloud Memory   Store
```

### Backend Services
- **Review Agent** - Core review logic
- **Memory Agent** - Retrieves team standards
- **Feedback Agent** - Learns from user actions
- **Orchestrator** - Coordinates all agents
- **Verification Engine** - Validates suggestions

### Frontend Pages
- **Dashboard** - Overview & metrics
- **Review PR** - Main feature
- **Team DNA** - Learned patterns
- **Memory Explorer** - Browse all memories
- **Analytics** - Performance tracking

For complete technical documentation, see [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## ⚙️ Configuration

### Backend `.env` File
```env
# Server
PORT=5000

# Optional: Groq LLM (for better AI suggestions)
GROQ_API_KEY=gsk_your_groq_key
GROQ_MODEL=qwen/qwen3-32b

# Optional: Hindsight Cloud (for persistent memory)
HINDSIGHT_BASE_URL=https://api.hindsight.vectorize.io
HINDSIGHT_API_KEY=hsk_your_hindsight_key
HINDSIGHT_BANK_ID=hyperreview-ai

# Optional: Supabase (for production database)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_supabase_key
```

### Frontend `.env` File
```env
BACKEND_API_URL=http://localhost:5000/api
```

---

## 🔌 Optional: Hindsight Cloud Memory

HyperReview AI includes **Hindsight** integration for persistent cloud memory.

### Setup Hindsight
1. Go to [hindsight.vectorize.io](https://hindsight.vectorize.io)
2. Create account and get API key
3. Create a bank (e.g., `hyperreview-ai`)
4. Add to `backend/.env`:
   ```env
   HINDSIGHT_API_KEY=hsk_xxx
   HINDSIGHT_BANK_ID=hyperreview-ai
   ```

### Seed Demo Memories
1. In Streamlit, open **Memory Explorer**
2. Click **Seed Hindsight Demo Memories**
3. Memories are now searchable in reviews

---

## 🔌 Optional: Groq LLM Integration

For AI-powered suggestions (instead of hardcoded patterns):

1. Get free Groq API key: [console.groq.com](https://console.groq.com)
2. Add to `backend/.env`:
   ```env
   GROQ_API_KEY=gsk_xxx
   GROQ_MODEL=qwen/qwen3-32b
   ```
3. Restart backend: `npm run dev`
4. Next review uses AI instead of patterns

---

## 📊 Database Options

### Local In-Memory (Default ✅)
- No setup needed
- Works offline
- Data resets on restart
- Perfect for demos and development

### Hindsight Cloud (Optional)
- Persistent memory across restarts
- Multi-team support
- Shared team knowledge base
- See "Optional: Hindsight Cloud Memory" above

### Supabase (Optional Production)
```bash
cd backend/src/db
# Run schema.sql in Supabase SQL editor
```

Creates tables: `reviews`, `suggestions`, `feedback`, `team_rules`, `memories`

---

## 🧪 Running Tests

### Test the Review Flow
```bash
cd backend
node test-hyperreview.js
```

### Manual Testing with Curl
```bash
# Submit code for review
curl -X POST http://localhost:5000/api/reviews \
  -H "Content-Type: application/json" \
  -d '{
    "repository": "TrioVision API",
    "diff": "export class CreateUserDto { username: string }"
  }'

# Get all reviews
curl http://localhost:5000/api/reviews

# Send feedback (accept suggestion)
curl -X POST http://localhost:5000/api/reviews/{reviewId}/feedback \
  -H "Content-Type: application/json" \
  -d '{
    "suggestion_id": "{suggestionId}",
    "action": "accept"
  }'
```

---

## 📚 API Endpoints

### Reviews
- `POST /api/reviews` - Submit code for review
- `GET /api/reviews` - Get all reviews
- `POST /api/reviews/{id}/feedback` - Send feedback

### Memory
- `GET /api/memory` - List all team rules
- `GET /api/memory/status` - Check memory provider
- `POST /api/memory/search` - Search memories by code
- `POST /api/memory/seed` - Seed Hindsight demo data

### Analytics
- `GET /api/analytics` - Get metrics and trends
- `GET /api/analytics/team-dna` - Get learned team patterns

### Compare
- `POST /api/compare` - Compare code changes

### Health
- `GET /api/health` - Server health check

---

## 🎯 How Confidence Improves

The system learns through a **confidence score** (0-100%):

```
Initial rule: 50% confidence
├─ User rejects → 0% confidence
├─ User accepts → 50% confidence  
├─ User accepts → 66% confidence
├─ User accepts → 75% confidence
└─ After 16 accepts, 1 reject → 94% confidence ✅

Next time similar code appears:
  • Rule with 94% shows up first
  • Gets higher relevance score
  • More likely to be accepted
```

### Confidence Calculation
```
confidence = (accepted / (accepted + rejected)) × 100

Example:
  Accepted: 16
  Rejected: 1
  Confidence = 16 / 17 × 100 = 94%
```

---

## 🎓 Learning Paths

### For Beginners
1. Read this README (you are here)
2. Follow [ARCHITECTURE.md](./ARCHITECTURE.md) for deep dive
3. Run locally without APIs first
4. Explore Streamlit pages to see the system in action

### For Backend Developers
1. Start with [backend/src/server.js](./backend/src/server.js)
2. Understand routes in [backend/src/routes/](./backend/src/routes/)
3. Explore agents in [backend/src/agents/](./backend/src/agents/)
4. Study [backend/src/services/hindsight.js](./backend/src/services/hindsight.js) for memory

### For Frontend Developers
1. Start with [frontend/app.py](./frontend/app.py)
2. Review pages in [frontend/pages/](./frontend/pages/)
3. Check [frontend/services/api.py](./frontend/services/api.py) for backend calls

### To Add New Features
1. **New review rule** → Edit [backend/src/services/store.js](./backend/src/services/store.js)
2. **New agent** → Create file in [backend/src/agents/](./backend/src/agents/)
3. **New frontend page** → Create in [frontend/pages/](./frontend/pages/)

---

## 🚀 Deployment

### Docker (Coming Soon)
```bash
# Build and run with Docker Compose
docker-compose up
```

### Cloud Deployment
- **Vercel** (Frontend): Deploy `frontend/` folder
- **Render/Railway** (Backend): Deploy `backend/` folder
- **Supabase** (Database): Use PostgreSQL tables
- **Hindsight Cloud**: Managed cloud memory

---

## 🤝 Contributing

Contributions welcome! 

1. Fork the repository
2. Create feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'Add your feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Open Pull Request

---

## 📝 License

MIT License - see [LICENSE](./LICENSE) for details

---

## 🆘 Troubleshooting

### Backend won't start
```bash
# Check Node.js version
node --version  # Should be 16+

# Clear node_modules and reinstall
rm -rf backend/node_modules
cd backend && npm install
npm run dev
```

### Frontend won't load
```bash
# Check Python version
python --version  # Should be 3.9+

# Clear virtual environment and reinstall
pip install --upgrade pip
pip install -r requirements.txt
streamlit run app.py
```

### Backend connection error
```bash
# Verify backend is running
curl http://localhost:5000/api/health

# Check firewall/ports
netstat -an | grep 5000
```

### Memory not working
- Without `HINDSIGHT_API_KEY`: Uses local fallback ✅
- With key but errors: Check API key validity
- In Memory Explorer: Click "Seed Hindsight Demo Memories"

---

## 📞 Support

- 📖 [Full Architecture Documentation](./ARCHITECTURE.md)
- 🐛 [GitHub Issues](https://github.com/krishacodes30/hyper_review/issues)
- 💬 Questions? Open a discussion

---

## 🎉 Demo Flow

### Quick 5-Minute Demo
1. Start backend: `npm run dev`
2. Start frontend: `streamlit run app.py`
3. Go to **Review PR** page
4. Paste the sample code (CreateUserDto)
5. Click **Run Review**
6. Click **Accept** on a suggestion
7. See confidence increase in **Memory Explorer**
8. Submit similar code again → Suggestions improved! ✨

---

## 🙏 Acknowledgments

Built with:
- **Streamlit** - Frontend framework
- **Express.js** - Backend API
- **Groq** - AI LLM
- **Hindsight** - Cloud memory
- **Supabase** - Optional database

---

**Made with ❤️ for better code reviews**

⭐ Star us on GitHub if you find this useful!
