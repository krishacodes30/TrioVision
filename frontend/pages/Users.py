import streamlit as st

from services.api import (
    get_users,
    create_user
)

st.title("Users")

name = st.text_input("Name")
email = st.text_input("Email")

if st.button("Create User"):

    result = create_user({
        "name": name,
        "email": email
    })

    st.success("User Created")

try:
    users = get_users()

    st.subheader("Users")

    st.dataframe(users)

except Exception as e:
    st.error(str(e))