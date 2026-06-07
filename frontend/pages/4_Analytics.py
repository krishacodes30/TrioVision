import pandas as pd
import streamlit as st

from services.api import get_analytics

st.set_page_config(page_title="Analytics", page_icon="AN", layout="wide")

st.title("Business Impact Analytics")
st.caption("Shows whether memory is reducing repeated mistakes and improving review outcomes.")

result = get_analytics()
if not result.get("success"):
    st.error(result.get("message", "Could not load analytics."))
    st.stop()

analytics = result["analytics"]

cols = st.columns(4)
cols[0].metric("Defects Prevented", analytics["defects_prevented"])
cols[1].metric("Repeated Mistakes", analytics["repeated_mistakes_detected"])
cols[2].metric("Memory Usage Rate", f"{analytics['memory_usage_rate']}%")
cols[3].metric("Acceptance Lift", f"+{analytics['acceptance_improvement_after_memory']}%")

st.subheader("Actionable Engineering Risk")
risk = analytics["engineering_risk"]
risk_df = pd.DataFrame(
    [
        {"Risk": "Security Risk", "Score": risk["security_risk"], "Action": "Review auth endpoints without JWT guards"},
        {"Risk": "Architecture Drift", "Score": risk["architecture_drift"], "Action": "Move database access into repositories"},
        {"Risk": "Testing Debt", "Score": risk["testing_debt"], "Action": "Add regression tests for service behavior"},
        {"Risk": "Convention Non-compliance", "Score": risk["convention_non_compliance"], "Action": "Promote high-confidence conventions into PR templates"},
    ]
)
st.dataframe(risk_df, use_container_width=True, hide_index=True)
st.bar_chart(risk_df, x="Risk", y="Score")

st.subheader("Most Valuable Learned Rules")
valuable_df = pd.DataFrame(analytics["most_valuable_learned_rules"])
if not valuable_df.empty:
    st.dataframe(
        valuable_df[[
            "id",
            "title",
            "category",
            "defects_prevented",
            "repeated_mistakes_detected",
            "acceptance_rate",
            "confidence",
            "business_value",
        ]],
        use_container_width=True,
        hide_index=True,
    )
    st.bar_chart(valuable_df, x="title", y="defects_prevented")

st.subheader("Learning Timeline")
timeline_df = pd.DataFrame(analytics["rules_over_time"])
st.line_chart(timeline_df, x="day", y=["rules", "confidence"])
