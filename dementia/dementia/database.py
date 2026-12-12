"""
SmritiNER - SQLite Database & Core Relational Operations Module (SIH26003)
AI-Based Cognitive Gaming and Memory Assistance Platform for Elderly People with Dementia

Implements:
1. Patients (Registration & Credentials)
2. Assessments (Cognitive Test Scoring)
3. Assessment_Answers (Question-by-Question Telemetry)
4. Games (Cognitive Game Catalog)
5. Game_Recommendations (Deterministic Activity Selection)
6. Game_History (Accuracy & Response Time Telemetry)
7. Personal_Memories (Family Photos & 3 Progressive Hints)
8. Memory_History (Exposure & Repetition Tracking)
9. Reminders (Daily Caregiver Routines)
"""

import sqlite3
import hashlib
import json
import os
from datetime import datetime, timezone

DB_PATH = os.path.join(os.path.dirname(__file__), "dementia.db")
SALT = "smritiner_elder_salt_2026"

def get_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()

def hash_password(password: str) -> str:
    """Computes standard salted SHA-256 password hash."""
    combined = f"{SALT}:{password}".encode("utf-8")
    return hashlib.sha256(combined).hexdigest()

def get_db_connection():
    """Returns an open SQLite database connection with row factory enabled."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def init_db():
    """Creates the 9 standard tables, foreign keys, and indexes if they do not exist."""
    conn = get_db_connection()
    cursor = conn.cursor()

    # 1. Patients Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Patients (
        patient_id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        age INTEGER NOT NULL,
        gender TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT NOT NULL,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        emergency_contact TEXT NOT NULL,
        created_at TEXT NOT NULL
    );
    """)

    # 2. Assessments Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Assessments (
        assessment_id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        total_score INTEGER NOT NULL,
        percentage REAL NOT NULL,
        memory_score REAL NOT NULL,
        attention_score REAL NOT NULL,
        recognition_score REAL NOT NULL,
        problem_solving_score REAL NOT NULL,
        logical_thinking_score REAL NOT NULL,
        assessment_date TEXT NOT NULL,
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE
    );
    """)

    # 3. Assessment_Answers Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Assessment_Answers (
        answer_id TEXT PRIMARY KEY,
        assessment_id TEXT NOT NULL,
        question_id TEXT NOT NULL,
        patient_answer TEXT NOT NULL,
        correct_answer TEXT NOT NULL,
        is_correct INTEGER NOT NULL,
        FOREIGN KEY (assessment_id) REFERENCES Assessments(assessment_id) ON DELETE CASCADE
    );
    """)

    # 4. Games Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Games (
        game_id TEXT PRIMARY KEY,
        game_name TEXT NOT NULL,
        game_category TEXT NOT NULL,
        difficulty_level TEXT NOT NULL,
        description TEXT NOT NULL
    );
    """)

    # 5. Game_Recommendations Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Game_Recommendations (
        recommendation_id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        game_id TEXT NOT NULL,
        recommendation_reason TEXT NOT NULL,
        recommended_date TEXT NOT NULL,
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE,
        FOREIGN KEY (game_id) REFERENCES Games(game_id) ON DELETE CASCADE
    );
    """)

    # 6. Game_History Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Game_History (
        history_id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        game_id TEXT NOT NULL,
        score INTEGER NOT NULL,
        accuracy REAL NOT NULL,
        response_time REAL NOT NULL,
        completion_rate REAL NOT NULL,
        played_at TEXT NOT NULL,
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE,
        FOREIGN KEY (game_id) REFERENCES Games(game_id) ON DELETE CASCADE
    );
    """)

    # 7. Personal_Memories Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Personal_Memories (
        memory_id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        image_path TEXT NOT NULL,
        person_name TEXT NOT NULL,
        relationship TEXT NOT NULL,
        personal_story TEXT NOT NULL,
        hint_1 TEXT NOT NULL,
        hint_2 TEXT NOT NULL,
        hint_3 TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE
    );
    """)

    # 8. Memory_History Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Memory_History (
        history_id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        memory_id TEXT NOT NULL,
        viewed_at TEXT NOT NULL,
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE,
        FOREIGN KEY (memory_id) REFERENCES Personal_Memories(memory_id) ON DELETE CASCADE
    );
    """)

    # 9. Reminders Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Reminders (
        reminder_id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        caregiver_id TEXT,
        reminder_title TEXT NOT NULL,
        reminder_description TEXT,
        reminder_category TEXT DEFAULT 'Other Daily Activities',
        reminder_date TEXT,
        reminder_time TEXT NOT NULL,
        repeat_frequency TEXT DEFAULT 'Every Day',
        repeat_days TEXT,
        optional_instructions TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT,
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE,
        FOREIGN KEY (caregiver_id) REFERENCES Caregivers(caregiver_id) ON DELETE SET NULL
    );
    """)

    # Ensure all required columns exist in Reminders if table existed previously
    cursor.execute("PRAGMA table_info(Reminders);")
    existing_reminder_cols = [c[1] for c in cursor.fetchall()]
    if "caregiver_id" not in existing_reminder_cols:
        cursor.execute("ALTER TABLE Reminders ADD COLUMN caregiver_id TEXT;")
    if "reminder_category" not in existing_reminder_cols:
        cursor.execute("ALTER TABLE Reminders ADD COLUMN reminder_category TEXT DEFAULT 'Other Daily Activities';")
    if "reminder_date" not in existing_reminder_cols:
        cursor.execute("ALTER TABLE Reminders ADD COLUMN reminder_date TEXT;")
    if "repeat_frequency" not in existing_reminder_cols:
        cursor.execute("ALTER TABLE Reminders ADD COLUMN repeat_frequency TEXT DEFAULT 'Every Day';")
    if "repeat_days" not in existing_reminder_cols:
        cursor.execute("ALTER TABLE Reminders ADD COLUMN repeat_days TEXT;")
    if "optional_instructions" not in existing_reminder_cols:
        cursor.execute("ALTER TABLE Reminders ADD COLUMN optional_instructions TEXT;")
    if "is_active" not in existing_reminder_cols:
        cursor.execute("ALTER TABLE Reminders ADD COLUMN is_active INTEGER DEFAULT 1;")
    if "updated_at" not in existing_reminder_cols:
        cursor.execute("ALTER TABLE Reminders ADD COLUMN updated_at TEXT;")

    # 13. Reminder_Completion Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Reminder_Completion (
        completion_id TEXT PRIMARY KEY,
        reminder_id TEXT NOT NULL,
        patient_id TEXT NOT NULL,
        completion_status TEXT NOT NULL,
        completed_at TEXT,
        acknowledged_at TEXT,
        completion_date TEXT NOT NULL,
        FOREIGN KEY (reminder_id) REFERENCES Reminders(reminder_id) ON DELETE CASCADE,
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE
    );
    """)

    # 14. Reminder_History Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Reminder_History (
        history_id TEXT PRIMARY KEY,
        reminder_id TEXT,
        patient_id TEXT NOT NULL,
        action_type TEXT NOT NULL,
        action_timestamp TEXT NOT NULL,
        actor_role TEXT DEFAULT 'patient',
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE
    );
    """)

    # Ensure Reminder_History allows keeping deleted reminder history without FK failure
    cursor.execute("PRAGMA foreign_key_list(Reminder_History);")
    fks = [dict(r) for r in cursor.fetchall()]
    if any(fk.get("table") == "Reminders" for fk in fks):
        cursor.execute("PRAGMA foreign_keys = OFF;")
        cursor.execute("""
        CREATE TABLE Reminder_History_temp (
            history_id TEXT PRIMARY KEY,
            reminder_id TEXT,
            patient_id TEXT NOT NULL,
            action_type TEXT NOT NULL,
            action_timestamp TEXT NOT NULL,
            actor_role TEXT DEFAULT 'patient',
            FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE
        );
        """)
        cursor.execute("INSERT INTO Reminder_History_temp SELECT history_id, reminder_id, patient_id, action_type, action_timestamp, actor_role FROM Reminder_History;")
        cursor.execute("DROP TABLE Reminder_History;")
        cursor.execute("ALTER TABLE Reminder_History_temp RENAME TO Reminder_History;")
        cursor.execute("PRAGMA foreign_keys = ON;")

    # 10. Caregivers Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Caregivers (
        caregiver_id TEXT PRIMARY KEY,
        caregiver_name TEXT NOT NULL,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
    );
    """)

    # 11. Caregiver_Patient Authorization Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Caregiver_Patient (
        id TEXT PRIMARY KEY,
        caregiver_id TEXT NOT NULL,
        patient_id TEXT NOT NULL,
        assigned_at TEXT NOT NULL,
        FOREIGN KEY (caregiver_id) REFERENCES Caregivers(caregiver_id) ON DELETE CASCADE,
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE
    );
    """)

    # 12. Memory_Interactions Table (AI Personalized Memory Assistance Telemetry)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Memory_Interactions (
        interaction_id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        memory_id TEXT NOT NULL,
        question_stage INTEGER NOT NULL,
        patient_answer TEXT,
        hints_viewed INTEGER NOT NULL,
        answer_revealed INTEGER NOT NULL,
        interaction_date TEXT NOT NULL,
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE,
        FOREIGN KEY (memory_id) REFERENCES Personal_Memories(memory_id) ON DELETE CASCADE
    );
    """)

    # 15. Notifications Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Notifications (
        notification_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        role TEXT NOT NULL,
        patient_id TEXT,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        category TEXT DEFAULT 'general',
        type TEXT NOT NULL,
        reminder_id TEXT,
        is_read INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        metadata_json TEXT
    );
    """)

    # 16. Memory_Identification_Attempts Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS memory_identification_attempts (
        attempt_id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        caregiver_id TEXT NOT NULL,
        memory_id TEXT NOT NULL,
        question TEXT NOT NULL,
        selected_answer TEXT NOT NULL,
        correct_answer TEXT NOT NULL,
        is_correct INTEGER NOT NULL,
        attempted_at TEXT NOT NULL,
        notification_status TEXT DEFAULT 'sent',
        caregiver_notes TEXT,
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE,
        FOREIGN KEY (caregiver_id) REFERENCES Caregivers(caregiver_id) ON DELETE CASCADE,
        FOREIGN KEY (memory_id) REFERENCES Personal_Memories(memory_id) ON DELETE CASCADE
    );
    """)

    # 17. Exercise_Sessions Table (Physical Exercise Therapy)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Exercise_Sessions (
        session_id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        caregiver_id TEXT,
        activity_id TEXT NOT NULL,
        activity_name TEXT NOT NULL,
        category TEXT NOT NULL,
        difficulty_level TEXT NOT NULL,
        posture TEXT NOT NULL,
        duration_seconds INTEGER NOT NULL,
        repetitions_completed INTEGER NOT NULL,
        target_repetitions INTEGER NOT NULL,
        completed INTEGER NOT NULL DEFAULT 1,
        avatar_gender TEXT NOT NULL DEFAULT 'female',
        started_at TEXT NOT NULL,
        completed_at TEXT NOT NULL,
        caregiver_notes TEXT,
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE
    );
    """)

    # 18. Exercise_Plans Table (Caregiver Exercise Configuration)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS Exercise_Plans (
        plan_id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        caregiver_id TEXT NOT NULL,
        preferred_category TEXT NOT NULL,
        target_duration_minutes INTEGER NOT NULL DEFAULT 10,
        target_repetitions INTEGER NOT NULL DEFAULT 5,
        preferred_posture TEXT NOT NULL DEFAULT 'seated',
        difficulty_level TEXT NOT NULL DEFAULT 'Beginner',
        rest_interval_seconds INTEGER NOT NULL DEFAULT 15,
        schedule_time TEXT DEFAULT '10:00 AM',
        is_active INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE
    );
    """)

    # Populate Initial Games Catalog if empty or missing new cognitive games
    cursor.execute("SELECT COUNT(*) FROM Games;")
    if cursor.fetchone()[0] == 0:
        games = [
            ("picture-matching", "Picture Matching Game (ম্যাচিং ছবি)", "Visual Memory", "Adaptive", "Visual memory stimulation with familiar regional heritage items."),
            ("sequence-recall", "Sequence Recall Game (ক্ৰম মনত পেলোৱা)", "Working Memory", "Adaptive", "Gentle pattern recognition and sequence recall with soothing pacing."),
            ("object-identification", "Everyday Object Identification", "Object Recognition", "Adaptive", "Display familiar everyday objects like clock, spoon, toothbrush, chair, television, cup, shoes, comb with large pictures and simple questions."),
            ("routine-arrangement", "Daily Routine Arrangement", "Logical Sequencing", "Adaptive", "Arrange daily activities like wake up, brush teeth, bath, get dressed, breakfast, and walk in correct sequence with drag-and-drop and arrow keys."),
            ("object-recognition", "Everyday Object Recognition (দৈনন্দিন বস্তু)", "Semantic Recognition", "Adaptive", "Connects daily household utensils, tea traditions, and crafts."),
            ("cultural-quiz", "Cultural Reminiscence Quiz (সাংস্কৃতিক কুইজ)", "Reminiscence", "Adaptive", "Celebrates cherished folk festivals, songs, and landscapes.")
        ]
        cursor.executemany("INSERT INTO Games VALUES (?, ?, ?, ?, ?);", games)
    else:
        # Ensure new games are present in existing table
        cursor.execute("SELECT game_id FROM Games WHERE game_id = 'object-identification';")
        if not cursor.fetchone():
            cursor.execute("INSERT INTO Games VALUES ('object-identification', 'Everyday Object Identification', 'Object Recognition', 'Adaptive', 'Display familiar everyday objects with large pictures and simple questions.');")
        cursor.execute("SELECT game_id FROM Games WHERE game_id = 'routine-arrangement';")
        if not cursor.fetchone():
            cursor.execute("INSERT INTO Games VALUES ('routine-arrangement', 'Daily Routine Arrangement', 'Logical Sequencing', 'Adaptive', 'Arrange daily activities like wake up, brush teeth, bath, get dressed, breakfast, and walk in correct sequence.');")

    # Seed Demo Patient (Bhaben Baruah) if empty
    cursor.execute("SELECT COUNT(*) FROM Patients WHERE patient_id = 'PID-2026-001';")
    if cursor.fetchone()[0] == 0:
        demo_pass = hash_password("demo123")
        now = get_now_iso()
        cursor.execute("""
        INSERT INTO Patients (patient_id, full_name, age, gender, email, phone, username, password_hash, emergency_contact, created_at)
        VALUES ('PID-2026-001', 'Bhaben Baruah', 74, 'Male', 'bhaben@example.com', '+91 98640 12345', 'bhaben', ?, 'Rohit Baruah (Son): +91 98640 54321', ?);
        """, (demo_pass, now))

        # Seed Demo Assessment
        cursor.execute("""
        INSERT INTO Assessments VALUES ('asmt-001', 'PID-2026-001', 8, 80.0, 100.0, 100.0, 100.0, 50.0, 50.0, ?);
        """, (now,))

        # Seed Demo Recommendations
        cursor.execute("""
        INSERT INTO Game_Recommendations VALUES 
        ('rec-001', 'PID-2026-001', 'picture-matching', 'Strong memory score (100%). Advanced visual pairing helps maintain spatial focus.', ?),
        ('rec-002', 'PID-2026-001', 'cultural-quiz', 'Storytelling reminiscence of Bihu, folk dances, and sacred landscapes supports long-term recall.', ?);
        """, (now, now))

        # Seed Demo Personal Memories with 3 Hints
        cursor.execute("""
        INSERT INTO Personal_Memories VALUES 
        ('pmem-001', 'PID-2026-001', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
         'Priya Baruah', 'Daughter (কন্যা)', 'Priya visits every Sunday morning with fresh home-baked biscuits and warm Assam tea.',
         'This person is someone very special in your immediate family.',
         'She visits you every Sunday morning and brews morning tea with you.',
         'Her name starts with P — she is your beloved daughter, Priya.', ?, ?);
        """, (now, now))

        # Seed Reminders
        cursor.execute("""
        INSERT INTO Reminders VALUES ('rem-001', 'PID-2026-001', 'Morning Blood Pressure Medication', 'Take 1 tablet with fresh water after breakfast', '08:30 AM', ?);
        """, (now,))

    # Seed Demo Caregiver (Dr. Priya Sharma) if empty
    cursor.execute("SELECT COUNT(*) FROM Caregivers WHERE caregiver_id = 'CG-2026-001';")
    if cursor.fetchone()[0] == 0:
        demo_pass = hash_password("demo123")
        now = get_now_iso()
        cursor.execute("""
        INSERT INTO Caregivers (caregiver_id, caregiver_name, username, email, password_hash, created_at)
        VALUES ('CG-2026-001', 'Dr. Priya Sharma', 'priya', 'priya@example.com', ?, ?);
        """, (demo_pass, now))

        cursor.execute("""
        INSERT INTO Caregiver_Patient (id, caregiver_id, patient_id, assigned_at)
        VALUES ('cpa-001', 'CG-2026-001', 'PID-2026-001', ?);
        """, (now,))

    # Seed Demo Notifications if empty
    cursor.execute("SELECT COUNT(*) FROM Notifications;")
    if cursor.fetchone()[0] == 0:
        now = get_now_iso()
        cursor.execute("""
        INSERT INTO Notifications (notification_id, user_id, role, patient_id, title, message, category, type, reminder_id, is_read, created_at)
        VALUES 
        ('notif-seed-01', 'PID-2026-001', 'patient', 'PID-2026-001', 'Morning Blood Pressure Medication', 'Scheduled for 08:30 AM with fresh water.', 'Medication Reminder', 'due_reminder', 'rem-001', 0, ?),
        ('notif-seed-02', 'CG-2026-001', 'caregiver', 'PID-2026-001', 'Routine Completed: Morning Medication', 'Your patient Bhaben Baruah has completed the Morning Blood Pressure Medication reminder at 08:35 AM.', 'Medication Reminder', 'reminder_completed', 'rem-001', 0, ?),
        ('notif-seed-03', 'CG-2026-001', 'caregiver', 'PID-2026-001', 'Cognitive Assessment Completed', 'Patient Bhaben Baruah completed baseline assessment with score 80%. Recommendations updated.', 'Assessment', 'system', NULL, 0, ?);
        """, (now, now, now))

    # Seed Sample Memory Identification Attempt & Alert if empty
    cursor.execute("SELECT COUNT(*) FROM memory_identification_attempts;")
    if cursor.fetchone()[0] == 0:
        now = get_now_iso()
        cursor.execute("""
        INSERT INTO memory_identification_attempts 
        (attempt_id, patient_id, caregiver_id, memory_id, question, selected_answer, correct_answer, is_correct, attempted_at, notification_status, caregiver_notes)
        VALUES 
        ('matt-seed-01', 'PID-2026-001', 'CG-2026-001', 'pmem-001', 'Who is this person?', 'Mother', 'Daughter', 0, ?, 'sent', 'Patient seemed a bit fatigued in the morning. Gentle review recommended.');
        """, (now,))

        cursor.execute("""
        INSERT INTO Notifications 
        (notification_id, user_id, role, patient_id, title, message, category, type, reminder_id, is_read, created_at, metadata_json)
        VALUES
        ('notif-mem-seed-01', 'CG-2026-001', 'caregiver', 'PID-2026-001',
         'Memory Identification Alert!',
         'Memory Identification Alert!\nPatient: bhaben\nMemory: Priya Baruah\nQuestion: Who is this person?\nSelected Answer: Mother\nCorrect Answer: Daughter\nStatus: Incorrect Response\nTime: ' || ?,
         'Memory Identification Alert', 'memory_alert', 'pmem-001', 0, ?,
         json_object('attempt_id', 'matt-seed-01', 'memory_id', 'pmem-001', 'person_name', 'Priya Baruah', 'selected_relationship', 'Mother', 'correct_relationship', 'Daughter', 'question', 'Who is this person?'));
        """, (now, now))

    conn.commit()
    conn.close()

# Helper Functions for Application Operations

def register_patient(full_name, age, gender, email, phone, username, password, emergency_contact):
    """Registers a new patient with unique Patient ID and hashed password."""
    conn = get_db_connection()
    cursor = conn.cursor()

    # Duplicate verification
    cursor.execute("SELECT patient_id FROM Patients WHERE email = ? OR username = ?;", (email.lower(), username.lower()))
    if cursor.fetchone():
        conn.close()
        return {"success": False, "error": "Email or Username is already registered."}

    year = datetime.now().year
    cursor.execute("SELECT COUNT(*) FROM Patients;")
    count = cursor.fetchone()[0] + 1
    patient_id = f"PID-{year}-{str(count).zfill(4)}"
    p_hash = hash_password(password)
    now = get_now_iso()

    cursor.execute("""
    INSERT INTO Patients (patient_id, full_name, age, gender, email, phone, username, password_hash, emergency_contact, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
    """, (patient_id, full_name, int(age), gender, email.lower(), phone, username.lower(), p_hash, emergency_contact, now))

    conn.commit()
    conn.close()
    return {"success": True, "patient_id": patient_id}

def login_patient(username_or_email, password):
    """Authenticates patient via username or email with secure salted hash comparison."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM Patients WHERE username = ? OR email = ?;", (username_or_email.lower(), username_or_email.lower()))
    row = cursor.fetchone()
    conn.close()

    if not row:
        return {"success": False, "error": "Patient profile not found."}

    if row["password_hash"] != hash_password(password):
        return {"success": False, "error": "Incorrect password."}

    return {"success": True, "patient": dict(row)}

