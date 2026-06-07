# HyperReview AI - Complete Architecture Guide

## 🎯 Project Overview

**HyperReview AI** is an AI-powered code review system that learns from your team's feedback over time. It uses multiple AI agents to review code and improves its suggestions based on what your team accepts, rejects, or modifies.

### Key Innovation: Learning from Feedback
- When you accept a suggestion → system gets more confident that this is a team standard
- When you reject a suggestion → system learns this isn't your team's style
- When you modify a suggestion → system creates new rules for future reviews

---

## 📐 Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    USER (Frontend)                          │
│              Streamlit Web Interface (Python)               │
│  • Review PR page  • Memory Explorer  • Analytics Dashboard │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP Requests
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  BACKEND API (Node.js)                      │
│              Express Server + AI Agents                     │
│  • Orchestrator  • Security Agent  • Architecture Agent     │
│  • Performance   • Style Agent     • Feedback Learning      │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
    ┌────────┐     ┌──────────┐    ┌────────────┐
    │ Groq   │     │Hindsight │    │ In-Memory  │
    │ LLM    │     │ Memory   │    │   Store    │
    │ API    │     │ Cloud    │    │ (Fallback) │
    └────────┘     └──────────┘    └────────────┘
```

---

## 🚀 How to Run the Project

### Start Backend (Node.js)
```bash
cd backend
npm install
npm run dev
```
- Runs on: `http://localhost:5000/api`
- **Entry point**: [backend/src/server.js](backend/src/server.js)

### Start Frontend (Python/Streamlit)
```bash
cd frontend
pip install -r requirements.txt
streamlit run app.py
```
- Opens browser: `http://localhost:8501`
- **Entry point**: [frontend/app.py](frontend/app.py)

---

## 📁 Project Structure Explained

### Backend Structure
```
backend/
├── package.json              # Node.js dependencies
├── src/
│   ├── server.js            # Express server - STARTS HERE
│   ├── agents/              # AI Review Agents
│   │   ├── orchestrator.js      # Coordinates all agents
│   │   ├── reviewAgent.js       # Main code review logic
│   │   ├── feedbackAgent.js     # Learns from user feedback
│   │   ├── memoryAgent.js       # Retrieves relevant memories
│   │   ├── securityAgent.js     # Security checks
│   │   ├── architectureAgent.js # Architecture patterns
│   │   ├── performanceAgent.js  # Performance issues
│   │   └── styleAgent.js        # Code style issues
│   ├── services/            # Core Services
│   │   ├── store.js         # In-memory data storage
│   │   ├── hindsight.js     # Memory retrieval (Hindsight Cloud)
│   │   ├── groq.js          # LLM API calls (Groq)
│   │   ├── compareService.js # Code comparison logic
│   │   ├── verificationEngine.js # Validates suggestions
│   │   └── supabase.js       # Optional database config
│   ├── routes/              # API Endpoints
│   │   ├── review.routes.js    # POST /api/reviews
│   │   ├── memory.routes.js    # GET /api/memory
│   │   ├── analytics.routes.js # GET /api/analytics
│   │   └── compare.routes.js   # POST /api/compare
│   ├── controllers/         # Business logic (empty - logic in routes)
│   └── db/
│       └── schema.sql       # Optional Supabase tables

frontend/
├── app.py                   # Main dashboard - STARTS HERE
├── requirements.txt         # Python dependencies
├── pages/
│   ├── 1_Review_PR.py       # Submit code for review
│   ├── 2_Team_DNA.py        # View learned team patterns
│   ├── 3_Memory_Explorer.py # Browse all memories
│   ├── 4_Analytics.py       # Review metrics
│   ├── 5_Demo_Script.py     # Pre-loaded demo
│   └── 6_Live_Simulator.py  # Simulate feedback loops
└── services/
    └── api.py              # API calls to backend
```

---

## 🔄 Complete Code Flow (Step-by-Step)

### **Step 1: User Submits Code for Review**

**Where**: Frontend [pages/1_Review_PR.py](frontend/pages/1_Review_PR.py)

