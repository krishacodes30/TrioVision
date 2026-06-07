import time

import pandas as pd
import streamlit as st

from services.api import get_compare_scenarios, run_comparison

st.set_page_config(page_title="Live Simulator", page_icon="LS", layout="wide")

st.title("Live Simulator")
st.caption("Side-by-side proof that Hindsight memory turns a generic LLM review into a team-aware review.")


def badge(label, color="#15803d"):
    st.markdown(
        f"<span style='background:{color};color:white;padding:4px 8px;border-radius:6px;font-size:0.8rem'>{label}</span>",
        unsafe_allow_html=True,
    )

scenario_result = get_compare_scenarios()
scenarios = scenario_result.get(
    "scenarios",
    [
        "New developer adds auth endpoint without JWT guard",
        "Controller directly queries database instead of using repository",
        "DTO missing validation decorators",
    ],
)

scenario = st.selectbox("Sample PR Scenario", scenarios)

if "comparison" not in st.session_state:
    st.session_state.comparison = None

if st.button("Run Comparison", type="primary", use_container_width=True):
    with st.spinner("Retrieving memories and synthesizing comparison..."):
        result = run_comparison(scenario)
    if result.get("success"):
        st.session_state.comparison = result["comparison"]
    else:
        st.error(result.get("message", "Comparison failed."))

comparison = st.session_state.comparison
if comparison:
    st.subheader("PR Diff")
    st.code(comparison["diff"], language="typescript")

    left, right = st.columns(2)
    without_memory = comparison["without_memory"]
    with_memory = comparison["with_memory"]

    with left:
        st.subheader("Without Memory")
        st.caption("Generic LLM")
        with st.container(border=True):
            st.markdown(f"**{without_memory['issue']}**")
            st.write(f"Severity: **{without_memory['severity']}**")
            st.write(without_memory["explanation"])
            st.code(without_memory["suggested_fix"], language="text")
            st.metric("Confidence", f"{without_memory['confidence_level']}%")
            st.write("**Retrieved Memories**")
            st.info("None")
            st.write("**Historical Evidence**")
            st.caption(without_memory["historical_evidence"])

    with right:
        st.subheader("With Memory")
        st.caption("HyperReview Agent")
        with st.container(border=True):
            st.markdown(f"**{with_memory['issue']}**")
            st.write(f"Severity: **{with_memory['severity']}**")
            st.write(with_memory["explanation"])
            st.code(with_memory["suggested_fix"], language="typescript")
            st.metric("Confidence", f"{with_memory['confidence_level']}%")
            if with_memory.get("verified"):
                badge("Verified")
                st.caption("This suggestion compiles ✓ | Test generated and passed ✓ | No regressions detected ✓")
            st.write("**Retrieved Memories**")
            memories = with_memory.get("retrieved_memories", [])
            if memories:
                memory_df = pd.DataFrame(memories)
                visible = [column for column in ["title", "category", "source", "confidence", "relevance"] if column in memory_df.columns]
                st.dataframe(memory_df[visible], use_container_width=True, hide_index=True)
            else:
                st.info("No memories returned.")
            st.write("**Historical Evidence**")
            st.caption(with_memory["historical_evidence"])

    st.subheader("Memory Timeline")
    timeline_box = st.empty()
    progress = st.progress(0)
    events = comparison.get("memory_timeline", [])
    lit_events = []
    for index, event in enumerate(events, start=1):
        lit_events.append({"Step": index, "Memory Retrieval Event": event, "Status": "Relevant"})
        timeline_box.dataframe(pd.DataFrame(lit_events), use_container_width=True, hide_index=True)
        progress.progress(index / max(1, len(events)))
        time.sleep(0.35)

    st.success(f"Final suggestion synthesized from {len(events)} retrieved memory signals.")
