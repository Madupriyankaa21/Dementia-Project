# SmritiNER (স্মৃতি) — SIH26003
### AI-Powered Cognitive Gaming and Personalized Memory Assistance Platform for Dementia Care in Northeast India

> **Smart India Hackathon Problem Statement SIH26003**  
> **Status:** Production-Ready End-to-End Prototype  
> **Target Demographic:** Elderly individuals living with dementia, mild cognitive impairment (MCI), and their authorized caregivers across India's Northeast Region (NER).

---

## 1. Executive Summary & Core Principles

**SmritiNER** bridges elder care, culturally grounded reminiscence, and modern assistive artificial intelligence. Rather than treating dementia care as generic clinical testing, SmritiNER immerses elderly patients in familiar regional symbols, folk music (Bihu, Cheraw, Pepa flute), sacred landscapes (Brahmaputra, Majuli, Loktak lake), and everyday household traditions of Northeast India.

### Key Tenets:
- **Patient Dignity & Autonomy First:** Non-punitive, calm interactions with large accessible touch targets, high contrast, and text scaling (WCAG 2.2 AA).
- **Explainable, Deterministic AI Adaptation:** Cognitive difficulty adjusts conservatively based on empirical rolling performance windows rather than opaque black-box guessing.
- **Evidence-Based Caregiver Intelligence:** All metrics presented to family members and healthcare workers are calculated strictly from persisted database telemetry, avoiding fabricated health predictions or clinical overclaiming.
- **Offline-First Resilience:** Essential games, cached memories, and daily reminders remain functional even in remote hill areas with intermittent connectivity, utilizing an idempotent IndexedDB synchronization queue.
- **DPDP Act 2023 Compliance:** Strict role-based boundaries, PostgreSQL Row-Level Security (RLS), and explicit, revocable consent logging.

---

## 2. System Architecture & Tech Stack

```
   ┌──────────────────────────────────────────────────────────────────┐
   │                     SmritiNER Client (React 18 + TS)             │
   │  ┌───────────────────────┐             ┌──────────────────────┐  │
   │  │   Patient Portal      │             │   Caregiver Portal   │  │
   │  │  - Picture Matching   │             │  - Multi-Patient View│  │
   │  │  - Sequence Recall    │             │  - Recharts Trends   │  │
   │  │  - Object Recognition │             │  - Memory Album CRUD │  │
   │  │  - Cultural Quiz      │             │  - Routine Reminders │  │
   │  │  - Gentle Companion   │             │  - Clinical Export   │  │
   │  └───────────┬───────────┘             └───────────┬──────────┘  │
   │              │                                     │             │
   │     Accessibility Layer (Scale / Contrast / Web Speech TTS)      │
   └──────────────┬─────────────────────────────────────┬─────────────┘
                  │                                     │
   ┌──────────────▼─────────────────────────────────────▼─────────────┐
   │                  AI & Adaptation Engine Layer                    │
   │  - Deterministic Difficulty Scaling (Rolling Window Accuracy & Hints)│
   │  - Circadian & Interest Activity Recommender (Time-of-day Aware) │
   │  - Evidence-Based Caregiver Summarizer (Non-diagnostic metrics)  │
   │  - Privacy-Preserving Interaction Monitor (No video stored)       │
   └──────────────┬───────────────────────────────────────────────────┘
                  │
   ┌──────────────▼───────────────────────────────────────────────────┐
   │              Hybrid Data Layer (Offline-First Resilient)         │
   │  - Supabase PostgreSQL Client / Row Level Security Policies      │
   │  - IndexedDB Local Cache & Idempotent Event Queue                │
   │  - Automatic Online/Offline Handshake & Conflict Resolution      │
   └──────────────────────────────────────────────────────────────────┘
```

### Stack Components:
- **Frontend Framework:** React 18 with TypeScript and Vite.
- **Styling & Design System:** Tailwind CSS with custom accessible theme tokens (`font-elderly`, `touch-target-elderly`, `high-contrast`).
- **Icons & Visuals:** `lucide-react`, custom cultural SVG illustrations.
- **Visualizations:** `recharts` for response-time trends and category breakdowns.
- **Audio & Multimodal:** Web Speech API for voice guidance in Assamese/regional accents + Web Audio API pentatonic chimes.
- **Persistence & Backend:** Supabase PostgreSQL migrations, Row-Level Security, and client IndexedDB repository.
- **Testing:** `vitest` unit test suite covering adaptation rules, analytics formulas, recommendation logic, and repository access.

---

## 3. Four Playable Cognitive Games