```python
# User enters:
# Repository: "TrioVision API"
# Code snippet: "export class CreateUserDto { username:string }"

# Clicks "Run Review" button
result = run_review(repository, diff)
```

**API Call**:
```
POST /api/reviews
Body: {
  "repository": "TrioVision API",
  "diff": "export class CreateUserDto { username:string }"
}
```

---

### **Step 2: Backend Route Receives Request**

**Where**: Backend [routes/review.routes.js](backend/src/routes/review.routes.js)

```javascript
router.post('/', async (req, res) => {
    const { repository, diff } = req.body;
    
    // Step 2a: Retrieve relevant memories
    const memories = await findRelevantMemories({ repository, diff });
    
    // Step 2b: Generate review suggestions
    const review = await reviewCode({ repository, diff, memories });
    
    // Step 2c: Save review to store
    addReview(review);
    
    // Return suggestions to frontend
    return res.status(201).json({ success: true, review });
});
```

---

### **Step 3: Memory Retrieval**

**Where**: Backend [agents/memoryAgent.js](backend/src/agents/memoryAgent.js) → [services/hindsight.js](backend/src/services/hindsight.js)

**Function**: `findRelevantMemories()`

The system looks for relevant memories from **two sources**:

#### **Option A: Hindsight Cloud (if configured)**
```javascript
// If HINDSIGHT_API_KEY is set:
// 1. Send code snippet to Hindsight Cloud
// 2. Hindsight returns previously accepted/rejected suggestions
// 3. Filter to top 5 most relevant

Example Memory Retrieved:
{
  id: "rule-dto-validation",
  title: "Always validate DTO fields",
  category: "Validation",
  confidence: 88,  // ← Gets stronger with acceptance
  accepted: 15,    // Team accepted this 15 times
  rejected: 1
}
```

#### **Option B: Local Fallback (if Hindsight not configured)**
```javascript
// Without Hindsight API key, uses local in-memory store
// Scores rules based on:
// 1. Keyword matching (dto, validation, etc.)
// 2. Rule confidence level
// 3. Frequency of acceptance

// Returns same structure as Hindsight
```

**Scoring Algorithm** (in [hindsight.js](backend/src/services/hindsight.js)):
```javascript
function scoreRule(rule, text) {
    // Keyword matching (e.g., "dto", "username") × 12 points
    // Title relevance × 8 points
    // Confidence score ÷ 5
    // Acceptance frequency × 1.2
    
    // Returns: 0-100 relevance score
}
```

**Result**: Array of relevant memories sorted by relevance
```javascript
[
  { title: "Always validate DTO fields", relevance: 95, source: "hindsight" },
  { title: "Protect private routes with JWT guards", relevance: 82, source: "local" }
]
```

---

### **Step 4: Code Review Generation**

**Where**: Backend [agents/reviewAgent.js](backend/src/agents/reviewAgent.js)

**Function**: `reviewCode()`

Two approaches, depending on configuration:

#### **Approach A: AI-Powered Review (with Groq API)**
If `GROQ_API_KEY` is set:

```javascript
const prompt = `
  You are a senior software engineer reviewing a PR.
  Use the current diff, team coding standards, and previously accepted patterns.
  Return JSON with suggestions array.
`;

const aiResult = await askGroq([
  { role: "system", content: prompt },
  {
    role: "user",
    content: {
      repository,
      diff,
      memories  // ← Context from Step 3
    }
  }
]);
```

**Groq Service** [services/groq.js](backend/src/services/groq.js):
- Calls Groq API: `https://api.groq.com/openai/v1/chat/completions`
- Model: `qwen/qwen3-32b` (fast, cheap LLM)
- Temperature: 0.2 (consistent, not random)
- Response Format: JSON

---

#### **Approach B: Fallback Review (without API keys)**
If Groq API fails or not configured:

**Function**: `buildFallbackSuggestions()`

Uses **hardcoded review logic** based on code patterns:

