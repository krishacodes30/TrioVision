const crypto = require('crypto');

const yourDiff = `import { Router } from 'express';
import { db } from '../database/connection'; 
export const profileRouter = Router();
export class UpdateProfileDto {
  username: string;
  email: string;
  bio: string;
}
profileRouter.post('/api/profile/update', async (req, res) => {
  const payload: UpdateProfileDto = req.body;
  try {
    const user = await db.query(\`SELECT * FROM users WHERE email = '\${payload.email}'\`);
    if (!user) {
      return res.status(404).json({ error: "Not found" });
    }
    const userPosts = await db.query(\`SELECT id FROM posts WHERE author_id = \${user.id}\`);
    for (const post of userPosts) {
        await db.query(\`UPDATE posts SET author_name = '\${payload.username}' WHERE id = \${post.id}\`);
    }
    await db.query(\`UPDATE users SET username = '\${payload.username}', bio = '\${payload.bio}' WHERE id = \${user.id}\`);
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).send("Server Error");
  }
});`;

console.log("=".repeat(80));
console.log("HYPERREVIEW AI — COMPLETE FUNCTIONALITY TEST");
console.log("=".repeat(80));

// TEST 1: Hindsight Config
console.log("\n📡 TEST 1: Hindsight Configuration");
const { isHindsightConfigured } = require('./src/services/hindsight');
const hindsightStatus = isHindsightConfigured();
console.log("   Hindsight configured:", hindsightStatus);
console.log("   Status:", hindsightStatus ? "✅ Hindsight Cloud" : "❌ LOCAL FALLBACK ONLY");

// TEST 2: Local Rules
console.log("\n📋 TEST 2: Local Memory Store");
const { listRules, getRule, state } = require('./src/services/store');
const rules = listRules();
console.log("   Total rules:", rules.length);
rules.forEach((r, i) => {
  console.log(`   ${i+1}. [${r.category}] ${r.id}`);
  console.log(`      Title: ${r.title}`);
  console.log(`      Confidence: ${r.confidence}% | Accepted: ${r.accepted} | Rejected: ${r.rejected}`);
  console.log(`      Origin: ${r.origin || 'N/A'}`);
  console.log(`      Evidence: ${(r.evidence || []).slice(0, 2).join(', ')}`);
});

// TEST 3: Memory Retrieval
console.log("\n🧠 TEST 3: Memory Retrieval");
const { retrieveMemories } = require('./src/services/hindsight');