| Game | Cognitive Focus | Regional Grounding | Adaptive Difficulty Scaling |
|---|---|---|---|
| **1. Picture Matching** (ম্যাচিং ছবি) | Visual memory & spatial pairing | Jaapi hats, Pepa horns, Kaziranga rhinos, Assam tea leaves, Bihu dhols, Loktak lotuses | Level 1: 2x2 grid (2 pairs) → Level 4: 3x4 grid (6 pairs). Hint briefly reveals a pair. |
| **2. Sequence Recall** (অনুক্রম মনত পেলোৱা) | Working memory & focus | Soothing cultural symbols displayed sequentially with gentle chime pulses | Level 1: 2-item sequence → Level 4: 5-item sequence. Replay hint available without penalty. |
| **3. Everyday Object Recognition** (দৈনন্দিন বস্তু) | Semantic association & recall | Bamboo plucking baskets (Khorahi), Phulam Gamosa, Dheki rice pounders, earthen tea cups | Level 1: 2 choices → Level 3: 4 choices. Hint eliminates 1 distractor. |
| **4. Cultural Reminiscence Quiz** (সাংস্কৃতিক কুইজ) | Long-term reminiscence & joy | Brahmaputra river journeys, Bihu Til Pithas, Hornbill festival, Cheraw bamboo dances, Muga silk | Positive storytelling note with every choice; no time pressure; audio narration. |

---

## 4. Evaluator Quick-Start & Demonstration Accounts

The platform includes synthetic demonstration personas representing diverse clinical stages and linguistic backgrounds across Northeast India:

| Test Persona | Role | Location & Language | Significance for Evaluation |
|---|---|---|---|
| **Bhaben Baruah** (`user-patient-01`) | Elder Patient | Guwahati, Assam (Assamese / `as`) | 8 historical sessions across all 4 games, active family album cards, scheduled routines. |
| **Dr. Priya Sharma** (`user-caregiver-01`) | Caregiver Lead | Guwahati Memory Clinic | Multi-patient dashboard, Recharts analytics, memory creator, observation notes journal. |
| **Areni Ao** (`user-patient-02`) | Elder Patient | Mokokchung, Nagaland (Nagamese/English) | Moderate activity, Ao shawl reminiscence, hydration routine. |
| **Tenzin Norbu** (`user-patient-03`) | New Patient | Tawang, Arunachal Pradesh | Demonstrates fresh step-by-step onboarding wizard with zero prior history. |

> **Evaluator Fast Switcher:** An evaluator quick-switcher button is available in the top navigation bar at all times to instantly toggle between personas with 1 click.

---

## 5. Local Setup & Execution Guide

### Prerequisites
- Node.js LTS (v20+ or v24 recommended)
- npm (v10+ or v11+)

### Installation Steps

1. **Clone and enter repository:**
   ```bash
   cd dementia
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   *(Note: The application includes full integrated local persistence with pre-seeded demo records out of the box. Cloud Supabase keys are optional).*

4. **Run Unit Tests:**
   Execute the automated test suite verifying adaptation rules, summaries, recommendations, and persistence:
   ```bash
   npm run test
   ```

5. **Build for Production:**
   Run TypeScript compiler and Vite production build:
   ```bash
   npm run build
   ```

6. **Start Local Development Server:**
   ```bash
   npm run dev
   ```
   Open your browser at: **`http://localhost:3000/`**

---

## 6. Database Schema & Migration Guide

Database migrations are located in `supabase/migrations/`:

- `20261019000001_initial_schema.sql`: Complete relational tables
- `20261019000002_row_level_security.sql`: Row-Level Security policies enforcing patient autonomy and restricting caregiver access strictly to authorized patient IDs.
- `20261019000003_seed_demo_data.sql`: Seed data migration with regional cultural assets and verified folklore.
- `20261019000004_cognitive_assessment_and_memories.sql`: Schema for Patient Registration, Initial Cognitive Assessment (5 categories), Score-based Game Recommendations, and Personal Memories with 3-stage Progressive Hints.

### SQLite Database & Python Backend Integration:
In addition to the Web client and Supabase migrations, a standalone SQLite database and Python module are provided in `database.py`:
- **SQLite Database File:** `dementia.db`
- **Schema & Operations Script:** `database.py` (implements all 9 relational tables: `Patients`, `Assessments`, `Assessment_Answers`, `Games`, `Game_Recommendations`, `Game_History`, `Personal_Memories`, `Memory_History`, `Reminders`).
- Run database verification directly:
  ```bash
  python database.py
  ```