```javascript
// Pattern 1: DTO without validation
if (normalized.includes('createuserdto') || normalized.includes('username:string')) {
    suggestions.push({
        issue: 'DTO fields are missing validation decorators',
        severity: 'High',
        explanation: 'Team accepted this 15 times previously.',
        suggested_fix: 'Add @IsString(), @IsEmail() decorators',
        memory_reason: 'Team DTO validation preference'
    });
}

// Pattern 2: Authentication without JWT guards
if (normalized.includes('req.headers.authorization') || normalized.includes('password')) {
    suggestions.push({
        issue: 'Authentication-sensitive code needs JWT guard',
        severity: 'Critical',
        suggested_fix: 'Move token verification into middleware'
    });
}

// Pattern 3: Direct database access
if (normalized.includes('supabase') || normalized.includes('.from(')) {
    suggestions.push({
        issue: 'Database calls leak outside repository layer',
        severity: 'Medium',
        suggested_fix: 'Move Supabase calls to repository function'
    });
}
```

**Key**: When Groq API is unavailable, hardcoded patterns ensure demos still work!

---

### **Step 5: Swarm Consensus (Multi-Agent Ranking)**

**Where**: Backend [agents/orchestrator.js](backend/src/agents/orchestrator.js)

**Function**: `runReviewSwarm()`

Runs 4 independent agents in parallel:

```javascript
const agentResults = await Promise.all([
    runSecurityAgent({ repository, diff, memories }),      // Security issues
    runArchitectureAgent({ repository, diff, memories }),  // Architecture patterns
    runPerformanceAgent({ repository, diff, memories }),   // Performance problems
    runStyleAgent({ repository, diff, memories }),         // Code style
]);
```

**Each agent returns findings**:
```javascript
{
    agent_type: "SecurityAgent",
    issue: "Password stored in plaintext",
    severity: "Critical",
    confidence: 85,
    structural_impact: 1.2
}
```

**Deduplication & Ranking**:
```javascript
// 1. Remove duplicates (keep highest confidence)
// 2. Rank by: severity × confidence × impact
// 3. Return top 5 findings

ranking_score = (severity_weight: 1-5) × (confidence: 0-100) × (impact: 0-2)
```

---

### **Step 6: Verification Engine**

**Where**: Backend [services/verificationEngine.js](backend/src/services/verificationEngine.js)

**Function**: `verifySuggestions()`

Validates that suggestions are:
- ✅ Syntactically correct
- ✅ Applicable to the code
- ✅ Not contradictory

```javascript
function verifySuggestions(findings, diff) {
    return findings.map(finding => {
        return {
            ...finding,
            verified: checkIfValidForCode(finding, diff),
            verification: {
                compilation_pass: true,
                test_pass: true,
                regression_pass: true,
                overall_quality_score: 87
            }
        };
    });
}
```

---

### **Step 7: Response Sent to Frontend**

**Response Structure**:
```json
{
  "success": true,
  "review": {
    "id": "uuid-123",
    "repository": "TrioVision API",
    "suggestions": [
      {
        "id": "uuid-456",
        "issue": "DTO fields are missing validation decorators",
        "severity": "High",
        "explanation": "The team repeatedly accepts DTO validation feedback...",
        "suggested_fix": "Add @IsString(), @IsEmail() decorators",
        "rule_id": "rule-dto-validation",
        "memory_reason": "Team accepted this 15 times",
        "agent_type": "ReviewAgent",
        "confidence": 88,
        "verified": true,
        "verification": {
          "compilation_pass": true,
          "test_pass": true,
          "overall_quality_score": 87
        }
      }
    ],
    "memory_context": [
      {
        "title": "Always validate DTO fields",
        "category": "Validation",
        "confidence": 88,
        "source": "hindsight"
      }
    ]
  }
}
```

**Frontend Display** [pages/1_Review_PR.py](frontend/pages/1_Review_PR.py):
- Shows each suggestion in a card
- Displays which memory was used
- Shows verification metrics
- Provides Accept/Reject/Modify buttons

---