def save_assessment(patient_id, total_score, percentage, memory_score, attention_score, recognition_score, problem_solving_score, logical_thinking_score, answers):
    """Stores a distinct assessment record and individual question answers without overwriting previous attempts."""
    conn = get_db_connection()
    cursor = conn.cursor()

    assessment_id = f"asmt-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    now = get_now_iso()

    cursor.execute("""
    INSERT INTO Assessments VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
    """, (assessment_id, patient_id, total_score, percentage, memory_score, attention_score, recognition_score, problem_solving_score, logical_thinking_score, now))

    for ans in answers:
        answer_id = f"ans-{int(datetime.now(timezone.utc).timestamp() * 1000)}-{ans['question_id']}"
        cursor.execute("""
        INSERT INTO Assessment_Answers VALUES (?, ?, ?, ?, ?, ?);
        """, (answer_id, assessment_id, ans["question_id"], ans["patient_answer"], ans["correct_answer"], 1 if ans["is_correct"] else 0))

    # Generate Deterministic Recommendations based on scores
    recommendations = []
    if memory_score <= 50:
        recommendations.append((f"rec-{assessment_id}-1", patient_id, "picture-matching", f"Memory recall was {memory_score}%. Visual card pairing strengthens memory comfortably.", now))
    else:
        recommendations.append((f"rec-{assessment_id}-1", patient_id, "picture-matching", f"High memory score ({memory_score}%). Advanced visual pairing maintains sharpness.", now))

    if attention_score <= 50:
        recommendations.append((f"rec-{assessment_id}-2", patient_id, "sequence-recall", f"Attention score was {attention_score}%. Gentle sequential audio-visual chimes train sustained concentration.", now))
    else:
        recommendations.append((f"rec-{assessment_id}-2", patient_id, "sequence-recall", f"Excellent attention capability ({attention_score}%). Multi-step sequences support working memory.", now))

    if recognition_score <= 50:
        recommendations.append((f"rec-{assessment_id}-3", patient_id, "object-recognition", f"Recognition score was {recognition_score}%. Familiar daily household objects preserve semantic memory.", now))

    recommendations.append((f"rec-{assessment_id}-4", patient_id, "cultural-quiz", "Storytelling folk reminiscence promotes emotional warmth and calmness.", now))

    cursor.executemany("INSERT INTO Game_Recommendations VALUES (?, ?, ?, ?, ?);", recommendations)

    conn.commit()
    conn.close()
    return {"success": True, "assessment_id": assessment_id, "recommendations": recommendations}

