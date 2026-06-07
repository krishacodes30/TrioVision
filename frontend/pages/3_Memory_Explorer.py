import pandas as pd
import streamlit as st

from services.api import get_memory, get_memory_status, search_memory, seed_memory

st.set_page_config(page_title="Memory Explorer", page_icon="ME", layout="wide")

st.title("Memory Explorer")
st.caption("Inspect why a memory matched, what code pattern triggered it, and which historical reviews support it.")

status = get_memory_status()
provider = status.get("provider", "local_fallback")
if provider == "hindsight":
    st.success(f"Hindsight Cloud connected to bank `{status.get('bank_id')}`")
else:
    st.warning("Running in local fallback mode. Add Hindsight env vars to satisfy the hackathon memory requirement.")

if st.button("Seed Hindsight Demo Memories", type="primary", use_container_width=True):
    seed_result = seed_memory()
    if seed_result.get("seeded"):
        st.success(f"Seeded {seed_result.get('count')} memories into Hindsight.")
    else:
        st.error(seed_result.get("message", seed_result.get("error", "Could not seed Hindsight.")))

memory = get_memory()
if not memory.get("success"):
    st.error(memory.get("message", "Could not load memory."))
    st.stop()

st.subheader("Stored Rule Memories")
for rule in memory.get("memories", []):
    with st.container(border=True):
        cols = st.columns([3, 1, 1, 1])
        cols[0].write(f"**{rule['id']} - {rule['title']}**")
        cols[1].metric("Accepted", rule["accepted"])
        cols[2].metric("Rejected", rule["rejected"])
        cols[3].metric("Confidence", f"{rule['confidence']}%")
        st.caption(rule["description"])
        with st.expander("Rule provenance and evidence"):
            st.write(f"Origin: {rule.get('origin', 'Unknown')}")
            st.write(f"First occurrence: {rule.get('first_occurrence', 'Unknown')}")
            st.write(f"Last occurrence: {rule.get('last_occurrence', 'Unknown')}")
            st.write(f"Matching code pattern: `{rule.get('matching_code_pattern', 'Not recorded')}`")
            st.write("Historical review references:")
            for ref in rule.get("created_by_reviews", []):
                st.write(f"- {ref}")
            st.write("Evidence from previous reviews:")
            for item in rule.get("historical_examples", rule.get("evidence", [])):
                st.write(f"- {item}")

st.subheader("Search Relevant Memory")
query = st.text_area(
    "Current PR or code",
    value="export class CreateUserDto { username:string }",
    height=160,
)
if st.button("Find Memories", type="primary"):
    result = search_memory("TrioVision API", query)
    if result.get("success"):
        matches = result.get("memories", [])
        st.caption(f"Provider: {result.get('provider', provider)}")
        if matches:
            for index, match in enumerate(matches, start=1):
                with st.container(border=True):
                    st.write(f"**Rank {index}: {match.get('title')}**")
                    cols = st.columns(4)
                    cols[0].metric("Rule ID", match.get("id", "n/a"))
                    cols[1].metric("Semantic Similarity", f"{match.get('semantic_similarity', match.get('relevance', 0))}%")
                    cols[2].metric("Confidence", f"{match.get('confidence', 0)}%")
                    cols[3].metric("Accepted", match.get("accepted", 0))
                    st.write(f"Why matched: {match.get('why_matched', 'Semantic memory match')}")
                    st.write(f"Matching code pattern: `{match.get('matching_code_pattern', 'Semantic recall')}`")
                    refs = match.get("historical_review_references", [])
                    if refs:
                        st.write("Historical review references:")
                        for ref in refs:
                            st.write(f"- {ref}")
        else:
            st.info("No highly relevant memories found.")
    else:
        st.error(result.get("message", "Search failed."))
