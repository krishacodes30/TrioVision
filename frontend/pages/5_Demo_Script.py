import streamlit as st

st.set_page_config(page_title="Demo Script", page_icon="DS", layout="wide")

st.title("60 Second Demo Script")

steps = [
    ("1. Show memory", "Rule: Always validate DTO fields. Accepted 15 times. Confidence 88%."),
    ("2. Paste code", "export class CreateUserDto { username:string }"),
    ("3. Run review", "AI suggests @IsString() because the team accepted this pattern before."),
    ("4. Click Accept", "Reviewer feedback is stored as hindsight memory."),
    ("5. Show learning", "Rule confidence moves from 88% to 91%."),
]

for title, body in steps:
    with st.container(border=True):
        st.write(f"**{title}**")
        st.write(body)