---

## 7. Major Features Added

### Feature 1: Patient Registration, Login, Initial Cognitive Assessment & Score-Based Game Recommendations
1. **Patient Registration & Secure Login (`/auth`):**
   - Collects Full Name, Age, Gender, Email Address, Phone Number, Username, Password, and Emergency Contact.
   - Generates unique Patient ID (`PID-YYYY-NNNN`).
   - Secure salted SHA-256 password hashing.
   - Validates uniqueness of Email and Username.
   - Existing patients log in using Username/Email and Password, accessing their prior records without re-registration.
2. **Initial Cognitive Assessment (`/assessment`):**
   - Automatically redirects new patients to the assessment before dashboard access.
   - 5 cognitive categories: **Memory**, **Attention**, **Recognition**, **Problem-Solving**, and **Logical Thinking**.
   - Multiple-choice questions, picture recognition, number memory, word recall, pattern recognition, and routine deduction.
   - Large fonts, voice reading narration, and clear instructions.
   - Automatic percentage and category score calculation; each attempt is permanently persisted without overwriting past attempts.
3. **Score-Based Game Recommendations:**
   - 0–40%: Beginner-level cognitive games.
   - 41–70%: Easy-to-medium cognitive games.
   - 71–100%: Medium-to-advanced cognitive games.
   - Category performance targeted: lower memory recommends Picture Matching & Sequence Recall; lower attention recommends Sequence Recall; lower recognition recommends Everyday Objects.
   - Displays recommendations with detailed explanations and "Start Game Now" buttons.
4. **Progress & Assessment Comparison Reports (`/reports`):**
   - Displays latest vs previous assessment scores, showing percentage improvement and category trends over time.

### Feature 2: Personalized Memory Assistance Using Family Photos & 3 Progressive Hints ("My Memories" - `/memories`)
1. **Interactive Reminiscence Mode:**
   - Displays uploaded family photograph in a soothing frame.
   - **Stage 1:** Gentle question: *"Do you recognize this dear person? Take all the time you need."*
   - **Stage 2:** Hint 1: General relation / family context clue.
   - **Stage 3:** Hint 2: Routine, hobby, or shared memory clue.
   - **Stage 4:** Hint 3: Specific clue with first initial.
   - **Stage 5 / Show Answer:** Full reveal with Person's Name, Relationship, and Personal Story with audio narration.
   - **Next Memory Button:** Random selection avoiding immediate duplicate display when alternatives are available.
   - Logs viewed exposure history in `Memory_History`.
2. **Caregiver Memory Management:**
   - Caregivers can upload family photos (file uploader / base64 preview or URLs).
   - Form fields: Person Name, Relationship, Short Story, Hint 1, Hint 2, Hint 3.
   - Edit names, relationships, stories, and hints; delete outdated memory cards.
   - Memories are strictly isolated and linked to each patient's unique Patient ID.

---

## 8. AI Integrations, Guardrails & Ethical Compliance

1. **Deterministic Adaptive Difficulty:**
   - Evaluates a rolling window of recent sessions for that specific activity.
   - **Step Up (+1 Level):** Accuracy $\ge 85\%$ with $\le 1$ hint across recent sessions.
   - **Step Down (-1 Level):** Accuracy $< 55\%$ or hints $\ge 2.5$.
   - **Fatigue Protection:** Suggests a break when repeated abandonments are detected.
   - Explanations are stored in plain language in `personalization_settings.last_adaptation_reason`.
2. **Evidence-Based Analytics Summaries:**
   - Summaries cite exact database records (e.g., *"Patient completed 8 sessions with 88% average accuracy over the evaluated 14-day period"*).
   - Non-diagnostic disclaimer is rendered on every dashboard.
3. **Multimodal Voice Guidance:**
   - Integrated Web Speech API with regional accent voice selection (`as`, `en-IN`, `hi-IN`).
4. **Experimental Visual Interaction Monitor:**
   - Disabled by default.
   - Stores zero camera frames or video data.
   - Tracks only prolonged touchscreen inactivity ($> 45$s) to suggest a warm cup of tea or a calming flute melody.

---

## 8. Verification Results

- **Unit Test Suite:** 12 tests passed across 4 test suites (`adaptationEngine`, `summaries`, `recommendation`, `repository`).
- **Production Build:** Compiled cleanly with zero TypeScript errors into `dist/` (44.99 kB CSS, 795.97 kB JS).
- **HTTP Server Verification:** Dev server verified active at `http://localhost:3000/` returning `200 OK`.