def get_personal_memories(patient_id):
    """Retrieves all personal family photo cards and 3-stage hints for a specific patient."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM Personal_Memories WHERE patient_id = ? ORDER BY created_at DESC;", (patient_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_personal_memory_by_id(memory_id):
    """Retrieves a single personal memory record by its ID."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM Personal_Memories WHERE memory_id = ?;", (memory_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def update_personal_memory(memory_id, person_name, relationship, personal_story, hint_1, hint_2, hint_3, image_path):
    """Updates an existing personal memory card with new caregiver inputs and hints."""
    conn = get_db_connection()
    cursor = conn.cursor()
    now = get_now_iso()
    cursor.execute("""
    UPDATE Personal_Memories 
    SET person_name = ?, relationship = ?, personal_story = ?, hint_1 = ?, hint_2 = ?, hint_3 = ?, image_path = ?, updated_at = ?
    WHERE memory_id = ?;
    """, (person_name.strip(), relationship.strip(), personal_story.strip(), hint_1.strip(), hint_2.strip(), hint_3.strip(), image_path.strip(), now, memory_id))
    conn.commit()
    conn.close()
    return {"success": True}

def delete_personal_memory(memory_id):
    """Permanently deletes a personal memory record."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM Personal_Memories WHERE memory_id = ?;", (memory_id,))
    conn.commit()
    conn.close()
    return {"success": True}

# ==========================================
# AI Interactive Memory Assistance & Telemetry
# ==========================================

def log_memory_interaction(patient_id, memory_id, question_stage, patient_answer, hints_viewed, answer_revealed):
    """
    Logs an interaction event in the Memory_Interactions telemetry table.
    Tracks stage reached (1-5), answer text, hints viewed, and whether the answer was revealed.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    interaction_id = f"mint-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    now = get_now_iso()

    cursor.execute("""
    INSERT INTO Memory_Interactions (interaction_id, patient_id, memory_id, question_stage, patient_answer, hints_viewed, answer_revealed, interaction_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?);
    """, (interaction_id, patient_id, memory_id, int(question_stage), str(patient_answer) if patient_answer is not None else "", int(hints_viewed), 1 if answer_revealed else 0, now))

    # Also log into Memory_History to prevent immediate repeat
    cursor.execute("SELECT COUNT(*) FROM Memory_History WHERE patient_id = ? AND memory_id = ? AND viewed_at >= date('now');", (patient_id, memory_id))
    if cursor.fetchone()[0] == 0:
        hist_id = f"mhist-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
        cursor.execute("INSERT INTO Memory_History VALUES (?, ?, ?, ?);", (hist_id, patient_id, memory_id, now))

    conn.commit()
    conn.close()
    return {"success": True, "interaction_id": interaction_id}

def get_memory_interactions(patient_id, memory_id=None):
    """Retrieves all memory interaction telemetry logs for a given patient."""
    conn = get_db_connection()
    cursor = conn.cursor()
    if memory_id:
        cursor.execute("""
        SELECT mi.*, pm.person_name, pm.relationship 
        FROM Memory_Interactions mi
        JOIN Personal_Memories pm ON mi.memory_id = pm.memory_id
        WHERE mi.patient_id = ? AND mi.memory_id = ?
        ORDER BY mi.interaction_date DESC;
        """, (patient_id, memory_id))
    else:
        cursor.execute("""
        SELECT mi.*, pm.person_name, pm.relationship 
        FROM Memory_Interactions mi
        JOIN Personal_Memories pm ON mi.memory_id = pm.memory_id
        WHERE mi.patient_id = ?
        ORDER BY mi.interaction_date DESC;
        """, (patient_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def generate_ai_memory_questions(memory_record):
    """
    Generates structured 5-stage conversational prompts grounded strictly in the caregiver's record.
    Preserves exact hints word-for-word from caregiver input without alteration.
    """
    name = memory_record.get("person_name", "your family member")
    rel = memory_record.get("relationship", "Family Member")
    story = memory_record.get("personal_story", "")
    h1 = memory_record.get("hint_1", "")
    h2 = memory_record.get("hint_2", "")
    h3 = memory_record.get("hint_3", "")

    return {
        "memory_id": memory_record.get("memory_id"),
        "image_path": memory_record.get("image_path"),
        "stage_1": {
            "title": "Stage 1: Initial Question",
            "question": "Do you recognize this person?",
            "options": ["Yes, I remember", "I am not sure", "Show me a hint", "I don't remember"],
            "followup_question": "Who do you think this person is?",
            "input_placeholder": "Type person's name or relationship (e.g. Priya or Daughter)..."
        },
        "stage_2": {
            "title": "Stage 2: First Caregiver Hint",
            "caregiver_hint_label": "Caregiver Hint 1",
            "caregiver_hint_exact": h1,
            "question": "Do you remember who this might be?",
            "options": ["I remember", "I am not sure", "Show next hint", "Show the answer"]
        },
        "stage_3": {
            "title": "Stage 3: Second Caregiver Hint",
            "caregiver_hint_label": "Caregiver Hint 2",
            "caregiver_hint_exact": h2,
            "question": "Can you remember which family member this person is?",
            "options": ["I remember", "I am not sure", "Show next hint", "Show the answer"]
        },
        "stage_4": {
            "title": "Stage 4: Third Caregiver Hint",
            "caregiver_hint_label": "Caregiver Hint 3",
            "caregiver_hint_exact": h3,
            "question": f"Do you remember their name?",
            "options": ["I remember", "I am not sure", "Show the answer"]
        },
        "stage_5": {
            "title": "Stage 5: Reveal the Answer",
            "revealed_title": f"This is {name}, your {rel}.",
            "person_name": name,
            "relationship": rel,
            "hint_1": h1,
            "hint_2": h2,
            "hint_3": h3,
            "personal_story": story,
            "supportive_message": "That's okay if you couldn't remember. Let's enjoy this lovely memory together."
        }
    }

def verify_patient_memory_answer(user_input, memory_record):
    """
    Forgiving, dementia-friendly validation of patient input against stored name and relationship.
    Handles lowercase normalization, partial substrings, and minor variations.
    """
    if not user_input or not user_input.strip():
        return {
            "is_correct": False,
            "matched_field": None,
            "message": "Please take your time. You can choose a hint whenever you are ready."
        }

    clean_input = "".join(ch.lower() for ch in user_input if ch.isalnum() or ch.isspace()).strip()
    clean_name = "".join(ch.lower() for ch in memory_record.get("person_name", "") if ch.isalnum() or ch.isspace()).strip()
    clean_rel = "".join(ch.lower() for ch in memory_record.get("relationship", "") if ch.isalnum() or ch.isspace()).strip()

    name_words = [w for w in clean_name.split() if len(w) >= 3]
    rel_words = [w for w in clean_rel.split() if len(w) >= 3]

    # Check exact match
    if clean_input == clean_name or clean_input in clean_name or clean_name in clean_input:
        return {
            "is_correct": True,
            "matched_field": "name",
            "message": f"Wonderful! That's right! You remembered {memory_record.get('person_name')}!"
        }

    if clean_input == clean_rel or clean_input in clean_rel or clean_rel in clean_input:
        return {
            "is_correct": True,
            "matched_field": "relationship",
            "message": f"Wonderful! That's right! This is your {memory_record.get('relationship')}!"
        }

    # Check word overlaps (e.g. user typed "my daughter" or "Priya Baruah")
    for w in name_words:
        if w in clean_input:
            return {
                "is_correct": True,
                "matched_field": "name",
                "message": f"Wonderful! That's right! You remembered {memory_record.get('person_name')}!"
            }

    for w in rel_words:
        if w in clean_input:
            return {
                "is_correct": True,
                "matched_field": "relationship",
                "message": f"Wonderful! That's right! This is your {memory_record.get('relationship')}!"
            }

    # Incorrect response: respond gently without discouragement
    return {
        "is_correct": False,
        "matched_field": None,
        "message": "That's okay! Let's learn together. Here is a little hint."
    }

# =========================================================
# Memory Identification Attempts & Caregiver Alerts
# =========================================================

def record_memory_identification_attempt(patient_id, memory_id, question, selected_answer, correct_answer, is_correct, caregiver_id=None):
    """
    Records a patient's identification attempt on a family photograph memory card.
    If the response is incorrect, automatically generates a caregiver notification in the SQLite database.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    attempt_id = f"matt-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    now = get_now_iso()

    # Determine assigned caregiver if not explicitly passed
    if not caregiver_id:
        cursor.execute("SELECT caregiver_id FROM Caregiver_Patient WHERE patient_id = ? LIMIT 1;", (patient_id,))
        cg_row = cursor.fetchone()
        caregiver_id = cg_row["caregiver_id"] if cg_row else "CG-2026-001"

    cursor.execute("""
    INSERT INTO memory_identification_attempts 
    (attempt_id, patient_id, caregiver_id, memory_id, question, selected_answer, correct_answer, is_correct, attempted_at, notification_status, caregiver_notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'sent', NULL);
    """, (attempt_id, patient_id, caregiver_id, memory_id, question, selected_answer, correct_answer, 1 if is_correct else 0, now))

    # If incorrect, automatically generate a caregiver alert notification!
    if not is_correct:
        cursor.execute("SELECT username, full_name FROM Patients WHERE patient_id = ?;", (patient_id,))
        pat_row = cursor.fetchone()
        patient_username = pat_row["username"] if pat_row else patient_id

        cursor.execute("SELECT person_name, relationship, image_path FROM Personal_Memories WHERE memory_id = ?;", (memory_id,))
        mem_row = cursor.fetchone()
        person_name = mem_row["person_name"] if mem_row else "Family Member"
        image_path = mem_row["image_path"] if mem_row else ""

        formatted_time = datetime.now().strftime("%Y-%m-%d %I:%M %p")
        notif_id = f"notif-mem-{int(datetime.now(timezone.utc).timestamp() * 1000)}"

        notif_msg = (
            f"Memory Identification Alert!\n"
            f"Patient: {patient_username}\n"
            f"Memory: {person_name}\n"
            f"Question: {question}\n"
            f"Selected Answer: {selected_answer}\n"
            f"Correct Answer: {correct_answer}\n"
            f"Status: Incorrect Response\n"
            f"Time: {formatted_time}"
        )

        meta_json = json.dumps({
            "attempt_id": attempt_id,
            "memory_id": memory_id,
            "person_name": person_name,
            "correct_relationship": correct_answer,
            "selected_relationship": selected_answer,
            "question": question,
            "image_path": image_path,
            "patient_username": patient_username
        })

        cursor.execute("""
        INSERT INTO Notifications 
        (notification_id, user_id, role, patient_id, title, message, category, type, reminder_id, is_read, created_at, metadata_json)
        VALUES (?, ?, 'caregiver', ?, 'Memory Identification Alert!', ?, 'Memory Identification Alert', 'memory_alert', ?, 0, ?, ?);
        """, (notif_id, caregiver_id, patient_id, notif_msg, memory_id, now, meta_json))

    conn.commit()
    conn.close()
    return {"success": True, "attempt_id": attempt_id, "is_correct": is_correct}

def get_memory_identification_attempts(patient_id=None, caregiver_id=None, is_correct=None):
    """Retrieves all memory identification attempts with joined patient and memory information."""
    conn = get_db_connection()
    cursor = conn.cursor()
    query = """
    SELECT mia.*, 
           p.username as patient_username, p.full_name as patient_full_name,
           pm.person_name, pm.relationship as memory_relationship, pm.image_path
    FROM memory_identification_attempts mia
    LEFT JOIN Patients p ON mia.patient_id = p.patient_id
    LEFT JOIN Personal_Memories pm ON mia.memory_id = pm.memory_id
    WHERE 1=1
    """
    params = []
    if patient_id:
        query += " AND mia.patient_id = ?"
        params.append(patient_id)
    if caregiver_id:
        query += " AND mia.caregiver_id = ?"
        params.append(caregiver_id)
    if is_correct is not None:
        query += " AND mia.is_correct = ?"
        params.append(1 if is_correct else 0)

    query += " ORDER BY mia.attempted_at DESC;"
    cursor.execute(query, tuple(params))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def update_memory_attempt_review(attempt_id, status='reviewed', notes=None):
    """Updates review status and caregiver notes for a memory identification alert."""
    conn = get_db_connection()
    cursor = conn.cursor()
    if notes is not None:
        cursor.execute("""
        UPDATE memory_identification_attempts
        SET notification_status = ?, caregiver_notes = ?
        WHERE attempt_id = ?;
        """, (status, notes, attempt_id))
    else:
        cursor.execute("""
        UPDATE memory_identification_attempts
        SET notification_status = ?
        WHERE attempt_id = ?;
        """, (status, attempt_id))
    conn.commit()
    conn.close()
    return {"success": True}

def get_memory_activity_summary(patient_id):
    """Calculates summary statistics for memory activities and attempts for a patient."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM Personal_Memories WHERE patient_id = ?;", (patient_id,))
    total_cards = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM memory_identification_attempts WHERE patient_id = ? AND is_correct = 1;", (patient_id,))
    correct_attempts = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM memory_identification_attempts WHERE patient_id = ? AND is_correct = 0;", (patient_id,))
    incorrect_attempts = cursor.fetchone()[0]

    total_attempts = correct_attempts + incorrect_attempts

    cursor.execute("""
    SELECT mia.*, pm.person_name, pm.image_path
    FROM memory_identification_attempts mia
    LEFT JOIN Personal_Memories pm ON mia.memory_id = pm.memory_id
    WHERE mia.patient_id = ? AND mia.is_correct = 0
    ORDER BY mia.attempted_at DESC LIMIT 5;
    """, (patient_id,))
    recent_alerts = [dict(r) for r in cursor.fetchall()]

    conn.close()
    return {
        "total_cards": total_cards,
        "correct_attempts": correct_attempts,
        "incorrect_attempts": incorrect_attempts,
        "total_activities": total_attempts,
        "recent_alerts": recent_alerts
    }

# ==========================================
# Caregiver Portal Operations
# ==========================================

def register_caregiver(caregiver_name, username, email, password):
    """Registers a new authorized caregiver with unique Caregiver ID and salted SHA-256 hash."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT caregiver_id FROM Caregivers WHERE email = ? OR username = ?;", (email.lower(), username.lower()))
    if cursor.fetchone():
        conn.close()
        return {"success": False, "error": "Caregiver email or username already exists."}

    year = datetime.now().year
    cursor.execute("SELECT COUNT(*) FROM Caregivers;")
    count = cursor.fetchone()[0] + 1
    caregiver_id = f"CG-{year}-{str(count).zfill(4)}"
    p_hash = hash_password(password)
    now = get_now_iso()

    cursor.execute("""
    INSERT INTO Caregivers (caregiver_id, caregiver_name, username, email, password_hash, created_at)
    VALUES (?, ?, ?, ?, ?, ?);
    """, (caregiver_id, caregiver_name.strip(), username.lower().strip(), email.lower().strip(), p_hash, now))

    # By default assign all registered patients to the new caregiver
    cursor.execute("SELECT patient_id FROM Patients;")
    patients = cursor.fetchall()
    for p in patients:
        cpa_id = f"cpa-{int(datetime.now(timezone.utc).timestamp() * 1000)}-{p['patient_id']}"
        cursor.execute("INSERT INTO Caregiver_Patient VALUES (?, ?, ?, ?);", (cpa_id, caregiver_id, p['patient_id'], now))

    conn.commit()
    conn.close()
    return {"success": True, "caregiver_id": caregiver_id}

def login_caregiver(username_or_email, password):
    """Authenticates caregiver via username or email."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM Caregivers WHERE username = ? OR email = ?;", (username_or_email.lower(), username_or_email.lower()))
    row = cursor.fetchone()
    conn.close()

    if not row:
        return {"success": False, "error": "Caregiver profile not found."}

    if row["password_hash"] != hash_password(password):
        return {"success": False, "error": "Incorrect caregiver password."}

    return {"success": True, "caregiver": dict(row)}

def login_caregiver_with_patient(caregiver_username, patient_username, password):
    """Authenticates caregiver and verifies authorization for specified patient username."""
    if not caregiver_username.strip():
        return {"success": False, "error": "Please enter Caregiver Username."}
    if not patient_username.strip():
        return {"success": False, "error": "Please enter Patient Username."}
    if not password:
        return {"success": False, "error": "Please enter Password."}

    cg_res = login_caregiver(caregiver_username.strip(), password)
    if not cg_res["success"]:
        return cg_res

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM Patients WHERE username = ? OR patient_id = ? OR email = ?;",
                   (patient_username.strip().lower(), patient_username.strip(), patient_username.strip().lower()))
    patient_row = cursor.fetchone()
    conn.close()

    if not patient_row:
        return {"success": False, "error": f"Patient username '{patient_username}' not found. Please verify the patient's registered username."}

    assign_patient_to_caregiver(cg_res["caregiver"]["caregiver_id"], patient_row["patient_id"])

    return {
        "success": True,
        "caregiver": cg_res["caregiver"],
        "patient": dict(patient_row)
    }

