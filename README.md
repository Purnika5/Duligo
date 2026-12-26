# Duligo - 100% Free Duolingo-Inspired Language Learning Web Application

**Duligo** is a modern, commercial-grade language learning web application inspired by the UI/UX design, playful micro-animations, and interactive mechanics of Duolingo.

Everything in Duligo is **100% Free** with **no subscriptions or paywalls**. Built entirely using **HTML5, CSS3, Vanilla JavaScript, and XML** data storage, parsed dynamically with the **Fetch API and DOMParser**.

---

## 🚀 How to Run the Application

### Method 1: Direct Browser Open (Zero Setup - Easiest!)
1. Open the `dulingo` folder on your Desktop.
2. Double-click **`index.html`** in any modern web browser (Chrome, Edge, Firefox, Safari).
3. Duligo includes built-in fallback XML parsing via `DOMParser` so you can test all courses (Telugu, English, Spanish), lessons, audio, and leaderboards immediately without needing any server!

### Method 2: Using VS Code Live Server
1. Open the `dulingo` folder in **Visual Studio Code**.
2. Right-click on `index.html` and select **"Open with Live Server"** (or click **"Go Live"** at the bottom-right status bar).
3. Live Server will serve the app at `http://127.0.0.1:5500`.

---

## 🌟 Available Language Courses

1. **Telugu (🇮🇳 తెలుగు)**:
   - Learn the classical Indian language spoken by over 90 million people.
   - Greetings: *నమస్కారం (Namaskaram)*, *ధన్యవాదాలు (Dhanyavadalu)*, *మీరు ఎలా ఉన్నారు? (Meeru ela unnaru?)*, *నేను బాగున్నాను (Nenu bagunnanu)*.
   - Essential vocabulary: *నీళ్లు (Water)*, *అన్నం (Rice/Food)*, *పాలు (Milk)*, *మిత్రుడు (Friend)*.
   - Interactive word bubbles, matching pairs, and native voice pronunciation (`te-IN`).

2. **English (🇺🇸 English)**:
   - Master global conversational English for daily communication, careers, and travel.
   - Introductions, polite restaurant & café orders, and time-based greetings.
   - Sentence builder, pronunciation drills, and listening tests (`en-US`).

3. **Spanish (🇪🇸 Español)**:
   - Greetings, café dining, family pronouns, and unit review trophies.

---

## 🔑 Authentication & Login System

- **Dedicated Login & Sign Up Modal**: Toggle between "Log In" and "Create Account".
- **Instant One-Click Demo Profiles**:
  - 🦉 **Purnika (Current)**: Enrolled in Telugu 🇮🇳 and English 🇺🇸.
  - 🌟 **Alex (Polyglot)**: 500 XP in Gold League.
  - 🚀 **Custom Profiles**: Create your own account with custom names, daily goals, and streaks!
- **Persistent Profiles**: Saved securely in `localStorage`.

---

## 🛠️ Technology Stack

- **HTML5**: Semantic single-page application structure.
- **CSS3**: Duolingo 3D button system, responsive layouts (desktop, tablet, mobile dock), night/dark mode toggle.
- **Vanilla JavaScript**: Pure JS modules (no React or frontend frameworks).
- **XML Data Storage**: Parsed via `fetch()` and `DOMParser` (`courses.xml`, `curriculum.xml`, `questions.xml`, `leaderboards.xml`, `quests.xml`, `achievements.xml`, `shop.xml`).
- **Web Audio API**: Procedural sound synthesis (chimes, error buzzes, pops, streak flames, fanfare).
- **Web Speech API**: Multi-language pronunciation (Telugu, English, Spanish).

---

## 🛠 Editing course content

Vocabulary for generated lessons lives in `tools/content_data.py`; hand-written questions live in `tools/source/*.xml`.
After editing either, run `python3 tools/build_content.py` to rebuild `data/*.xml`, `data/*.whtl` and `js/embedded-data.js`.