(async () => {
  const memResult = await retrieveMemories({ diff: yourDiff, repository: 'TrioVision API' });
  console.log("   Provider:", memResult.provider);
  console.log("   Memories returned:", memResult.memories.length);
  memResult.memories.forEach((m, i) => {
    console.log(`\n   ${i+1}. ID: ${m.id}`);
    console.log(`      Source: ${m.source}`);
    console.log(`      Title: ${m.title?.substring(0, 50)}...`);
    console.log(`      Confidence: ${m.confidence}%`);
    console.log(`      Relevance/Similarity: ${m.relevance || m.semantic_similarity || 'N/A'}`);
    console.log(`      Why matched: ${m.why_matched?.substring(0, 70)}...`);
  });

  // TEST 4: Individual Agents
  console.log("\n🤖 TEST 4: Individual Agent Scanning");

  // SecurityAgent
  const { runSecurityAgent } = require('./src/agents/securityAgent');
  const secFindings = await runSecurityAgent({ diff: yourDiff, memories: memResult });
  console.log("\n   🔒 SecurityAgent findings:", secFindings.length);
  secFindings.forEach((f, i) => {
    console.log(`   ${i+1}. ${f.issue} (${f.severity}, ${f.confidence}%)`);
    console.log(`      Rule: ${f.rule_id}`);
    console.log(`      Memory reason: ${f.memory_reason?.substring(0, 60)}...`);
    console.log(`      Is confidence hardcoded?", ${f.confidence === 94 ? "YES (94)" : "NO"}`);
  });

  // ArchitectureAgent
  const { runArchitectureAgent } = require('./src/agents/architectureAgent');
  const archFindings = await runArchitectureAgent({ diff: yourDiff, memories: memResult });
  console.log("\n   🏗️ ArchitectureAgent findings:", archFindings.length);
  if (archFindings.length === 0) {
    console.log("   ⚠️ BUG: Missed direct DB queries in route handler!");
    console.log("   Your code has: db.query() inside profileRouter.post()");
    console.log("   Agent checks for: 'supabase', '.from(', 'select(', 'controller'");
    console.log("   Match result: NONE (uses 'db.query' not 'supabase')");
  }

  // PerformanceAgent
  const { runPerformanceAgent } = require('./src/agents/performanceAgent');
  const perfFindings = await runPerformanceAgent({ diff: yourDiff, memories: memResult });
  console.log("\n   ⚡ PerformanceAgent findings:", perfFindings.length);
  perfFindings.forEach((f, i) => {
    console.log(`   ${i+1}. ${f.issue} (${f.severity}, ${f.confidence}%)`);
    console.log(`      Memory reason: ${f.memory_reason?.substring(0, 60)}...`);
  });

  // StyleAgent
  const { runStyleAgent } = require('./src/agents/styleAgent');
  const styleFindings = await runStyleAgent({ diff: yourDiff, memories: memResult });
  console.log("\n   🎨 StyleAgent findings:", styleFindings.length);
  if (styleFindings.length === 0) {
    console.log("   ⚠️ BUG: Missed DTO validation!");
    console.log("   Your code has: 'username: string' (with space)");
    console.log("   Agent checks for: 'username:string' (no space)");
    console.log("   Pattern mismatch due to missing regex!");
  }

  // TEST 5: Verification
  console.log("\n✅ TEST 5: Verification Engine");
  const { verifySuggestion } = require('./src/services/verificationEngine');
  if (secFindings.length > 0) {
    const v = verifySuggestion(secFindings[0], yourDiff);
    console.log("   Compiles:", v.compilation_pass);
    console.log("   Test pass:", v.test_pass);
    console.log("   Regression:", v.regression_pass);
    console.log("   Quality:", v.overall_quality_score);
    console.log("   How quality is calculated:");
    console.log(`      compilation(35) + test(30) + regression(20) + confidence/7(${Math.round(secFindings[0].confidence/7)}) = ${v.overall_quality_score}`);
  }

  // TEST 6: Full Pipeline
  console.log("\n🔄 TEST 6: Full Review Pipeline");
  const { reviewCode } = require('./src/reviewEngine');
  const review = await reviewCode({ repository: 'TrioVision API', diff: yourDiff, memories: memResult });
  
  console.log("   Review Mode:", review.review_mode);
  console.log("   Suggestions:", review.suggestions.length);
  console.log("   Memory context items:", review.memory_context.length);
  
  review.suggestions.forEach((s, i) => {
    console.log(`\n   --- Suggestion ${i+1} ---`);
    console.log("   Issue:", s.issue);
    console.log("   Agent:", s.agent_type);
    console.log("   Severity:", s.severity);
    console.log("   Confidence:", s.confidence, s.confidence >= 90 ? "← HARDCODED!" : "");
    console.log("   Memory Influenced:", s.memory_influenced);
    console.log("   Memory ID:", s.matched_memory_id);
    console.log("   Memory Confidence:", s.memory_confidence + "%");
    console.log("   Historical accepts:", s.acceptance_count);
    console.log("   Historical rejects:", s.rejection_count);
    
    // Determine source
    if (s.matched_memory_id?.length > 20 && s.matched_memory_id.includes('-')) {
      console.log("   Source: UUID format (could be Hindsight OR crypto.randomUUID)");
    } else if (s.matched_memory_id) {
      console.log("   Source: LOCAL (human-readable ID)");
    }
  });

  // TEST 7: Explainability
  console.log("\n📖 TEST 7: Explainability");
  if (review.suggestions[0]) {
    const exp = review.suggestions[0].explainability;
    console.log("   Memory used:", exp.memory_used);
    console.log("   Generic only:", exp.generic_reasoning_only);
    console.log("   Reasoning chain:");
    exp.reasoning_chain?.forEach((step, i) => console.log(`      ${step}`));
  }

  // TEST 8: Feedback
  console.log("\n📝 TEST 8: Feedback Loop");
  const { learnFromFeedback } = require('./src/services/learningLoop');
  const { getRule } = require('./src/services/store');
  
  if (review.suggestions[0]) {
    const ruleId = review.suggestions[0].rule_id;
    const before = getRule(ruleId)?.confidence;
    
    await learnFromFeedback({ review_id: 'test', suggestion: review.suggestions[0], action: 'accept', note: '' });
    const afterAccept = getRule(ruleId)?.confidence;
    
    await learnFromFeedback({ review_id: 'test', suggestion: review.suggestions[0], action: 'reject', note: '' });
    const afterReject = getRule(ruleId)?.confidence;
    
    console.log(`   Before: ${before}% → After accept: ${afterAccept}% → After reject: ${afterReject}%`);
    console.log(`   Accept change: ${afterAccept - before > 0 ? '+' : ''}${afterAccept - before}%`);
    console.log(`   Reject change: ${afterReject - afterAccept}%`);
  }

  // FINAL SUMMARY
  console.log("\n" + "=".repeat(80));
  console.log("FINAL VERDICT");
  console.log("=" .repeat(80));
  console.log("Hindsight connected:", hindsightStatus ? "YES ✅" : "NO ❌");
  console.log("Memory source:", memResult.provider);
  console.log("Total local rules:", rules.length);
  console.log("Security findings:", secFindings.length);
  console.log("Architecture findings:", archFindings.length, archFindings.length === 0 ? "⚠️ BUG" : "");
  console.log("Performance findings:", perfFindings.length);
  console.log("Style findings:", styleFindings.length, styleFindings.length === 0 ? "⚠️ BUG" : "");
  console.log("Suggestions generated:", review.suggestions.length);
  console.log("Review mode:", review.review_mode);
  
  const isGeneric = !hindsightStatus && 
    review.suggestions.some(s => s.confidence === 94 || s.confidence === 88 || s.confidence === 72);
  console.log("\nSystem is GENERIC:", isGeneric ? "YES ❌" : "NO ✅");
  if (isGeneric) {
    console.log("Reasons:");
    console.log("  - Hindsight not connected");
    console.log("  - Using local fallback with 5 demo rules");
    console.log("  - Hardcoded confidence values (94, 88, 72)");
    console.log("  - Keyword matching instead of semantic search");
    console.log("  - Fake accept/reject history");
  }

})();