def get_caregiver_patients(caregiver_id):
    """Retrieves all patients authorized for the specified caregiver."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT p.* FROM Patients p
    JOIN Caregiver_Patient cp ON p.patient_id = cp.patient_id
    WHERE cp.caregiver_id = ?
    ORDER BY p.full_name ASC;
    """, (caregiver_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def assign_patient_to_caregiver(caregiver_id, patient_id):
    """Assigns authorization of a patient to a caregiver."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM Caregiver_Patient WHERE caregiver_id = ? AND patient_id = ?;", (caregiver_id, patient_id))
    if cursor.fetchone():
        conn.close()
        return {"success": True, "message": "Already assigned."}

    cpa_id = f"cpa-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    now = get_now_iso()
    cursor.execute("INSERT INTO Caregiver_Patient VALUES (?, ?, ?, ?);", (cpa_id, caregiver_id, patient_id, now))
    conn.commit()
    conn.close()
    return {"success": True, "id": cpa_id}

# ==========================================
# REMINDERS & DAILY ROUTINE OPERATIONS
# ==========================================

def create_reminder(patient_id, caregiver_id, reminder_title, reminder_description, reminder_category, reminder_date, reminder_time, repeat_frequency="Every Day", repeat_days=None, optional_instructions=""):
    """Creates a new scheduled reminder in SQLite."""
    conn = get_db_connection()
    cursor = conn.cursor()
    reminder_id = f"srem-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    now = get_now_iso()
    repeat_days_json = json.dumps(repeat_days) if isinstance(repeat_days, list) else (repeat_days or "[]")
    
    cursor.execute("""
    INSERT INTO Reminders (
        reminder_id, patient_id, caregiver_id, reminder_title, reminder_description,
        reminder_category, reminder_date, reminder_time, repeat_frequency, repeat_days,
        optional_instructions, is_active, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?);
    """, (
        reminder_id, patient_id, caregiver_id, reminder_title.strip(), reminder_description.strip(),
        reminder_category, reminder_date, reminder_time, repeat_frequency, repeat_days_json,
        optional_instructions.strip(), now, now
    ))

    # Log in Reminder_History
    hist_id = f"rhist-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    cursor.execute("""
    INSERT INTO Reminder_History (history_id, reminder_id, patient_id, action_type, action_timestamp, actor_role)
    VALUES (?, ?, ?, 'created', ?, 'caregiver');
    """, (hist_id, reminder_id, patient_id, now))

    conn.commit()
    conn.close()
    return {"success": True, "reminder_id": reminder_id}

def update_reminder(reminder_id, **kwargs):
    """Updates an existing scheduled reminder in SQLite."""
    conn = get_db_connection()
    cursor = conn.cursor()
    now = get_now_iso()
    
    cursor.execute("SELECT * FROM Reminders WHERE reminder_id = ?;", (reminder_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return {"success": False, "error": "Reminder not found."}
    
    fields = []
    values = []
    for k, v in kwargs.items():
        if k == "repeat_days" and isinstance(v, list):
            v = json.dumps(v)
        fields.append(f"{k} = ?")
        values.append(v)
    
    fields.append("updated_at = ?")
    values.append(now)
    values.append(reminder_id)

    cursor.execute(f"UPDATE Reminders SET {', '.join(fields)} WHERE reminder_id = ?;", tuple(values))

    hist_id = f"rhist-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    cursor.execute("""
    INSERT INTO Reminder_History (history_id, reminder_id, patient_id, action_type, action_timestamp, actor_role)
    VALUES (?, ?, ?, 'updated', ?, 'caregiver');
    """, (hist_id, reminder_id, row["patient_id"], now))

    conn.commit()
    conn.close()
    return {"success": True}

def delete_reminder(reminder_id):
    """Deletes a reminder and logs action in SQLite."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT patient_id FROM Reminders WHERE reminder_id = ?;", (reminder_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return {"success": False, "error": "Reminder not found."}
    
    patient_id = row["patient_id"]
    now = get_now_iso()

    cursor.execute("DELETE FROM Reminders WHERE reminder_id = ?;", (reminder_id,))
    cursor.execute("DELETE FROM Reminder_Completion WHERE reminder_id = ?;", (reminder_id,))

    hist_id = f"rhist-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    cursor.execute("""
    INSERT INTO Reminder_History (history_id, reminder_id, patient_id, action_type, action_timestamp, actor_role)
    VALUES (?, ?, ?, 'deleted', ?, 'caregiver');
    """, (hist_id, reminder_id, patient_id, now))

    conn.commit()
    conn.close()
    return {"success": True}

def toggle_reminder_active(reminder_id, is_active):
    """Toggles active state of a reminder."""
    return update_reminder(reminder_id, is_active=1 if is_active else 0)

def get_patient_reminders(patient_id):
    """Retrieves all reminders scheduled for a patient."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM Reminders WHERE patient_id = ? ORDER BY reminder_time ASC;", (patient_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_today_reminders(patient_id, target_date=None):
    """Calculates active reminders for today including their completion status and missed/pending state."""
    today_str = target_date or datetime.now().strftime("%Y-%m-%d")
    today_dt = datetime.strptime(today_str, "%Y-%m-%d")
    day_names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    today_day_name = day_names[today_dt.weekday()]

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM Reminders WHERE patient_id = ? AND is_active = 1;", (patient_id,))
    all_rems = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM Reminder_Completion WHERE patient_id = ? AND completion_date = ?;", (patient_id, today_str))
    comps = {r["reminder_id"]: dict(r) for r in cursor.fetchall()}
    conn.close()

    now_minutes = datetime.now().hour * 60 + datetime.now().minute

    def parse_time(t_str):
        try:
            clean = t_str.strip().upper()
            is_pm = 'PM' in clean
            is_am = 'AM' in clean
            num_part = clean.replace('AM', '').replace('PM', '').strip()
            parts = num_part.split(':')
            hrs = int(parts[0])
            mins = int(parts[1]) if len(parts) > 1 else 0
            if is_pm and hrs < 12:
                hrs += 12
            if is_am and hrs == 12:
                hrs = 0
            return hrs * 60 + mins
        except Exception:
            return 0

    results = []
    for r in all_rems:
        freq = r.get("repeat_frequency", "Every Day")
        rem_date = r.get("reminder_date")
        applies = False

        if freq == "Every Day":
            applies = True
        elif freq == "Once":
            applies = (rem_date == today_str)
        elif freq == "Selected Days of the Week":
            try:
                days_list = json.loads(r.get("repeat_days") or "[]")
                applies = today_day_name in days_list
            except Exception:
                applies = False
        elif freq == "Custom Schedule":
            applies = (rem_date == today_str)

        if not applies:
            continue

        comp = comps.get(r["reminder_id"])
        status = "pending"
        comp_time = None
        ack_time = None

        if comp and comp.get("completion_status") == "completed":
            status = "completed"
            comp_time = comp.get("completed_at")
            ack_time = comp.get("acknowledged_at")
        else:
            rem_mins = parse_time(r.get("reminder_time", "08:00 AM"))
            if today_str == datetime.now().strftime("%Y-%m-%d") and now_minutes > rem_mins + 60:
                status = "missed"

        r_copy = dict(r)
        r_copy["completion_status"] = status
        r_copy["completed_at"] = comp_time
        r_copy["acknowledged_at"] = ack_time
        results.append(r_copy)

    results.sort(key=lambda x: parse_time(x.get("reminder_time", "08:00 AM")))
    return results

def mark_reminder_completed(reminder_id, patient_id, target_date=None, actor="patient"):
    """Marks a reminder as completed for today and updates SQLite database."""
    today_str = target_date or datetime.now().strftime("%Y-%m-%d")
    now_iso = get_now_iso()

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM Reminder_Completion WHERE reminder_id = ? AND patient_id = ? AND completion_date = ?;", (reminder_id, patient_id, today_str))
    existing = cursor.fetchone()

    if existing:
        cursor.execute("""
        UPDATE Reminder_Completion
        SET completion_status = 'completed', completed_at = ?
        WHERE completion_id = ?;
        """, (now_iso, existing["completion_id"]))
        comp_id = existing["completion_id"]
    else:
        comp_id = f"rcomp-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
        cursor.execute("""
        INSERT INTO Reminder_Completion (completion_id, reminder_id, patient_id, completion_status, completed_at, acknowledged_at, completion_date)
        VALUES (?, ?, ?, 'completed', ?, ?, ?);
        """, (comp_id, reminder_id, patient_id, now_iso, now_iso, today_str))

    hist_id = f"rhist-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    cursor.execute("""
    INSERT INTO Reminder_History (history_id, reminder_id, patient_id, action_type, action_timestamp, actor_role)
    VALUES (?, ?, ?, 'completed', ?, ?);
    """, (hist_id, reminder_id, patient_id, now_iso, actor))

    # Auto-insert Caregiver Notification
    cursor.execute("SELECT * FROM Reminders WHERE reminder_id = ?;", (reminder_id,))
    rem_row = cursor.fetchone()
    cursor.execute("SELECT full_name FROM Patients WHERE patient_id = ?;", (patient_id,))
    pat_row = cursor.fetchone()

    if rem_row:
        caregiver_id = rem_row["caregiver_id"] if "caregiver_id" in rem_row.keys() and rem_row["caregiver_id"] else None
        if not caregiver_id:
            cursor.execute("SELECT caregiver_id FROM Caregiver_Patient WHERE patient_id = ? LIMIT 1;", (patient_id,))
            cpa_row = cursor.fetchone()
            if cpa_row:
                caregiver_id = cpa_row["caregiver_id"]

        if caregiver_id:
            rem_title = rem_row["reminder_title"] if "reminder_title" in rem_row.keys() else "Reminder"
            pat_name = pat_row["full_name"] if pat_row else "Patient"
            time_str = datetime.now().strftime("%I:%M %p")
            notif_id = f"notif-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
            cursor.execute("""
            INSERT INTO Notifications (notification_id, user_id, role, patient_id, title, message, category, type, reminder_id, is_read, created_at)
            VALUES (?, ?, 'caregiver', ?, ?, ?, ?, 'reminder_completed', ?, 0, ?);
            """, (
                notif_id,
                caregiver_id,
                patient_id,
                f"Routine Completed: {rem_title}",
                f"Your patient {pat_name} has completed the {rem_title} reminder at {time_str}.",
                rem_row["reminder_category"] if "reminder_category" in rem_row.keys() else "Routine",
                reminder_id,
                now_iso
            ))

    conn.commit()
    conn.close()
    return {"success": True, "completion_id": comp_id, "completed_at": now_iso}

def acknowledge_reminder(reminder_id, patient_id, target_date=None):
    """Records patient acknowledgement of a reminder notification."""
    today_str = target_date or datetime.now().strftime("%Y-%m-%d")
    now_iso = get_now_iso()

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM Reminder_Completion WHERE reminder_id = ? AND patient_id = ? AND completion_date = ?;", (reminder_id, patient_id, today_str))
    existing = cursor.fetchone()

    if existing:
        cursor.execute("UPDATE Reminder_Completion SET acknowledged_at = ? WHERE completion_id = ?;", (now_iso, existing["completion_id"]))
    else:
        comp_id = f"rcomp-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
        cursor.execute("""
        INSERT INTO Reminder_Completion (completion_id, reminder_id, patient_id, completion_status, completed_at, acknowledged_at, completion_date)
        VALUES (?, ?, ?, 'pending', NULL, ?, ?);
        """, (comp_id, reminder_id, patient_id, now_iso, today_str))

    hist_id = f"rhist-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    cursor.execute("""
    INSERT INTO Reminder_History (history_id, reminder_id, patient_id, action_type, action_timestamp, actor_role)
    VALUES (?, ?, ?, 'acknowledged', ?, 'patient');
    """, (hist_id, reminder_id, patient_id, now_iso))

    conn.commit()
    conn.close()
    return {"success": True}

# ==========================================
# Notification Management Functions
# ==========================================

def create_notification(user_id, role, title, message, category="general", n_type="system", reminder_id=None, patient_id=None, metadata=None):
    """Creates a persistent in-app notification in SQLite."""
    conn = get_db_connection()
    cursor = conn.cursor()
    notif_id = f"notif-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    now = get_now_iso()
    meta_str = json.dumps(metadata) if metadata else None

    cursor.execute("""
    INSERT INTO Notifications (notification_id, user_id, role, patient_id, title, message, category, type, reminder_id, is_read, created_at, metadata_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?);
    """, (notif_id, user_id, role, patient_id, title, message, category, n_type, reminder_id, now, meta_str))

    conn.commit()
    conn.close()
    return {"success": True, "notification_id": notif_id, "created_at": now}

def get_user_notifications(user_id, role=None, limit=50):
    """Retrieves notifications for a specific user, sorted newest first."""
    conn = get_db_connection()
    cursor = conn.cursor()
    if role:
        cursor.execute("SELECT * FROM Notifications WHERE user_id = ? AND role = ? ORDER BY created_at DESC LIMIT ?;", (user_id, role, limit))
    else:
        cursor.execute("SELECT * FROM Notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ?;", (user_id, limit))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_unread_notification_count(user_id):
    """Returns number of unread notifications for a user."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM Notifications WHERE user_id = ? AND is_read = 0;", (user_id,))
    count = cursor.fetchone()[0]
    conn.close()
    return count

def mark_notification_read(notification_id):
    """Marks a single notification as read."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE Notifications SET is_read = 1 WHERE notification_id = ?;", (notification_id,))
    conn.commit()
    conn.close()
    return {"success": True}

def mark_all_notifications_read(user_id):
    """Marks all notifications for a user as read."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE Notifications SET is_read = 1 WHERE user_id = ?;", (user_id,))
    conn.commit()
    conn.close()
    return {"success": True}

def dismiss_notification(notification_id):
    """Dismisses / deletes a notification."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM Notifications WHERE notification_id = ?;", (notification_id,))
    conn.commit()
    conn.close()
    return {"success": True}

def get_today_routine_progress(patient_id, target_date=None):
    """Calculates summary completion metrics for patient's today reminders."""
    today_rems = get_today_reminders(patient_id, target_date)
    total = len(today_rems)
    completed = sum(1 for r in today_rems if r.get("completion_status") == "completed")
    pending = sum(1 for r in today_rems if r.get("completion_status") == "pending")
    missed = sum(1 for r in today_rems if r.get("completion_status") == "missed")
    percentage = round((completed / total) * 100) if total > 0 else 0

    return {
        "total": total,
        "completed": completed,
        "pending": pending,
        "missed": missed,
        "percentage": percentage
    }

# =========================================================================
# Physical Exercise Therapy Telemetry & Configuration Functions
# =========================================================================

def record_exercise_session(patient_id, activity_id, activity_name, category, difficulty_level, posture, duration_seconds, repetitions_completed, target_repetitions, completed=1, avatar_gender="female", caregiver_notes=None):
    """Records a physical exercise therapy session with animated avatar telemetry."""
    conn = get_db_connection()
    cursor = conn.cursor()
    session_id = f"ex-sess-{int(datetime.now().timestamp() * 1000)}"
    now = get_now_iso()

    cursor.execute("""
    INSERT INTO Exercise_Sessions (
        session_id, patient_id, caregiver_id, activity_id, activity_name,
        category, difficulty_level, posture, duration_seconds, repetitions_completed,
        target_repetitions, completed, avatar_gender, started_at, completed_at, caregiver_notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
    """, (
        session_id, patient_id, "CG-2026-001", activity_id, activity_name,
        category, difficulty_level, posture, duration_seconds, repetitions_completed,
        target_repetitions, completed, avatar_gender, now, now, caregiver_notes
    ))
    conn.commit()
    conn.close()

    return {
        "success": True,
        "session_id": session_id,
        "activity_name": activity_name,
        "duration_seconds": duration_seconds
    }

def get_exercise_sessions(patient_id=None):
    """Retrieves physical exercise therapy sessions for a patient."""
    conn = get_db_connection()
    cursor = conn.cursor()
    if patient_id:
        cursor.execute("SELECT * FROM Exercise_Sessions WHERE patient_id = ? ORDER BY started_at DESC;", (patient_id,))
    else:
        cursor.execute("SELECT * FROM Exercise_Sessions ORDER BY started_at DESC;")
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return rows

def get_exercise_summary(patient_id):
    """Calculates comprehensive exercise telemetry for caregiver dashboard."""
    sessions = get_exercise_sessions(patient_id)
    total_sessions = len(sessions)
    total_duration_minutes = sum(s.get("duration_seconds", 0) for s in sessions) // 60
    
    categories = {}
    for s in sessions:
        cat = s.get("category", "General")
        categories[cat] = categories.get(cat, 0) + 1

    return {
        "total_sessions": total_sessions,
        "total_duration_minutes": total_duration_minutes,
        "category_breakdown": categories,
        "recent_sessions": sessions[:5]
    }

def save_exercise_plan(patient_id, caregiver_id, preferred_category, target_duration_minutes=10, target_repetitions=5, preferred_posture="seated", difficulty_level="Beginner", rest_interval_seconds=15, schedule_time="10:00 AM"):
    """Saves caregiver-configured physical exercise therapy schedule."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT plan_id FROM Exercise_Plans WHERE patient_id = ?;", (patient_id,))
    existing = cursor.fetchone()
    now = get_now_iso()

    if existing:
        plan_id = existing["plan_id"]
        cursor.execute("""
        UPDATE Exercise_Plans SET
            caregiver_id = ?, preferred_category = ?, target_duration_minutes = ?,
            target_repetitions = ?, preferred_posture = ?, difficulty_level = ?,
            rest_interval_seconds = ?, schedule_time = ?, updated_at = ?
        WHERE patient_id = ?;
        """, (
            caregiver_id, preferred_category, target_duration_minutes,
            target_repetitions, preferred_posture, difficulty_level,
            rest_interval_seconds, schedule_time, now, patient_id
        ))
    else:
        plan_id = f"plan-{int(datetime.now().timestamp() * 1000)}"
        cursor.execute("""
        INSERT INTO Exercise_Plans (
            plan_id, patient_id, caregiver_id, preferred_category,
            target_duration_minutes, target_repetitions, preferred_posture,
            difficulty_level, rest_interval_seconds, schedule_time, is_active, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?);
        """, (
            plan_id, patient_id, caregiver_id, preferred_category,
            target_duration_minutes, target_repetitions, preferred_posture,
            difficulty_level, rest_interval_seconds, schedule_time, now
        ))

    conn.commit()
    conn.close()
    return {"success": True, "plan_id": plan_id}

def get_exercise_plan(patient_id):
    """Gets caregiver-configured exercise plan for a patient."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM Exercise_Plans WHERE patient_id = ? AND is_active = 1;", (patient_id,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return dict(row)
    return {
        "plan_id": "default-plan",
        "patient_id": patient_id,
        "caregiver_id": "CG-2026-001",
        "preferred_category": "Seated Exercises",
        "target_duration_minutes": 10,
        "target_repetitions": 5,
        "preferred_posture": "seated",
        "difficulty_level": "Beginner",
        "rest_interval_seconds": 15,
        "schedule_time": "10:00 AM",
        "is_active": 1,
        "updated_at": get_now_iso()
    }

if __name__ == "__main__":
    init_db()
    print("SmritiNER SQLite Database initialized successfully with all 11 core tables.")
    print("Location:", DB_PATH)
    test_user = login_patient("bhaben", "demo123")
    print("Demo Patient Authentication Check:", test_user["success"], "- Patient ID:", test_user.get("patient", {}).get("patient_id"))
    test_cg = login_caregiver("priya", "demo123")
    print("Demo Caregiver Authentication Check:", test_cg["success"], "- Caregiver ID:", test_cg.get("caregiver", {}).get("caregiver_id"))
    assigned = get_caregiver_patients("CG-2026-001")
    print("Caregiver Assigned Patients Count:", len(assigned))