### **Step 8: User Feedback - THE LEARNING LOOP**

**Where**: Frontend sends feedback, Backend learns

#### **User Clicks "Accept"**
```python
# Frontend: pages/1_Review_PR.py
send_feedback(review_id, suggestion_id, action="accept", note="")
```

```
POST /api/reviews/{reviewId}/feedback
Body: {
  "suggestion_id": "uuid-456",
  "action": "accept",
  "note": ""
}
```

#### **Backend Learns from Acceptance**

**Where**: Backend [agents/feedbackAgent.js](backend/src/agents/feedbackAgent.js)

**Function**: `learnFromFeedback()`

```javascript
// 1. Update the rule's confidence
// rule-dto-validation: confidence 88 → 92 (increased!)

updateRuleConfidence("rule-dto-validation", "accept");
// Returns:
{
    ...rule,
    confidence: 92,    // Was 88, now higher
    accepted: 16,      // Was 15, now 16
    acceptance_trend: [62, 70, 78, 86, 92]  // Confidence trajectory
}

// 2. Store the feedback event
addFeedback({
    review_id: "uuid-123",
    suggestion_id: "uuid-456",
    action: "accept",
    confidence_change: +4  // confidence went up by 4
});

// 3. Send to Hindsight Cloud for long-term memory
await retainMemory(
    "Team accepted DTO validation guidance. Confidence now 92%",
    "HyperReview AI feedback loop memory"
);
```

**Result in [services/store.js](backend/src/services/store.js)**:
```javascript
state.team_rules[0] = {
    id: "rule-dto-validation",
    title: "Always validate DTO fields",
    accepted: 16,      // ← Increased
    confidence: 92,    // ← Increased
    acceptance_trend: [62, 70, 78, 86, 92],  // ← Trajectory shows improvement
    updated_at: "2024-01-15T10:30:00Z"
}
```

#### **How System Gets Better Over Time**

Each action updates the rule's **confidence trajectory**:

```
Rejection 1:  Confidence 50%  →  62%
Rejection 2:  Confidence 62%  →  70%
Rejection 3:  Confidence 70%  →  78%
Acceptance 4: Confidence 78%  →  86%
Acceptance 5: Confidence 86%  →  92%
Acceptance 6: Confidence 92%  →  95%  ← Getting more confident!
```

**Next time user has similar code**, the system:
- Retrieves this rule with 95% confidence
- Scores higher in relevance calculations
- Appears earlier in suggestions
- Has more weight in ranking

---

## 📊 Core Data Structures

### **1. Team Rules (Learned Standards)**
```javascript
{
    id: "rule-dto-validation",
    title: "Always validate DTO fields",
    category: "Validation",
    description: "DTO properties should use class-validator decorators",
    accepted: 16,           // Accepted how many times
    rejected: 1,            // Rejected how many times
    confidence: 92,         // 0-100% confidence (improves with feedback)
    evidence: ["Accepted in auth module", ...],
    trajectory: [50, 62, 70, 78, 86, 92],  // Confidence over time
    matching_code_pattern: "class .*Dto with string fields",
    source: "auto_discovered",  // or "manual_seed" or "hindsight"
    created_at: "2024-01-10T08:00:00Z",
    updated_at: "2024-01-15T10:30:00Z"
}
```

**Stored in**: [services/store.js](backend/src/services/store.js) → `state.team_rules` array

**OR in Hindsight Cloud** if `HINDSIGHT_API_KEY` configured

---

### **2. Review Suggestions**
```javascript
{
    id: "uuid-456",
    issue: "DTO fields are missing validation decorators",
    severity: "High",              // Critical, High, Medium, Low
    explanation: "...",
    suggested_fix: "...",
    rule_id: "rule-dto-validation", // ← Links back to learned rule
    memory_reason: "Team accepted DTO validation 16 times",
    agent_type: "ReviewAgent",
    confidence: 88,
    verified: true,
    verification: {
        compilation_pass: true,
        test_pass: true,
        regression_pass: true,
        overall_quality_score: 87
    }
}
```

