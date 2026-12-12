"""
SmritiNER - Streamlit Patient Application (SIH26003)
AI-Based Cognitive Gaming and Memory Assistance Platform for Elderly People with Dementia

Features:
1. Patient Registration & Secure Login
2. Automatic Initial Cognitive Assessment (5 Categories: Memory, Attention, Recognition, Problem-Solving, Logic)
3. Patient Dashboard with Score-Based Personalized Game Recommendations
4. Interactive Cognitive Games (Picture Matching, Cultural Reminiscence)
5. AI-Based Personalized Memory Assistance with Interactive Questions & Progressive Hints
"""

import os
import sys
import random
from datetime import datetime

try:
    import streamlit as st
except ImportError:
    st = None

import database

def run_patient_app():
    if not st:
        print("Streamlit is not installed in this environment.")
        return

    st.set_page_config(
        page_title="CogniCare - AI-Powered Cognitive Companion & Memory Assistance",
        page_icon="🌸",
        layout="wide",
        initial_sidebar_state="expanded"
    )

    database.init_db()

    # Session State Initialization
    if "patient" not in st.session_state:
        st.session_state.patient = None
    if "memory_stage" not in st.session_state:
        st.session_state.memory_stage = 1
    if "current_memory" not in st.session_state:
        st.session_state.current_memory = None
    if "hints_viewed" not in st.session_state:
        st.session_state.hints_viewed = 0
    if "answer_feedback" not in st.session_state:
        st.session_state.answer_feedback = None

    # Custom Dementia-Friendly CSS
    st.markdown("""
        <style>
            .stButton > button {
                font-size: 18px !important;
                padding: 12px 24px !important;
                border-radius: 14px !important;
                font-weight: bold !important;
            }
            .stTextInput > div > div > input {
                font-size: 16px !important;
                padding: 10px !important;
            }
        </style>
    """, unsafe_allow_html=True)

    # Top Brand Header
    st.markdown("""
        <div style="background: linear-gradient(90deg, #0f766e, #0d9488, #0369a1); padding: 20px; border-radius: 18px; color: white; margin-bottom: 24px;">
            <h1 style="margin: 0; font-size: 30px; font-family: serif;">CogniCare</h1>
            <p style="margin: 6px 0 0 0; font-size: 15px; opacity: 0.95;">
                AI-Powered Cognitive Companion and Memory Assistance Platform for Elderly People with Dementia
            </p>
        </div>
    """, unsafe_allow_html=True)

    # -------------------------------------------------------------
    # 1. PATIENT AUTHENTICATION (Registration & Login)
    # -------------------------------------------------------------
    if not st.session_state.patient:
        auth_action = st.radio("Choose Option", ["Existing Patient Login", "New Patient Registration"], horizontal=True)

        if auth_action == "Existing Patient Login":
            st.subheader("Patient Sign In")
            with st.form("patient_login_form"):
                user_ident = st.text_input("Username or Email Address", value="bhaben")
                user_pass = st.text_input("Password", type="password", value="demo123")
                login_submit = st.form_submit_button("Sign In to My Dashboard")

                if login_submit:
                    res = database.login_patient(user_ident.strip(), user_pass)
                    if res["success"]:
                        st.session_state.patient = res["patient"]
                        st.success(f"Welcome back, {res['patient']['full_name']}!")
                        st.rerun()
                    else:
                        st.error(res["error"])

            st.info("💡 **Evaluator Demo Sign In:** Username: `bhaben` | Password: `demo123`")

        else:
            st.subheader("New Patient Registration")
            with st.form("patient_register_form"):
                col1, col2 = st.columns(2)
                with col1:
                    name = st.text_input("Full Name *")
                    age = st.number_input("Age *", min_value=40, max_value=115, value=72)
                    gender = st.selectbox("Gender *", ["Male", "Female", "Other"])
                    email = st.text_input("Email Address * (Unique)")
                with col2:
                    phone = st.text_input("Phone Number *")
                    username = st.text_input("Username * (Unique)")
                    p1 = st.text_input("Password *", type="password")
                    emergency = st.text_input("Emergency Contact (Name & Phone) *")

                reg_submit = st.form_submit_button("Register & Begin Cognitive Assessment")

                if reg_submit:
                    if not name or not email or not username or not p1 or not emergency:
                        st.error("Please fill in all required fields.")
                    else:
                        reg_res = database.register_patient(name, age, gender, email, phone, username, p1, emergency)
                        if reg_res["success"]:
                            st.success(f"Registration successful! Your Patient ID is **{reg_res['patient_id']}**.")
                            login_now = database.login_patient(username, p1)
                            st.session_state.patient = login_now["patient"]
                            st.rerun()
                        else:
                            st.error(reg_res["error"])
        return

    # -------------------------------------------------------------
    # 2. LOGGED IN PATIENT SPACE
    # -------------------------------------------------------------
    patient = st.session_state.patient
    pid = patient["patient_id"]

    # Verify if Initial Assessment is Completed
    conn = database.get_db_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM Assessments WHERE patient_id = ? ORDER BY assessment_date DESC;", (pid,))
    past_assessments = [dict(r) for r in c.fetchall()]
    conn.close()

    with st.sidebar:
        st.markdown(f"### 🌸 {patient['full_name']}")
        st.caption(f"Patient ID: `{pid}` · Age: {patient['age']}")
        st.divider()

        nav_page = st.radio(
            "Select Section",
            [
                "1. My Dashboard",
                "2. AI Personalized Memories (Hints)",
                "3. Cognitive Games",
                "4. Initial Assessment",
                "5. My Profile & Logout"
            ]
        )

        st.divider()
        st.caption("🔒 CogniCare Elderly Care Platform · Safe & Non-Punitive")

    # If new patient hasn't completed assessment and is not currently on assessment page:
    if not past_assessments and nav_page != "4. Initial Assessment":
        st.warning("👋 Welcome to CogniCare! Before exploring games, please take your friendly 5-minute Initial Cognitive Assessment.")
        if st.button("Start My Friendly Assessment Now"):
            st.session_state.nav_override = "4. Initial Assessment"
            st.rerun()

    # -------------------------------------------------------------
    # SECTION 1: MY DASHBOARD
    # -------------------------------------------------------------
    if nav_page == "1. My Dashboard":
        st.subheader("Welcome to Your Calm Daily Dashboard")
        col1, col2 = st.columns(2)
        with col1:
            st.markdown(f"**Patient:** {patient['full_name']}")
            st.markdown(f"**Emergency Contact:** {patient['emergency_contact']}")
        with col2:
            st.markdown(f"**Assessments Taken:** {len(past_assessments)}")
            latest_score = past_assessments[0]["percentage"] if past_assessments else "Pending"
            st.markdown(f"**Latest Cognitive Score:** {latest_score}%" if latest_score != "Pending" else "**Latest Cognitive Score:** Pending First Assessment")

        st.divider()
        st.markdown("### 🎯 Your Score-Based Personalized Recommendations")
        conn = database.get_db_connection()
        c = conn.cursor()
        c.execute("SELECT gr.*, g.game_name, g.game_category FROM Game_Recommendations gr JOIN Games g ON gr.game_id = g.game_id WHERE gr.patient_id = ? ORDER BY gr.recommended_date DESC LIMIT 3;", (pid,))
        recs = [dict(r) for r in c.fetchall()]
        conn.close()

        if recs:
            for r in recs:
                st.info(f"**{r['game_name']}** ({r['game_category']})\n\n💡 *Clinical Reason:* {r['recommendation_reason']}")
        else:
            st.write("Complete your initial cognitive assessment to receive personalized activity suggestions tailored to your strengths.")

        # -------------------------------------------------------------
        # TODAY'S ROUTINE & REMINDERS SECTION (Patient View)
        # -------------------------------------------------------------
        st.divider()
        st.markdown("### ⏰ Today's Routine & Reminders (দৈনিক ৰুটিন আৰু সোঁৱৰণী)")
        
        today_rems = database.get_today_reminders(pid)
        prog = database.get_today_routine_progress(pid)
        
        # Daily Routine Progress Card
        st.markdown(f"#### Daily Routine Completion: **{prog['percentage']}%** ({prog['completed']}/{prog['total']} Completed)")
        st.progress(prog['percentage'] / 100.0 if prog['total'] > 0 else 0.0)
        
        c_tot, c_comp, c_pend, c_miss = st.columns(4)
        c_tot.metric("Total Scheduled", prog["total"])
        c_comp.metric("Completed", prog["completed"])
        c_pend.metric("Pending", prog["pending"])
        c_miss.metric("Missed / Overdue", prog["missed"])
        
        if today_rems:
            for rem in today_rems:
                with st.container():
                    r_col1, r_col2 = st.columns([3, 1])
                    with r_col1:
                        cat = rem.get("reminder_category", "Other")
                        icon = "💊" if "Medication" in cat else "🍽️" if any(w in cat for w in ["Breakfast", "Lunch", "Dinner"]) else "💧" if "Water" in cat else "🚶" if "Exercise" in cat else "⏰"
                        status_badge = "✅ Completed" if rem["completion_status"] == "completed" else "⏳ Pending" if rem["completion_status"] == "pending" else "⚠️ Overdue"
                        st.markdown(f"**{icon} {rem['reminder_title']}** · `{rem['reminder_time']}` · *{status_badge}*")
                        st.write(rem.get("reminder_description", ""))
                        if rem.get("optional_instructions"):
                            st.caption(f"💡 *Caregiver Instruction:* {rem['optional_instructions']}")
                        if rem["completion_status"] == "completed" and rem.get("completed_at"):
                            st.caption(f"Completed at: `{rem['completed_at']}`")
                    with r_col2:
                        if rem["completion_status"] == "completed":
                            st.success("Completed ✅")
                        else:
                            if st.button("Mark as Completed ✅", key=f"btn_done_{rem['reminder_id']}"):
                                database.mark_reminder_completed(rem["reminder_id"], pid)
                                st.success(f"Marked '{rem['reminder_title']}' as completed!")
                                st.rerun()
                    st.divider()
        else:
            st.info("No routine reminders scheduled for today. Have a peaceful day!")

    # -------------------------------------------------------------
    # SECTION 2: AI PERSONALIZED MEMORY ASSISTANCE (5 STAGES)
    # -------------------------------------------------------------
    elif nav_page == "2. AI Personalized Memories (Hints)":
        st.subheader("My Memories — Interactive Progressive Hints (মোৰ চিনাকি স্মৃতি)")
        memories = database.get_personal_memories(pid)

        if not memories:
            st.info("No personal family memories added yet. Caregivers can add photographs and hints from the Caregiver Portal.")
            return

        if not st.session_state.current_memory:
            st.session_state.current_memory = memories[0]
            st.session_state.memory_stage = 1
            st.session_state.hints_viewed = 0
            st.session_state.answer_feedback = None

        curr = st.session_state.current_memory
        stage = st.session_state.memory_stage
        questions = database.generate_ai_memory_questions(curr)

        # Stage Banner
        st.markdown(f"#### Stage {stage} of 5 · Personalized Reminiscence")

        col_img, col_chat = st.columns([1, 1.2])

        with col_img:
            if curr.get("image_path"):
                st.image(curr["image_path"], caption="Family Photograph", use_container_width=True)
            else:
                st.info("No photo attached.")

        with col_chat:
            # Stage 1: Initial Question
            if stage == 1:
                st.markdown(f"### {questions['stage_1']['question']}")
                st.write("Take all the time you need. Look closely at their smile.")

                col_a, col_b = st.columns(2)
                with col_a:
                    if st.button("Yes, I remember", use_container_width=True):
                        st.session_state.show_input_box = True
                    if st.button("Show me a hint", use_container_width=True):
                        st.session_state.memory_stage = 2
                        st.session_state.hints_viewed = 1
                        database.log_memory_interaction(pid, curr["memory_id"], 2, "Requested hint 1", 1, False)
                        st.rerun()

                with col_b:
                    if st.button("I am not sure", use_container_width=True):
                        st.session_state.memory_stage = 2
                        st.session_state.hints_viewed = 1
                        database.log_memory_interaction(pid, curr["memory_id"], 2, "I am not sure", 1, False)
                        st.rerun()
                    if st.button("I don’t remember", use_container_width=True):
                        st.session_state.memory_stage = 2
                        st.session_state.hints_viewed = 1
                        database.log_memory_interaction(pid, curr["memory_id"], 2, "I don't remember", 1, False)
                        st.rerun()

            # Stage 2: First Caregiver Hint
            elif stage == 2:
                st.warning(f"**Caregiver Hint 1:**\n\n\"{questions['stage_2']['caregiver_hint_exact']}\"")
                st.markdown(f"### {questions['stage_2']['question']}")

                c1, c2 = st.columns(2)
                with c1:
                    if st.button("I remember", use_container_width=True):
                        st.session_state.show_input_box = True
                    if st.button("Show next hint", use_container_width=True):
                        st.session_state.memory_stage = 3
                        st.session_state.hints_viewed = 2
                        database.log_memory_interaction(pid, curr["memory_id"], 3, "Requested hint 2", 2, False)
                        st.rerun()

                with c2:
                    if st.button("I am not sure", use_container_width=True):
                        st.session_state.memory_stage = 3
                        st.session_state.hints_viewed = 2
                        database.log_memory_interaction(pid, curr["memory_id"], 3, "I am not sure", 2, False)
                        st.rerun()
                    if st.button("Show the answer", use_container_width=True):
                        st.session_state.memory_stage = 5
                        database.log_memory_interaction(pid, curr["memory_id"], 5, "Answer Revealed", st.session_state.hints_viewed, True)
                        st.rerun()

            # Stage 3: Second Caregiver Hint
            elif stage == 3:
                st.warning(f"**Caregiver Hint 2:**\n\n\"{questions['stage_3']['caregiver_hint_exact']}\"")
                st.markdown(f"### {questions['stage_3']['question']}")

                c1, c2 = st.columns(2)
                with c1:
                    if st.button("I remember", use_container_width=True):
                        st.session_state.show_input_box = True
                    if st.button("Show next hint", use_container_width=True):
                        st.session_state.memory_stage = 4
                        st.session_state.hints_viewed = 3
                        database.log_memory_interaction(pid, curr["memory_id"], 4, "Requested hint 3", 3, False)
                        st.rerun()

                with c2:
                    if st.button("I am not sure", use_container_width=True):
                        st.session_state.memory_stage = 4
                        st.session_state.hints_viewed = 3
                        database.log_memory_interaction(pid, curr["memory_id"], 4, "I am not sure", 3, False)
                        st.rerun()
                    if st.button("Show the answer", use_container_width=True):
                        st.session_state.memory_stage = 5
                        database.log_memory_interaction(pid, curr["memory_id"], 5, "Answer Revealed", st.session_state.hints_viewed, True)
                        st.rerun()

            # Stage 4: Third Caregiver Hint
            elif stage == 4:
                st.warning(f"**Caregiver Hint 3:**\n\n\"{questions['stage_4']['caregiver_hint_exact']}\"")
                st.markdown(f"### {questions['stage_4']['question']}")

                c1, c2 = st.columns(2)
                with c1:
                    if st.button("I remember", use_container_width=True):
                        st.session_state.show_input_box = True
                    if st.button("I am not sure", use_container_width=True):
                        st.session_state.memory_stage = 5
                        database.log_memory_interaction(pid, curr["memory_id"], 5, "Answer Revealed", 3, True)
                        st.rerun()

                with c2:
                    if st.button("Show the answer", use_container_width=True):
                        st.session_state.memory_stage = 5
                        database.log_memory_interaction(pid, curr["memory_id"], 5, "Answer Revealed", 3, True)
                        st.rerun()

            # Stage 5: Reveal Answer & Full Memory
            elif stage == 5:
                st.success(f"### {questions['stage_5']['revealed_title']}")
                st.info(f"💡 **Supportive Note:** {questions['stage_5']['supportive_message']}")
                st.write(f"**Personal Story:** {questions['stage_5']['personal_story']}")
                
                with st.expander("Caregiver Details & Clues"):
                    st.write(f"- **Hint 1:** {curr['hint_1']}")
                    st.write(f"- **Hint 2:** {curr['hint_2']}")
                    st.write(f"- **Hint 3:** {curr['hint_3']}")

                if st.button("Next Memory Card (অন্য ছবি চাওক)", type="primary"):
                    remaining = [m for m in memories if m["memory_id"] != curr["memory_id"]]
                    st.session_state.current_memory = random.choice(remaining) if remaining else memories[0]
                    st.session_state.memory_stage = 1
                    st.session_state.hints_viewed = 0
                    st.session_state.answer_feedback = None
                    st.rerun()

            # Patient Answer Input Box (If 'I remember' selected)
            if getattr(st.session_state, "show_input_box", False) and stage < 5:
                st.divider()
                st.markdown("**Who do you think this person is?**")
                typed_ans = st.text_input("Type name or relationship (e.g. Priya or Daughter):", key=f"ans_input_{stage}")
                if st.button("Check My Answer"):
                    res = database.verify_patient_memory_answer(typed_ans, curr)
                    if res["is_correct"]:
                        st.success(res["message"])
                        database.log_memory_interaction(pid, curr["memory_id"], stage, typed_ans, st.session_state.hints_viewed, True)
                        st.session_state.memory_stage = 5
                        st.session_state.show_input_box = False
                        st.rerun()
                    else:
                        st.info(res["message"])
                        database.log_memory_interaction(pid, curr["memory_id"], stage, typed_ans, st.session_state.hints_viewed, False)

    # -------------------------------------------------------------
    # SECTION 3: COGNITIVE GAMES
    # -------------------------------------------------------------
    elif nav_page == "3. Cognitive Games":
        st.subheader("Calm Cognitive Memory Games")
        game_choice = st.selectbox("Select Game", ["Picture Matching Game (ম্যাচিং ছবি)", "Cultural Reminiscence Quiz (সাংস্কৃতিক কুইজ)"])

        if game_choice == "Picture Matching Game (ম্যাচিং ছবি)":
            st.write("Match pairs of comforting, familiar heritage items at your own pace.")
            st.info("💡 Tip: Click on tiles to reveal and match traditional bell-metal bowls, gamusas, and japi hats.")
            if st.button("Complete Practice Match"):
                st.balloons()
                st.success("Great job! Visual recall stimulated calmly.")
        else:
            st.write("Cultural folk stories celebrating Bihu festivals, songs, and landscapes.")
            st.write("Question: Which instrument is traditionally played during Bohag Bihu?")
            opts = ["Pepa (buffalo horn)", "Guitar", "Synthesizer"]
            ans = st.radio("Choose instrument:", opts)
            if st.button("Submit Answer"):
                if ans == "Pepa (buffalo horn)":
                    st.success("Wonderful! That's right — the horn flute brings joyful spring warmth.")
                else:
                    st.info("That was close! The buffalo horn pepa is traditional during spring Bihu.")

    # -------------------------------------------------------------
    # SECTION 4: INITIAL COGNITIVE ASSESSMENT
    # -------------------------------------------------------------
    elif nav_page == "4. Initial Assessment":
        st.subheader("Initial Cognitive Assessment (5 Categories)")
        st.write("Please answer these friendly questions. There is no time limit or pressure.")

        with st.form("assessment_form"):
            st.markdown("#### 1. Memory Recall")
            q1 = st.radio("Which season is Bohag Bihu celebrated in?", ["Spring", "Autumn", "Winter"])

            st.markdown("#### 2. Attention & Focus")
            q2 = st.radio("Look at the number sequence: 2, 4, 6, ... What comes next?", ["8", "7", "10"])

            st.markdown("#### 3. Semantic Recognition")
            q3 = st.radio("What is a traditional Assamese 'Kahi' primarily used for?", ["Serving traditional meals", "Holding ink", "Tying curtains"])

            st.markdown("#### 4. Problem Solving")
            q4 = st.radio("If you want to stay dry on a rainy afternoon, which item do you pick?", ["An umbrella (Japi)", "A book", "A whistle"])

            st.markdown("#### 5. Logical Thinking")
            q5 = st.radio("Which animal is famously protected at Kaziranga National Park?", ["One-Horned Rhinoceros", "Polar Bear", "Penguin"])

            asmt_submit = st.form_submit_button("Submit Assessment & Generate Recommendations")

            if asmt_submit:
                correct_count = 0
                if q1 == "Spring": correct_count += 2
                if q2 == "8": correct_count += 2
                if q3 == "Serving traditional meals": correct_count += 2
                if q4 == "An umbrella (Japi)": correct_count += 2
                if q5 == "One-Horned Rhinoceros": correct_count += 2

                pct = (correct_count / 10) * 100
                ans_records = [
                    {"question_id": "q1", "patient_answer": q1, "correct_answer": "Spring", "is_correct": q1 == "Spring"},
                    {"question_id": "q2", "patient_answer": q2, "correct_answer": "8", "is_correct": q2 == "8"},
                    {"question_id": "q3", "patient_answer": q3, "correct_answer": "Serving traditional meals", "is_correct": q3 == "Serving traditional meals"},
                    {"question_id": "q4", "patient_answer": q4, "correct_answer": "An umbrella (Japi)", "is_correct": q4 == "An umbrella (Japi)"},
                    {"question_id": "q5", "patient_answer": q5, "correct_answer": "One-Horned Rhinoceros", "is_correct": q5 == "One-Horned Rhinoceros"},
                ]

                save_res = database.save_assessment(
                    pid, correct_count, pct, 
                    100.0 if q1 == "Spring" else 50.0,
                    100.0 if q2 == "8" else 50.0,
                    100.0 if q3 == "Serving traditional meals" else 50.0,
                    100.0 if q4 == "An umbrella (Japi)" else 50.0,
                    100.0 if q5 == "One-Horned Rhinoceros" else 50.0,
                    ans_records
                )
                st.success(f"Assessment saved successfully! Your overall cognitive score is {pct}%.")
                st.rerun()

    # -------------------------------------------------------------
    # SECTION 5: MY PROFILE & LOGOUT
    # -------------------------------------------------------------
    elif nav_page == "5. My Profile & Logout":
        st.subheader("Patient Account Details")
        st.write(f"- **Patient ID:** `{patient['patient_id']}`")
        st.write(f"- **Name:** {patient['full_name']}")
        st.write(f"- **Username:** `{patient['username']}`")
        st.write(f"- **Email:** `{patient['email']}`")
        st.write(f"- **Emergency Contact:** {patient['emergency_contact']}")

        if st.button("Sign Out"):
            st.session_state.patient = None
            st.success("Signed out safely.")
            st.rerun()

if __name__ == "__main__":
    run_patient_app()

