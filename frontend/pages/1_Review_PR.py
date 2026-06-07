import streamlit as st

from services.api import run_review, send_feedback

st.set_page_config(page_title="Review PR", page_icon="PR", layout="wide")

st.title("Review PR")

AGENT_BADGES = {
    "SecurityAgent": "SecurityAgent",
    "ArchitectureAgent": "ArchitectureAgent",
    "PerformanceAgent": "PerformanceAgent",
    "StyleAgent": "StyleAgent",
}


def badge(label, color="#0f766e"):
    st.markdown(
        f"<span style='background:{color};color:white;padding:4px 8px;border-radius:6px;font-size:0.8rem'>{label}</span>",
        unsafe_allow_html=True,
    )

sample_diff = """export class CreateUserDto {
  username:string
  email:string
}"""

repository = st.text_input("Repository", value="TrioVision API")
diff = st.text_area("PR Diff or Code Snippet", value=sample_diff, height=260)

if "latest_review" not in st.session_state:
    st.session_state.latest_review = None

if st.button("Run Review", type="primary", use_container_width=True):
    result = run_review(repository, diff)
    if result.get("success"):
        st.session_state.latest_review = result["review"]
        st.success("Review generated from memory-aware context.")
    else:
        st.error(result.get("message", "Review failed."))

review = st.session_state.latest_review

if review:
    hindsight = review.get("hindsight_status", {})
    st.subheader("System Status")
    status_cols = st.columns(4)
    if hindsight.get("connected"):
        status_cols[0].success("Hindsight Cloud")
    else:
        status_cols[0].warning("Local Fallback")
    status_cols[1].metric("Memories Used", hindsight.get("memories_used", 0))
    status_cols[2].metric("Review Mode", review.get("review_mode", "unknown"))
    status_cols[3].metric("Suggestions", len(review.get("suggestions", [])))
    if hindsight.get("is_fallback"):
        st.info("To enable semantic AI memory, add HINDSIGHT_API_KEY and HINDSIGHT_BANK_ID to backend/.env and restart the backend.")
    if hindsight.get("last_error"):
        st.error(f"Hindsight error: {hindsight['last_error']}")

    st.subheader("Suggestions")
    st.caption(f"Review mode: {review.get('review_mode', 'memory_review')}")
    for index, suggestion in enumerate(review["suggestions"], start=1):
        with st.container(border=True):
            agent_type = suggestion.get("agent_type", "ReviewAgent")
            verification = suggestion.get("verification", {})
            verified_tooltip = " | ".join(verification.get("tooltip", []))
            st.markdown(f"**{index}. {suggestion['issue']}**")
            memory_source = suggestion.get("memory_source", "none")
            if memory_source == "hindsight_cloud":
                badge("Hindsight Vector Memory", "#7c3aed")
            elif memory_source == "local_store":
                badge("Local Rule Memory", "#059669")
            else:
                badge("Generic LLM", "#6b7280")
            badge(AGENT_BADGES.get(agent_type, agent_type), "#334155")
            if suggestion.get("verified"):
                badge("Verified", "#15803d")
                st.caption(verified_tooltip)
            if suggestion.get("vector_matched"):
                st.caption("Matched via semantic vector search")
            elif suggestion.get("memory_influenced"):
                st.caption("Matched via local keyword scoring")
            st.write(f"Severity: **{suggestion['severity']}**")
            if suggestion.get("attribution"):
                st.caption(suggestion["attribution"])
            st.write(suggestion["explanation"])
            st.code(suggestion["suggested_fix"], language="text")
            if suggestion.get("memory_influenced"):
                st.caption(f"Memory proof: {suggestion.get('memory_match_reason')}")
            else:
                st.warning("Generated from generic LLM reasoning only.")
            proof_cols = st.columns(4)
            proof_cols[0].metric("Memory ID", suggestion.get("matched_memory_id") or "None")
            proof_cols[1].metric("Memory Confidence", f"{suggestion.get('memory_confidence', 0)}%")
            proof_cols[2].metric("Accepted", suggestion.get("acceptance_count", 0))
            proof_cols[3].metric("Rejected", suggestion.get("rejection_count", 0))

            examples = suggestion.get("historical_examples", [])
            if examples:
                with st.expander("Historical examples"):
                    for example in examples:
                        st.write(f"- {example}")

            explainability = suggestion.get("explainability", {})
            with st.expander("Explainability Panel"):
                st.write("**Why this suggestion was generated**")
                st.write(explainability.get("why_suggestion_generated", "Generated from generic LLM reasoning only."))
                st.write("**Reasoning chain**")
                for step in explainability.get("reasoning_chain", []):
                    st.write(step)
                ranking = explainability.get("retrieved_memory_ranking", [])
                if ranking:
                    st.write("**Retrieved memory ranking**")
                    st.dataframe(ranking, use_container_width=True, hide_index=True)

            if verification:
                cols = st.columns(4)
                cols[0].metric("Compiles", "Yes" if verification.get("compilation_pass") else "No")
                cols[1].metric("Generated Test", "Pass" if verification.get("test_pass") else "Fail")
                cols[2].metric("Regression", "Pass" if verification.get("regression_pass") else "Fail")
                cols[3].metric("Quality", verification.get("overall_quality_score", 0))

            note = st.text_input(
                "Modification note",
                key=f"note-{suggestion['id']}",
                placeholder="Optional note for Modify feedback",
            )
            cols = st.columns(3)
            for action, col in zip(["accept", "reject", "modify"], cols):
                if col.button(action.title(), key=f"{action}-{suggestion['id']}", use_container_width=True):
                    feedback = send_feedback(review["id"], suggestion["id"], action, note)
                    if feedback.get("success"):
                        updated_rule = feedback.get("updated_rule") or {}
                        hindsight_result = feedback.get("hindsight_result") or {}
                        st.success(
                            f"{feedback.get('message')} Confidence: {updated_rule.get('confidence', 'n/a')}%"
                        )
                        if hindsight_result.get("success"):
                            st.caption("Feedback retained in Hindsight memory.")
                        elif hindsight_result.get("error"):
                            st.caption(f"Hindsight fallback: {hindsight_result.get('error')}")
                    else:
                        st.error(feedback.get("message", "Feedback failed."))

    st.subheader("Memory Used")
    for memory in review.get("memory_context", []):
        st.write(
            f"**{memory['title']}** - {memory['category']} - "
            f"{memory['confidence']}% confidence"
        )