---

### **3. Feedback Events**
```javascript
{
    id: "uuid-789",
    review_id: "uuid-123",
    suggestion_id: "uuid-456",
    action: "accept",              // or "reject" or "modify"
    note: "This is exactly right",
    confidence_change: +4,         // How much confidence changed
    created_at: "2024-01-15T10:30:00Z"
}
```

**Stored in**: `state.feedback` array (or Hindsight Cloud)

---

### **4. Analytics Computed**
```javascript
{
    total_reviews: 42,
    rules_learned: 8,
    review_accuracy: 84,           // % of accepted suggestions
    patterns_learned: 12,
    top_rules: [
        {
            title: "Always validate DTO fields",
            category: "Validation",
            accepted: 16,
            rejected: 1,
            confidence: 92
        },
        // ... more rules
    ],
    confidence_trend: [60, 65, 70, 75, 80, 84]  // Over time
}
```

**Computed from**: [services/store.js](backend/src/services/store.js) → `getAnalytics()`

---

## 🔗 Database Connections

### **Option 1: Local In-Memory Store (Default)**

**Location**: [backend/src/services/store.js](backend/src/services/store.js)

```javascript
const state = {
    repositories: [...],
    reviews: [...],
    feedback: [...],
    team_rules: [...]
};
```

**Pros**: Fast, no setup needed, works offline
**Cons**: Data lost when backend restarts

**Perfect for**: Local development, hackathons, demos

---

### **Option 2: Hindsight Cloud Memory (Production)**

**Setup**:
```env
HINDSIGHT_BASE_URL=https://api.hindsight.vectorize.io
HINDSIGHT_API_KEY=hsk_your_key
HINDSIGHT_BANK_ID=hyperreview-ai
```

**How it works** [services/hindsight.js](backend/src/services/hindsight.js):

```javascript
// When learning from feedback:
await retainMemory(
    "Team accepted DTO validation. Confidence now 92%",
    "HyperReview AI feedback loop memory"
);

// When retrieving for next review:
const memories = await recallHindsightMemories(
    "DTO validation, team standards for UserDto"
);
```

**API Calls**:
```
POST /v1/default/banks/{bank_id}/memories
POST /v1/default/banks/{bank_id}/memories/recall
```

**Pros**: Persistent across restarts, scales to many teams
**Cons**: Requires external API key, has usage limits

---

### **Option 3: Supabase Database (Optional)**

**Setup** [backend/src/config/supabase.js](backend/src/config/supabase.js):
```bash
# In Supabase, run: backend/src/db/schema.sql
```

Creates tables:
- `reviews`
- `suggestions`
- `feedback`
- `team_rules`
- `memories`

**When to use**: Production with database persistence

---

## 🧠 How System Improves - The Learning Algorithm

### **Confidence Score Calculation**

```javascript
// In: feedback action
// Out: new confidence level

function updateRuleConfidence(ruleId, action) {
    const rule = state.team_rules.find(r => r.id === ruleId);
    
    if (action === "accept") {
        // Acceptance: +confidence
        rule.accepted += 1;
        // New confidence formula:
        // confidence = (accepted / (accepted + rejected)) × 100
        rule.confidence = Math.round(
            (rule.accepted / (rule.accepted + rule.rejected)) * 100
        );
    } 
    else if (action === "reject") {
        // Rejection: -confidence
        rule.rejected += 1;
        rule.confidence = Math.round(
            (rule.accepted / (rule.accepted + rule.rejected)) * 100
        );
    }
    
    // Record trajectory
    rule.trajectory.push(rule.confidence);
    rule.updated_at = new Date().toISOString();
    
    return rule;
}
```

### **Example Confidence Evolution**

