import pandas as pd
import streamlit as st

from services.api import get_team_dna

st.set_page_config(page_title="Team DNA", page_icon="DNA", layout="wide")

st.title("Team Intelligence Dashboard")
st.caption("Rule provenance, confidence evolution, engineering risk, and evidence from previous reviews.")

result = get_team_dna()
if not result.get("success"):
    st.error(result.get("message", "Could not load Team DNA."))
    st.stop()

team_dna = result["team_dna"]
intel = team_dna.get("intelligence", {})
insights = intel.get("engineering_insights", {})

st.subheader("Actionable Engineering Insights")
cols = st.columns(4)
cols[0].metric("Security Risk", insights.get("security_risk", {}).get("score", 0))
cols[1].metric("Architecture Drift", insights.get("architecture_drift", {}).get("score", 0))
cols[2].metric("Testing Debt", insights.get("testing_debt", {}).get("score", 0))
cols[3].metric("Convention Compliance", f"{insights.get('convention_compliance', {}).get('score', 0)}%")

with st.expander("What these insights mean"):
    for name, payload in insights.items():
        if isinstance(payload, dict):
            st.write(f"**{name.replace('_', ' ').title()}**: {payload.get('explanation')}")

st.subheader("Rule Provenance")
rules_df = pd.DataFrame(team_dna["standards"])
st.dataframe(
    rules_df[[
        "id",
        "title",
        "category",
        "origin",
        "first_occurrence",
        "last_occurrence",
        "accepted",
        "rejected",
        "confidence",
    ]],
    use_container_width=True,
    hide_index=True,
)

st.subheader("Convention Evolution Timeline")
timeline = pd.DataFrame(intel.get("convention_timeline", []))
if not timeline.empty:
    st.bar_chart(timeline[["rule", "born_confidence", "current_confidence"]].set_index("rule"))
    for item in intel.get("convention_timeline", []):
        with st.expander(item["rule"]):
            st.write(f"Rule ID: `{item['id']}`")
            st.write(f"Origin: {item.get('origin')}")
            st.write(f"First occurrence: {item.get('first_occurrence')}")
            st.write(f"Last occurrence: {item.get('last_occurrence')}")
            st.write(f"Created by reviews: {', '.join(item.get('created_by_reviews', []))}")
            st.write(f"Accepted by: {', '.join(item.get('accepted_by', []))}")
            st.write(item["story"])
            st.write("Evidence from previous reviews:")
            for evidence in item.get("evidence", []):
                st.write(f"- {evidence}")
            trend = item.get("acceptance_trend", [])
            if trend:
                st.write("Acceptance trend")
                st.line_chart(pd.DataFrame({"Acceptance": trend}))
            st.write("Confidence evolution")
            st.line_chart(pd.DataFrame({"Confidence": item.get("trajectory", [])}))
else:
    st.info("No rule timeline yet.")

st.subheader("Active, Emerging, and Dormant Rules")
active_tab, emerging_tab, dormant_tab = st.tabs(["Active", "Emerging", "Dormant"])

with active_tab:
    active_df = pd.DataFrame(intel.get("active_rules", []))
    if not active_df.empty:
        st.dataframe(
            active_df[["id", "title", "category", "confidence", "last_fired_days_ago", "matching_code_pattern"]],
            use_container_width=True,
            hide_index=True,
        )
    else:
        st.info("No active rules.")

with emerging_tab:
    emerging_df = pd.DataFrame(intel.get("emerging_rules", []))
    if not emerging_df.empty:
        st.dataframe(
            emerging_df[["id", "title", "category", "confidence", "accepted", "rejected", "origin"]],
            use_container_width=True,
            hide_index=True,
        )
    else:
        st.info("No emerging rules.")

with dormant_tab:
    dormant_df = pd.DataFrame(intel.get("dormant_rules", []))
    if not dormant_df.empty:
        st.dataframe(
            dormant_df[["id", "title", "category", "confidence", "last_fired_days_ago"]],
            use_container_width=True,
            hide_index=True,
        )
    else:
        st.success("No dormant rules older than 30 days.")

st.subheader("Architecture Decision Impact")
adr_df = pd.DataFrame(intel.get("architecture_impact", []))
if not adr_df.empty:
    st.dataframe(adr_df, use_container_width=True, hide_index=True)

st.subheader("Learning Timeline")
learning = pd.DataFrame(intel.get("learning_timeline", []))
if not learning.empty:
    st.line_chart(learning, x="step", y="confidence", color="rule")
    st.dataframe(learning, use_container_width=True, hide_index=True)

st.subheader("Developer Interaction Map")
dev_df = pd.DataFrame(intel.get("developer_interactions", []))
if not dev_df.empty:
    st.dataframe(dev_df, use_container_width=True, hide_index=True)
    for dev in intel.get("developer_interactions", []):
        with st.expander(dev["name"]):
            st.write(dev["profile"])
            st.metric("Security Acceptance", f"{dev['security_acceptance']}%")
            st.metric("Style Rejection", f"{dev['style_rejection']}%")
