import pandas as pd
import streamlit as st

from services.api import get_analytics, get_memory_status, get_team_dna, healthcheck

st.set_page_config(
    page_title="HyperReview AI",
    page_icon="HR",
    layout="wide",
)

st.title("HyperReview AI")
st.caption("AI code review that improves from accepted, rejected, and modified suggestions.")

health = healthcheck()
if health.get("success"):
    st.success("Backend connected")
else:
    st.warning("Backend is not reachable. Start Node.js API on port 5000.")

memory_status = get_memory_status()
provider = memory_status.get("provider", "local_fallback")
if provider == "hindsight":
    st.info(f"Hindsight memory connected: bank `{memory_status.get('bank_id')}`")
else:
    st.warning("Hindsight is not configured yet. Add HINDSIGHT_API_KEY and HINDSIGHT_BANK_ID in backend/.env.")

analytics = get_analytics().get("analytics", {})
team_dna = get_team_dna().get("team_dna", {})

metric_cols = st.columns(4)
metric_cols[0].metric("Total Reviews", analytics.get("total_reviews", 0))
metric_cols[1].metric("Rules Learned", analytics.get("rules_learned", 0))
metric_cols[2].metric("Review Accuracy", f"{analytics.get('review_accuracy', 0)}%")
metric_cols[3].metric("Patterns Learned", analytics.get("patterns_learned", 0))

st.subheader("Top Team Standards")
rules = analytics.get("top_rules", [])
if rules:
    df = pd.DataFrame(
        [
            {
                "Rule": rule["title"],
                "Category": rule["category"],
                "Accepted": rule["accepted"],
                "Rejected": rule["rejected"],
                "Confidence": rule["confidence"],
            }
            for rule in rules
        ]
    )
    st.dataframe(df, use_container_width=True, hide_index=True)
else:
    st.info("No memories yet.")

st.subheader("Team DNA Snapshot")
dna_cols = st.columns(4)
dna_cols[0].write(f"**Validation**\n\n{team_dna.get('validation', 'Not learned yet')}")
dna_cols[1].write(f"**Architecture**\n\n{team_dna.get('architecture', 'Not learned yet')}")
dna_cols[2].write(f"**Authentication**\n\n{team_dna.get('authentication', 'Not learned yet')}")
dna_cols[3].write(f"**Testing**\n\n{team_dna.get('testing', 'Not learned yet')}")