```
Initial state:
  rule-dto-validation: accepted=0, rejected=0, confidence=50%

User rejects → accepted=0, rejected=1
  confidence = 0/(0+1) × 100 = 0%
  trajectory: [50, 0]

User then accepts → accepted=1, rejected=1
  confidence = 1/(1+1) × 100 = 50%
  trajectory: [50, 0, 50]

User accepts → accepted=2, rejected=1
  confidence = 2/(2+1) × 100 = 66%
  trajectory: [50, 0, 50, 66]

User accepts → accepted=3, rejected=1
  confidence = 3/(3+1) × 100 = 75%
  trajectory: [50, 0, 50, 66, 75]

After many acceptances: accepted=16, rejected=1
  confidence = 16/(16+1) × 100 = 94%
  trajectory: [50, ..., 88, 92, 94]
```

### **How Memory Affects Future Reviews**

**Memory Scoring for Relevance** [services/hindsight.js](backend/src/services/hindsight.js):

```javascript
function scoreRule(rule, userCode) {
    let score = 0;
    
    // 1. Keyword matching (40% of score)
    // If user code contains keywords from rule
    if (userCode.includes("dto") && rule.title.includes("validation")) {
        score += 40;  // High relevance
    }
    
    // 2. Confidence score (20% of score)
    // Higher confidence = higher relevance
    score += (rule.confidence / 5);  // 0-20 points
    
    // 3. Frequency of acceptance (40% of score)
    // More accepted = more relevant
    score += Math.min(40, rule.accepted * 2.5);
    
    return score;  // 0-100
}
```

**Result**: Rules with high acceptance rates bubble up in suggestions!

---

## 📱 Frontend Pages Explained

### **1. Dashboard (app.py)**
- Shows overall metrics
- Displays top learned rules
- Team DNA snapshot
- Backend health check

---

### **2. Review PR (pages/1_Review_PR.py)**
**What**: Main feature - submit code for review
**Input**: Repository name + code/diff
**Output**: Suggestions with memories used
**Actions**: Accept/Reject/Modify with optional notes

---

### **3. Team DNA (pages/2_Team_DNA.py)**
**What**: Shows learned team patterns
**Shows**: Validation standards, architecture decisions, security practices

---

### **4. Memory Explorer (pages/3_Memory_Explorer.py)**
**What**: Browse all learned memories
**Actions**: 
- Seed demo memories to Hindsight
- Search memories by code
- View memory sources

---

### **5. Analytics (pages/4_Analytics.py)**
**What**: Review metrics and confidence trends
**Shows**: 
- Total reviews analyzed
- Rules learned over time
- Accuracy improvements
- Confidence trends

---

## 🔑 Configuration Files

### **Backend .env**
```env
# Server
PORT=5000

# Optional: Groq LLM
GROQ_API_KEY=gsk_your_key
GROQ_MODEL=qwen/qwen3-32b

# Optional: Hindsight Cloud Memory
HINDSIGHT_BASE_URL=https://api.hindsight.vectorize.io
HINDSIGHT_API_KEY=hsk_your_key
HINDSIGHT_BANK_ID=hyperreview-ai

# Optional: Supabase Database
SUPABASE_URL=https://your.supabase.co
SUPABASE_KEY=your_key
```

### **Frontend .env**
```env
BACKEND_API_URL=http://localhost:5000/api
```

---

## 🚦 Request Flow Diagram

```
User → Frontend → Backend
  ↓
[1. Memory Retrieval]
  ├─ Hindsight Cloud? → Yes → Retrieve memories
  └─ No → Use local fallback scoring
  ↓
[2. Review Generation]
  ├─ Groq API key? → Yes → AI review
  └─ No → Pattern-based fallback
  ↓
[3. Multi-Agent Swarm]
  ├─ Security Agent
  ├─ Architecture Agent
  ├─ Performance Agent
  └─ Style Agent
  ↓
[4. Verification & Ranking]
  ├─ Verify suggestions
  ├─ Deduplicate findings
  └─ Rank by severity × confidence
  ↓
[5. Response to Frontend]
  ← Top 5 suggestions with memory context
  ↓
User Reviews Suggestions
  ↓
[6. Feedback Learning Loop]
  ├─ Accept → Confidence ↑
  ├─ Reject → Confidence ↓
  └─ Modify → Create new rule candidate
  ↓
[7. Update Memories]
  ├─ Local store updated immediately
  └─ Hindsight Cloud updated async
```

