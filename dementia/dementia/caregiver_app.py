"""
SmritiNER - Streamlit Caregiver Management Portal (SIH26003)
AI-Based Cognitive Gaming and Memory Assistance Platform for Elderly People with Dementia

Features:
1. Caregiver Registration & Login
2. Dedicated Caregiver Dashboard
3. Patient Selection & Read-Only Clinical Progress Telemetry
4. Progress Report Generation & Download
5. Personalized Family Memory Card Management (Add, View, Edit, Delete with 3 Progressive Hints)
6. My Account & Secure Logout
"""

import os
import sqlite3
from datetime import datetime

try:
    import pandas as pd
except ImportError:
    pd = None

try:
    import streamlit as st
except ImportError:
    st = None

import database

def run_streamlit_app():
    if not st:
        print("Streamlit is not installed in the current Python environment.")
        print("To run this portal via Streamlit, install: pip install streamlit pandas")
        return

    st.set_page_config(
        page_title="CogniCare - Caregiver Portal",
        page_icon="🛡️",
        layout="wide",
        initial_sidebar_state="expanded"
    )

    database.init_db()

    # Session State Initialization
    if "caregiver" not in st.session_state:
        st.session_state.caregiver = None
    if "monitored_patient" not in st.session_state:
        st.session_state.monitored_patient = None
    if "selected_patient_id" not in st.session_state:
        st.session_state.selected_patient_id = None

    # Top Brand Header
    st.markdown("""
        <div style="background: linear-gradient(90deg, #134e4a, #0f766e); padding: 20px; border-radius: 16px; color: white; margin-bottom: 24px;">
            <h1 style="margin: 0; font-size: 28px;">CogniCare — Caregiver Management Portal</h1>
            <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">
                DPDP Act 2023 Compliant · Read-Only Patient Clinical Monitoring & Memory Assistant
            </p>
        </div>
    """, unsafe_allow_html=True)

    # -------------------------------------------------------------
    # Caregiver Authentication (3-Field Login & Registration)
    # -------------------------------------------------------------
    if not st.session_state.caregiver:
        auth_mode = st.radio("Select Portal Action", ["Caregiver Login", "Caregiver Registration"], horizontal=True)

        if auth_mode == "Caregiver Login":
            st.subheader("Authorized Caregiver Sign In (3-Field Verification)")
            with st.form("login_form"):
                cg_user = st.text_input("1. Caregiver Username", value="priya")
                pat_user = st.text_input("2. Patient Username (Authorized Monitoring)", value="bhaben")
                password = st.text_input("3. Password", type="password", value="demo123")
                submit = st.form_submit_button("Sign In to Portal")

                if submit:
                    res = database.login_caregiver_with_patient(cg_user.strip(), pat_user.strip(), password)
                    if res["success"]:
                        st.session_state.caregiver = res["caregiver"]
                        st.session_state.monitored_patient = res["patient"]
                        st.session_state.selected_patient_id = res["patient"]["patient_id"]
                        st.success(f"Welcome back, {res['caregiver']['caregiver_name']}! Authorized for patient: {res['patient']['full_name']}")
                        st.rerun()
                    else:
                        st.error(res["error"])

            st.info("💡 **Quick Demo Fill:** Caregiver: `priya` | Patient: `bhaben` | Password: `demo123`")

        else:
            st.subheader("New Caregiver Registration")
            with st.form("register_form"):
                name = st.text_input("Caregiver Full Name *")
                username = st.text_input("Username * (Unique)")
                email = st.text_input("Email Address * (Unique)")
                p1 = st.text_input("Password *", type="password")
                p2 = st.text_input("Confirm Password *", type="password")
                submit_reg = st.form_submit_button("Create Caregiver Account")

                if submit_reg:
                    if not name or not username or not email or not p1:
                        st.error("Please fill in all required fields.")
                    elif p1 != p2:
                        st.error("Passwords do not match.")
                    else:
                        reg_res = database.register_caregiver(name, username, email, p1)
                        if reg_res["success"]:
                            st.success(f"Account created successfully! Caregiver ID: {reg_res['caregiver_id']}")
                            st.info("Please sign in with your credentials and authorized patient username.")
                        else:
                            st.error(reg_res["error"])
        return

    # -------------------------------------------------------------
    # Logged In Caregiver Space
    # -------------------------------------------------------------
    cg = st.session_state.caregiver
    assigned_patients = database.get_caregiver_patients(cg["caregiver_id"])

    # Sidebar Navigation Menu (Section 8 of Specification)
    with st.sidebar:
        st.markdown(f"**Caregiver:** {cg['caregiver_name']}")
        st.caption(f"ID: `{cg['caregiver_id']}`")
        st.divider()

        nav_choice = st.radio(
            "Caregiver Navigation Menu",
            [
                "1. Caregiver Dashboard",
                "2. Registered Patients",
                "3. Patient Progress Reports",
                "4. Download Reports (PDF/Text)",
                "5. Manage Patient Memories",
                "6. Manage Reminders & Daily Routine",
                "7. Physical Exercise Therapy & Care Plan",
                "8. My Account",
                "9. Logout"
            ]
        )

        st.divider()
        st.caption("🔒 **Role Boundary:** Caregivers have read-only access to patient assessments and telemetry. Cognitive gameplay is restricted to patients.")

    # 1. Caregiver Dashboard
    if nav_choice == "1. Caregiver Dashboard":
        st.subheader("Caregiver Operations Dashboard")
        col1, col2, col3 = st.columns(3)
        col1.metric("Assigned Patients", len(assigned_patients))
        col2.metric("Active Caregiver", cg["caregiver_name"])
        col3.metric("Caregiver ID", cg["caregiver_id"])

        st.divider()
        st.markdown("### Quick Patient Selection")
        if assigned_patients:
            patient_options = {f"{p['full_name']} ({p['patient_id']})": p['patient_id'] for p in assigned_patients}
            selected_label = st.selectbox("Select Patient to Monitor", list(patient_options.keys()))
            st.session_state.selected_patient_id = patient_options[selected_label]
            st.success(f"Selected Patient: **{selected_label}**")
        else:
            st.warning("No patients assigned yet under this caregiver account.")

    # 2. Registered Patients
    elif nav_choice == "2. Registered Patients":
        st.subheader("Registered & Assigned Patients Directory")
        search = st.text_input("🔍 Search patient by Name or Patient ID")

        filtered = [
            p for p in assigned_patients 
            if search.lower() in p["full_name"].lower() or search.lower() in p["patient_id"].lower()
        ]

        if filtered:
            df = pd.DataFrame(filtered)[["patient_id", "full_name", "age", "gender", "phone", "emergency_contact"]]
            df.columns = ["Patient ID", "Full Name", "Age", "Gender", "Phone", "Emergency Contact"]
            st.dataframe(df, use_container_width=True)

            selected = st.selectbox("Select patient for deep progress review:", [p["patient_id"] for p in filtered])
            if st.button("Set as Active Patient"):
                st.session_state.selected_patient_id = selected
                st.success(f"Active patient updated to: {selected}")
        else:
            st.info("No matching registered patients found.")

    # 3. Patient Progress Reports
    elif nav_choice == "3. Patient Progress Reports":
        pid = st.session_state.selected_patient_id or (assigned_patients[0]["patient_id"] if assigned_patients else None)
        if not pid:
            st.warning("Please select a patient first.")
            return

        st.subheader(f"Clinical Progress Report for Patient: `{pid}`")
        conn = database.get_db_connection()
        c = conn.cursor()

        c.execute("SELECT * FROM Assessments WHERE patient_id = ? ORDER BY assessment_date DESC;", (pid,))
        assessments = [dict(r) for r in c.fetchall()]

        c.execute("SELECT * FROM Game_History WHERE patient_id = ? ORDER BY played_at DESC;", (pid,))
        sessions = [dict(r) for r in c.fetchall()]
        conn.close()

        if assessments:
            latest = assessments[0]
            st.markdown(f"#### Latest Cognitive Assessment Score: **{latest['percentage']}%** ({latest['total_score']}/10)")
            st.caption(f"Evaluated on {latest['assessment_date']}")

            col1, col2, col3, col4, col5 = st.columns(5)
            col1.metric("Memory", f"{latest['memory_score']}%")
            col2.metric("Attention", f"{latest['attention_score']}%")
            col3.metric("Recognition", f"{latest['recognition_score']}%")
            col4.metric("Problem-Solving", f"{latest['problem_solving_score']}%")
            col5.metric("Logic", f"{latest['logical_thinking_score']}%")

            st.divider()
            st.markdown("#### Longitudinal Assessment Trends")
            df_asmt = pd.DataFrame(assessments)[["assessment_date", "percentage", "memory_score", "attention_score"]]
            st.line_chart(df_asmt.set_index("assessment_date"))
        else:
            st.info("No assessment records available yet for this patient.")

        if sessions:
            st.divider()
            st.markdown("#### Game Playing History")
            df_sess = pd.DataFrame(sessions)[["played_at", "game_id", "accuracy", "completion_rate", "response_time"]]
            st.dataframe(df_sess, use_container_width=True)
        else:
            st.caption("No game session telemetry recorded yet.")

    # 4. Download Reports
    elif nav_choice == "4. Download Reports (PDF/Text)":
        pid = st.session_state.selected_patient_id or (assigned_patients[0]["patient_id"] if assigned_patients else None)
        st.subheader("Generate & Download Patient Clinical Report")

        if pid:
            report_content = f"""===================================================================
SMRITINER — PATIENT CLINICAL TELEMETRY REPORT
AI-Based Cognitive Gaming and Memory Assistance Platform for Dementia Care
===================================================================
Patient ID:        {pid}
Caregiver:         {cg['caregiver_name']} ({cg['caregiver_id']})
Report Date:       {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
===================================================================
1. Cognitive Assessment & Category Breakdown:
   - Retrieved directly from SQLite database (dementia.db)
2. Game Telemetry:
   - Accuracy, response time, and completion rates logged per session.
===================================================================
Confidential Medical Telemetry · DPDP Act 2023 Compliant
"""
            st.text_area("Report Preview", report_content, height=220)
            st.download_button(
                label=f"📥 Download {pid} Clinical Report",
                data=report_content,
                file_name=f"Clinical_Report_{pid}.txt",
                mime="text/plain"
            )
        else:
            st.warning("Please select a patient to generate report.")

    # 5. Manage Patient Memories
    elif nav_choice == "5. Manage Patient Memories":
        pid = st.session_state.selected_patient_id or (assigned_patients[0]["patient_id"] if assigned_patients else None)
        st.subheader(f"Manage Family Memory Cards for Patient: `{pid}`")

        if not pid:
            st.warning("Please select a patient.")
            return

        # Memory Activity Summary (Requirement 7)
        summary = database.get_memory_activity_summary(pid)
        col_s1, col_s2, col_s3, col_s4 = st.columns(4)
        col_s1.metric("Total Memory Cards", summary.get("total_cards", 0))
        col_s2.metric("Correct Attempts", summary.get("correct_attempts", 0))
        col_s3.metric("Incorrect Attempts", summary.get("incorrect_attempts", 0))
        col_s4.metric("Total Activities", summary.get("total_activities", 0))

        st.divider()

        memories = database.get_personal_memories(pid)
        interactions = database.get_memory_interactions(pid)
        attempts = database.get_memory_identification_attempts(pid)
        incorrect_attempts = [a for a in attempts if not a.get("is_correct")]

        tab1, tab2, tab3, tab4 = st.tabs([
            "View & Edit Existing Memories", 
            "+ Add New Memory Card", 
            "Memory Identification Alerts", 
            "Patient Interaction Telemetry"
        ])

        with tab1:
            if memories:
                for m in memories:
                    with st.expander(f"📸 {m['person_name']} ({m['relationship']})"):
                        col1, col2 = st.columns([1, 2])
                        with col1:
                            if m.get("image_path"):
                                st.image(m["image_path"], caption=m["person_name"], use_container_width=True)
                        with col2:
                            st.write(f"**Personal Story:** {m['personal_story']}")
                            st.write(f"- **Exact Hint 1:** `{m['hint_1']}`")
                            st.write(f"- **Exact Hint 2:** `{m['hint_2']}`")
                            st.write(f"- **Exact Hint 3:** `{m['hint_3']}`")

                        # Edit & Delete options
                        edit_col, del_col = st.columns(2)
                        with edit_col:
                            with st.popover(f"✏️ Edit {m['person_name']}"):
                                with st.form(f"edit_form_{m['memory_id']}"):
                                    en = st.text_input("Person Name", value=m["person_name"])
                                    er = st.text_input("Relationship", value=m["relationship"])
                                    es = st.text_area("Personal Story", value=m["personal_story"])
                                    eh1 = st.text_input("Hint 1", value=m["hint_1"])
                                    eh2 = st.text_input("Hint 2", value=m["hint_2"])
                                    eh3 = st.text_input("Hint 3", value=m["hint_3"])
                                    eimg = st.text_input("Image URL / Path", value=m["image_path"])
                                    save_edit = st.form_submit_button("Update Memory")

                                    if save_edit:
                                        database.update_personal_memory(m["memory_id"], en, er, es, eh1, eh2, eh3, eimg)
                                        st.success("Memory updated! Changes will appear in patient's next session.")
                                        st.rerun()

                        with del_col:
                            if st.button(f"🗑️ Delete Memory", key=f"del_{m['memory_id']}"):
                                database.delete_personal_memory(m["memory_id"])
                                st.warning("Memory deleted.")
                                st.rerun()
            else:
                st.info("No memory cards configured yet for this patient.")

        with tab2:
            st.markdown("#### Upload Family Photograph & Configure 9 Caregiver Inputs (Requirement 2)")
            with st.form("add_memory_form"):
                # Field 1: Patient Username
                pat_usernames = [p["username"] for p in assigned_patients] if assigned_patients else ["bhaben"]
                selected_user = st.selectbox("1. Patient Username * (Associate with Patient)", pat_usernames)
                pname = st.text_input("2. Person's Name *", placeholder="e.g. Priya")
                prel = st.selectbox("3. Relationship *", [
                    "Mother", "Father", "Daughter", "Son", "Grandson", "Granddaughter", 
                    "Friend", "Sister", "Brother", "Spouse", "Relative", "Other"
                ])
                pimg = st.text_input("4. Upload Family Photograph URL / Path *", value="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80")
                pstory = st.text_area("5. Personal Story or Meaningful Memory *", placeholder="e.g. Priya used to visit her grandmother every Sunday and spend time cooking together.")
                
                st.markdown("**Caregiver Progressive Hints (Displayed Word-for-Word):**")
                h1 = st.text_input("6. Hint 1 * (General Clue)", value="This person is someone very close to you.")
                h2 = st.text_input("7. Hint 2 * (Closer Family Context)", value="This person is part of your family.")
                h3 = st.text_input("8. Hint 3 * (Direct Identity Clue)", value="This person is your daughter.")
                h_opt = st.text_input("9. Optional Additional Hint", value="She visits you every Sunday morning.")
                save_mem = st.form_submit_button("Save Memory Card")

                if save_mem:
                    if not pname or not pstory:
                        st.error("Please fill in person name and personal story.")
                    else:
                        target_p = next((p for p in assigned_patients if p["username"] == selected_user), None)
                        target_id = target_p["patient_id"] if target_p else pid
                        res = database.add_personal_memory(target_id, pname, prel, pstory, h1, h2, h3, pimg)
                        if res["success"]:
                            st.success("Memory card saved in SQLite database! It is now live in patient's My Memories section.")
                            st.rerun()

        with tab3:
            st.markdown("#### Memory Identification Alerts & Caregiver Review (Requirement 4)")
            if incorrect_attempts:
                for a in incorrect_attempts:
                    with st.expander(f"⚠️ {a.get('person_name', 'Family Member')} - Answered '{a.get('selected_answer')}' (Correct: '{a.get('correct_answer')}')"):
                        col_img, col_info = st.columns([1, 2])
                        with col_img:
                            if a.get("image_path"):
                                st.image(a["image_path"], caption=a.get("person_name"), use_container_width=True)
                        with col_info:
                            st.markdown(f"**Question Asked:** {a.get('question')}")
                            st.error(f"Selected Answer: **{a.get('selected_answer')}**")
                            st.success(f"Correct Answer: **{a.get('correct_answer')}**")
                            st.caption(f"Logged at: {a.get('attempted_at')} | Status: `{a.get('notification_status', 'sent')}`")
                            
                            notes_val = a.get("caregiver_notes") or ""
                            if notes_val:
                                st.info(f"**Caregiver Notes:** {notes_val}")

                            with st.form(f"review_form_{a['attempt_id']}"):
                                new_notes = st.text_area("Caregiver Clinical Notes", value=notes_val)
                                submit_review = st.form_submit_button("Mark as Reviewed & Save Notes")
                                if submit_review:
                                    database.update_memory_attempt_review(a["attempt_id"], status="reviewed", notes=new_notes)
                                    st.success("Alert marked as reviewed!")
                                    st.rerun()
            else:
                st.success("No incorrect memory identification attempts recorded for this patient.")

        with tab4:
            st.markdown("#### Real-Time Memory Interaction Telemetry (SQLite: `Memory_Interactions`)")
            if interactions:
                df_inter = pd.DataFrame(interactions)[["interaction_date", "person_name", "question_stage", "hints_viewed", "patient_answer", "answer_revealed"]]
                df_inter.columns = ["Timestamp", "Memory Name", "Stage Reached", "Hints Viewed", "Patient Response", "Answer Revealed"]
                st.dataframe(df_inter, use_container_width=True)
            else:
                st.info("No memory interaction logs recorded yet for this patient.")

    # 6. Manage Reminders & Daily Routine
    elif nav_choice == "6. Manage Reminders & Daily Routine":
        pid = st.session_state.selected_patient_id or (assigned_patients[0]["patient_id"] if assigned_patients else None)
        st.subheader(f"Manage Reminders & Daily Routine for Patient: `{pid}`")

        if not pid:
            st.warning("Please select a patient first.")
            return

        prog = database.get_today_routine_progress(pid)
        today_rems = database.get_today_reminders(pid)
        master_rems = database.get_patient_reminders(pid)

        # Telemetry Card
        st.markdown(f"#### Today's Patient Routine Adherence: **{prog['percentage']}%**")
        st.progress(prog['percentage'] / 100.0 if prog['total'] > 0 else 0.0)

        c1, c2, c3, c4 = st.columns(4)
        c1.metric("Total Scheduled", prog["total"])
        c2.metric("Completed by Patient", prog["completed"])
        c3.metric("Pending Patient Action", prog["pending"])
        c4.metric("Missed / Overdue", prog["missed"])

        st.caption("🔒 *Note: Telemetry updates automatically when the patient marks activities as completed on their dashboard.*")

        tab_today, tab_master, tab_add = st.tabs([
            "Today's Routine Telemetry", 
            "All Master Reminders", 
            "Add New Scheduled Reminder"
        ])

        with tab_today:
            if today_rems:
                for rem in today_rems:
                    with st.container():
                        col_a, col_b = st.columns([3, 1])
                        with col_a:
                            cat = rem.get("reminder_category", "Other")
                            icon = "💊" if "Medication" in cat else "🍽️" if any(w in cat for w in ["Breakfast", "Lunch", "Dinner"]) else "💧" if "Water" in cat else "🚶" if "Exercise" in cat else "⏰"
                            st.markdown(f"**{icon} {rem['reminder_title']}** (`{rem['reminder_time']}`)")
                            st.write(rem.get("reminder_description", ""))
                            st.caption(f"Category: `{cat}` | Repeat: `{rem.get('repeat_frequency', 'Every Day')}`")
                            if rem.get("optional_instructions"):
                                st.caption(f"💡 *Instruction:* {rem['optional_instructions']}")
                        with col_b:
                            stt = rem["completion_status"]
                            if stt == "completed":
                                st.success("Completed ✅")
                                if rem.get("completed_at"):
                                    st.caption(f"Done at: {rem['completed_at']}")
                            elif stt == "pending":
                                st.warning("Pending ⏳")
                            else:
                                st.error("Missed / Overdue ⚠️")
                        st.divider()
            else:
                st.info("No reminders scheduled for today.")

        with tab_master:
            if master_rems:
                for m in master_rems:
                    with st.expander(f"{m['reminder_title']} ({m['reminder_time']}) - {'Active' if m.get('is_active', 1) else 'Inactive'}"):
                        st.write(f"**Description:** {m.get('reminder_description', '')}")
                        st.write(f"- **Category:** {m.get('reminder_category', 'Other')}")
                        st.write(f"- **Date:** {m.get('reminder_date', '')} | **Time:** {m.get('reminder_time', '')}")
                        st.write(f"- **Frequency:** {m.get('repeat_frequency', 'Every Day')}")
                        if m.get("optional_instructions"):
                            st.write(f"- **Instructions:** {m.get('optional_instructions')}")

                        col_tog, col_del = st.columns(2)
                        with col_tog:
                            curr_active = bool(m.get("is_active", 1))
                            btn_label = "Deactivate ⏸️" if curr_active else "Activate ▶️"
                            if st.button(btn_label, key=f"tog_{m['reminder_id']}"):
                                database.toggle_reminder_active(m["reminder_id"], not curr_active)
                                st.success("Reminder status updated!")
                                st.rerun()
                        with col_del:
                            if st.button("Delete Reminder 🗑️", key=f"del_rem_{m['reminder_id']}"):
                                database.delete_reminder(m["reminder_id"])
                                st.warning("Reminder deleted.")
                                st.rerun()
            else:
                st.info("No master reminders configured for this patient yet.")

        with tab_add:
            st.markdown("#### Schedule a New Clinical or Routine Reminder")
            with st.form("add_reminder_form"):
                r_title = st.text_input("1. Reminder Title *", placeholder="e.g. Evening Blood Pressure Medication")
                r_desc = st.text_area("2. Description *", placeholder="e.g. Take 1 tablet of Amlodipine 5mg with a full glass of water.")
                
                col_cat, col_freq = st.columns(2)
                with col_cat:
                    r_cat = st.selectbox(
                        "3. Category *",
                        [
                            "Medication Reminder",
                            "Breakfast",
                            "Lunch",
                            "Dinner",
                            "Drinking Water",
                            "Exercise / Walking",
                            "Personal Hygiene",
                            "Doctor Appointment",
                            "Sleep Time",
                            "Other Daily Activities"
                        ]
                    )
                with col_freq:
                    r_freq = st.selectbox(
                        "4. Repeat Frequency *",
                        ["Every Day", "Once", "Selected Days of the Week", "Custom Schedule"]
                    )

                col_d, col_t = st.columns(2)
                with col_d:
                    r_date = st.date_input("5. Reminder Date", value=datetime.today())
                with col_t:
                    r_time = st.text_input("6. Reminder Time * (e.g. 08:30 AM)", value="08:30 AM")

                r_inst = st.text_input("7. Optional Instructions", placeholder="e.g. Take after meal with warm water")

                save_reminder_btn = st.form_submit_button("Create & Schedule Reminder")

                if save_reminder_btn:
                    if not r_title.strip() or not r_desc.strip():
                        st.error("Please provide both a title and description.")
                    else:
                        create_res = database.create_reminder(
                            patient_id=pid,
                            caregiver_id=cg["caregiver_id"],
                            reminder_title=r_title.strip(),
                            reminder_description=r_desc.strip(),
                            reminder_category=r_cat,
                            reminder_date=str(r_date),
                            reminder_time=r_time.strip(),
                            repeat_frequency=r_freq,
                            repeat_days=["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
                            optional_instructions=r_inst.strip()
                        )
                        if create_res["success"]:
                            st.success(f"Reminder '{r_title}' successfully scheduled for patient {pid}!")
                            st.rerun()
                        else:
                            st.error(create_res.get("error", "Failed to save reminder."))

    # 7. Physical Exercise Therapy & Care Plan
    elif nav_choice == "7. Physical Exercise Therapy & Care Plan":
        pid = st.session_state.selected_patient_id or (assigned_patients[0]["patient_id"] if assigned_patients else None)
        if not pid:
            st.warning("Please select a patient first.")
            return

        st.subheader(f"Physical Exercise Therapy & Care Plan for Patient: `{pid}`")
        ex_summary = database.get_exercise_summary(pid)
        ex_sessions = database.get_exercise_sessions(pid)
        ex_plan = database.get_exercise_plan(pid)

        col1, col2, col3, col4 = st.columns(4)
        col1.metric("Total Sessions", ex_summary.get("totalSessions", 0))
        col2.metric("Total Exercise Time", f"{ex_summary.get('totalMinutes', 0)} mins")
        col3.metric("Avg Completion Rate", f"{ex_summary.get('averageCompletionRate', 100)}%")
        col4.metric("Frequent Activity", ex_summary.get("mostFrequentCategory", "Seated Exercises"))

        st.divider()
        tab_plan, tab_hist = st.tabs(["⚙️ Customize Exercise Plan", "📋 Session Telemetry History"])

        with tab_plan:
            st.markdown("#### Caregiver Exercise Program Configuration")
            with st.form("exercise_plan_form"):
                cat_options = ["seated", "stretching", "walking", "balance", "sequence"]
                cat_labels = {
                    "seated": "🪑 Seated Exercises (Safest for dementia care)",
                    "stretching": "🧘 Gentle Stretching (Neck, wrists, shoulders)",
                    "walking": "🚶 Walking & Safe Marching",
                    "balance": "⚖️ Balance Activities (Chair-supported)",
                    "sequence": "👏 Simple Movement Sequences (Arm & clapping)"
                }
                curr_cat = ex_plan.get("preferred_category", "seated") if ex_plan else "seated"
                cat_idx = cat_options.index(curr_cat) if curr_cat in cat_options else 0
                sel_cat = st.selectbox("1. Primary Exercise Category *", cat_options, index=cat_idx, format_func=lambda x: cat_labels.get(x, x))

                col_dur, col_rep = st.columns(2)
                with col_dur:
                    curr_dur = ex_plan.get("target_duration_minutes", 10) if ex_plan else 10
                    sel_dur = st.selectbox("2. Target Duration (Minutes)", [5, 10, 15, 20], index=[5, 10, 15, 20].index(curr_dur) if curr_dur in [5, 10, 15, 20] else 1)
                with col_rep:
                    curr_rep = ex_plan.get("target_repetitions", 8) if ex_plan else 8
                    sel_rep = st.selectbox("3. Target Repetitions", [5, 8, 10, 12], index=[5, 8, 10, 12].index(curr_rep) if curr_rep in [5, 8, 10, 12] else 1)

                col_pos, col_dif = st.columns(2)
                with col_pos:
                    curr_pos = ex_plan.get("posture_mode", "seated") if ex_plan else "seated"
                    pos_idx = 0 if curr_pos == "seated" else 1
                    sel_pos = st.selectbox("4. Posture Mode", ["seated", "standing"], index=pos_idx, format_func=lambda x: "🪑 Seated in Armchair" if x == "seated" else "🚶 Chair-Supported Standing")
                with col_dif:
                    diff_opts = ["beginner", "intermediate", "advanced"]
                    curr_dif = ex_plan.get("difficulty", "beginner") if ex_plan else "beginner"
                    dif_idx = diff_opts.index(curr_dif) if curr_dif in diff_opts else 0
                    sel_dif = st.selectbox("5. Difficulty Level", diff_opts, index=dif_idx, format_func=lambda x: x.capitalize())

                curr_rest = ex_plan.get("rest_interval_seconds", 30) if ex_plan else 30
                rest_opts = [15, 30, 45, 60]
                rest_idx = rest_opts.index(curr_rest) if curr_rest in rest_opts else 1
                sel_rest = st.selectbox("6. Rest Interval Between Sets (Seconds)", rest_opts, index=rest_idx)

                curr_notes = ex_plan.get("clinical_notes", "") if ex_plan else ""
                sel_notes = st.text_area("7. Clinical Instructions & Mobility Precautions", value=curr_notes)

                save_plan_btn = st.form_submit_button("Save & Update Exercise Plan")
                if save_plan_btn:
                    plan_id = ex_plan.get("plan_id") if ex_plan else f"PLAN-{pid}"
                    plan_data = {
                        "plan_id": plan_id,
                        "patient_id": pid,
                        "caregiver_id": cg["caregiver_id"],
                        "preferred_category": sel_cat,
                        "target_duration_minutes": sel_dur,
                        "target_repetitions": sel_rep,
                        "posture_mode": sel_pos,
                        "difficulty": sel_dif,
                        "rest_interval_seconds": sel_rest,
                        "clinical_notes": sel_notes.strip(),
                        "is_active": 1,
                        "last_updated": datetime.now().isoformat()
                    }
                    save_res = database.save_exercise_plan(plan_data)
                    if save_res["success"]:
                        st.success(f"Exercise plan updated successfully for {pid}!")
                        st.rerun()
                    else:
                        st.error(save_res.get("error", "Failed to update exercise plan."))

        with tab_hist:
            if ex_sessions:
                if pd:
                    df_ex = pd.DataFrame(ex_sessions)[["completed_at", "activity_name", "category", "duration_seconds", "completed_reps", "target_reps", "avatar_gender"]]
                    df_ex.columns = ["Completed At", "Activity", "Category", "Duration (s)", "Reps Done", "Target Reps", "Avatar"]
                    st.dataframe(df_ex, use_container_width=True)
                else:
                    for s in ex_sessions:
                        st.write(f"- **{s.get('activity_name')}** ({s.get('category')}): {s.get('completed_reps')}/{s.get('target_reps')} reps, {s.get('duration_seconds')}s on {s.get('completed_at')}")
            else:
                st.info("No physical exercise sessions logged yet for this patient.")

    # 8. My Account
    elif nav_choice == "8. My Account":
        st.subheader("Caregiver Profile & Access Permissions")
        st.markdown(f"- **Caregiver Name:** {cg['caregiver_name']}")
        st.markdown(f"- **Caregiver ID:** `{cg['caregiver_id']}`")
        st.markdown(f"- **Username:** `{cg['username']}`")
        st.markdown(f"- **Email Address:** `{cg['email']}`")
        st.markdown(f"- **Assigned Patients Count:** {len(assigned_patients)}")

    # 9. Logout
    elif nav_choice == "9. Logout":
        st.session_state.caregiver = None
        st.session_state.selected_patient_id = None
        st.success("Signed out successfully.")
        st.rerun()

if __name__ == "__main__":
    run_streamlit_app()