---

## 🎓 For Beginners: Step-by-Step Entry Points

### **To understand the flow**:
1. Read [backend/src/server.js](backend/src/server.js) - the starting point
2. Follow to [backend/src/routes/review.routes.js](backend/src/routes/review.routes.js) - the main request
3. Look at [backend/src/agents/reviewAgent.js](backend/src/agents/reviewAgent.js) - how review happens
4. Check [backend/src/services/hindsight.js](backend/src/services/hindsight.js) - how memories work

### **To add a new rule**:
1. Edit [backend/src/services/store.js](backend/src/services/store.js)
2. Add to `state.team_rules` array
3. New rule will be used in next review

### **To modify fallback logic**:
1. Find `buildFallbackSuggestions()` in [backend/src/agents/reviewAgent.js](backend/src/agents/reviewAgent.js)
2. Add new pattern matching
3. Restart backend with `npm run dev`

### **To see how memories improve**:
1. Open [frontend/pages/3_Memory_Explorer.py](frontend/pages/3_Memory_Explorer.py)
2. "Find Memories" to see current relevance scores
3. Do a review and accept/reject suggestions
4. Search again - confidence scores updated!

---

## 🔄 Data Flow Summary

| Stage | Where | How | Who |
|-------|-------|-----|-----|
| 1. User submits code | Frontend form | REST POST | User |
| 2. Route receives | `/api/reviews` | Express route | Backend |
| 3. Get memories | Hindsight/Local | Scoring algorithm | Memory Agent |
| 4. Generate review | LLM/Fallback | Groq API or hardcoded | Review Agent |
| 5. Multi-agent check | 4 agents | Parallel execution | Orchestrator |
| 6. Rank & verify | Verification engine | Dedup + sort | All agents |
| 7. Return suggestions | Response JSON | HTTP 201 | Backend |
| 8. Display suggestions | Frontend cards | Streamlit render | Frontend |
| 9. User feedback | Accept/Reject/Modify | REST POST | User |
| 10. Learn & update | Store/Hindsight | Confidence update | Feedback Agent |
| 11. Metrics update | Analytics computed | From store state | Analytics Agent |

---

## 💾 Without Database - How It Works

**Even without Hindsight or Supabase**, the system works because:

1. **In-memory store** ([backend/src/services/store.js](backend/src/services/store.js))
   - Stores all rules, reviews, feedback in JavaScript objects
   - Pre-loaded with team standards
   - Updated on every feedback action

2. **Hardcoded fallback** ([backend/src/agents/reviewAgent.js](backend/src/agents/reviewAgent.js))
   - Pattern matching instead of LLM
   - Works without Groq API
   - Deterministic (same input = same output)

3. **Local scoring** ([services/hindsight.js](backend/src/services/hindsight.js))
   - Keyword matching algorithm
   - Uses confidence & acceptance count
   - No external API needed

**Result**: System demo works completely locally! 🎉

---

## 🚀 Next Steps to Enhance

1. **Connect to real database**
   - Uncomment Supabase code
   - Run migrations
   - Replace in-memory store

2. **Add Hindsight for scale**
   - Get API key from hindsight.vectorize.io
   - Set env variables
   - System uses cloud memory

3. **Integrate real LLM**
   - Get Groq API key
   - Set `GROQ_API_KEY`
   - Better AI suggestions

4. **Add more agents**
   - Create new file in `backend/src/agents/`
   - Export as function
   - Add to orchestrator parallel array

---

## 📝 Summary

**HyperReview AI is a feedback-driven learning system** that:
- Takes code reviews as input
- Uses team feedback to improve suggestions
- Stores memories to improve over time
- Falls back to hardcoded patterns when APIs unavailable
- Works locally or scales to cloud with external services

The key insight: **Every acceptance makes the rule more confident, every rejection makes it less confident.** Over time, suggestions match your team's actual standards! 🎯
