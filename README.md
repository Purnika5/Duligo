<div align="center">

# 🦉 Duligo

**A free, gamified language-learning web app, built with plain HTML, CSS, JavaScript and XML.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![XML](https://img.shields.io/badge/Data-XML-0060AC)
![Runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-0-58cc02)

[Quick start](#-quick-start) · [Features](#-features) · [Architecture](#-architecture) · [Documentation](#-documentation) · [Limitations](#-current-limitations)

<img src="docs/images/learn-path.png" alt="Duligo learning path for the Spanish course" width="860">

</div>

Duligo teaches vocabulary and short phrases in **7 languages** through bite-sized interactive lessons. It has no framework, build step, server or package install: open `login.html` in a browser and it runs.

## 📊 At a glance

| Courses | Units | Lessons | Unit reviews | Reward chests | Exercises | Exercise types |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 7 | 26 | 55 | 26 | 24 | 704 | 5 |

## 🚀 Quick start

**Option 1: open the file.** Download the repository and double-click `login.html`.

**Option 2: run a local server.**

```bash
git clone https://github.com/Purnika5/Duligo.git
cd Duligo
python -m http.server 5500
```

Then open <http://localhost:5500/login.html>. VS Code's Live Server extension works too.

**Sign in** by creating an account or tapping a demo profile:

| Username | Password | Profile |
|---|---|---|
| `purnika` | `duligo123` | Beginner, Telugu course |
| `alex` | `duligo123` | 520 XP, English course |

> Accounts exist only in your own browser. Do not reuse a real password; see [Security](docs/ARCHITECTURE.md#security-model).

## ✨ Features

### Learning
- **Five exercise types:** multiple choice, sentence building, matching pairs, fill in the blank and listening
- **Winding lesson path** with units, reward chests and trophy reviews; every lesson is open from the start
- **Unit guidebooks** with key phrases and tap-to-hear pronunciation
- **Spoken audio** through the browser's Web Speech API, with a slow "turtle" speed for listening exercises
- **Onboarding wizard** for language, daily goal and an optional quiz

### Motivation
- XP, gems and hearts, with a lesson summary and confetti
- Quests, achievement badges, a shop and a league table
- Sound effects synthesised live with the Web Audio API, so there are no audio files

### Experience
- Light and dark themes, remembered between visits
- Layouts for desktop, tablet and phone
- Keyboard control in lessons: <kbd>1</kbd>–<kbd>4</kbd> select a card, <kbd>Enter</kbd> checks or continues, <kbd>Esc</kbd> opens the exit prompt
- Several profiles per browser, each with separate progress

## 🖼️ Screenshots

| Lesson | Lesson complete |
|:---:|:---:|
| ![Multiple-choice exercise](docs/images/lesson.png) | ![Lesson summary](docs/images/lesson-complete.png) |
| **Quests and badges** | **Shop** |
| ![Quests](docs/images/quests.png) | ![Shop](docs/images/shop.png) |
| **League table** | **Dark mode** |
| ![League table](docs/images/leaderboard.png) | ![Dark mode](docs/images/dark-mode.png) |

<details>
<summary><b>Phone layout</b></summary>
<br>
<img src="docs/images/mobile.png" alt="Duligo on a phone" width="280">
</details>

## 🌍 Courses

| Course | Speech locale | Units | Lessons | Topics |
|---|---|:---:|:---:|---|
| 🇮🇳 Telugu | `te-IN` | 5 | 10 | Greetings, daily life, food, travel, family |
| 🇺🇸 English | `en-US` | 5 | 8 | Social talk, dining, workplace, travel, idioms |
| 🇪🇸 Spanish | `es-ES` | 4 | 9 | Food and drink, family, travel, daily life |
| 🇫🇷 French | `fr-FR` | 3 | 7 | Greetings, café and food, travel |
| 🇩🇪 German | `de-DE` | 3 | 7 | Greetings, café and food, travel |
| 🇯🇵 Japanese | `ja-JP` | 3 | 7 | Greetings, food and drink, travel |
| 🇮🇹 Italian | `it-IT` | 3 | 7 | Greetings, café and food, travel |

Telugu and Japanese words are shown with romanisation in many exercises.

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Pages
        L[login.html]
        I[index.html]
    end
    subgraph Controllers
        A[app.js]
        U[ui-manager.js]
        E[lesson-engine.js]
    end
    subgraph Services
        AU[auth-service.js]
        ST[storage-service.js]
        X[xml-service.js]
        SO[sound-service.js]
    end
    L --> AU
    L -->|signed in| I --> A
    A --> AU
    A --> U
    U -->|start lesson| E
    U --> X
    U --> ST
    E --> X
    E --> ST
    E --> SO
    X -->|over HTTP| D[(data/*.xml)]
    X -->|fallback, file://| M[(embedded-data.js)]
    AU --> B[(Browser storage)]
    ST --> B
```

Course content lives in XML, separate from the code. Browsers block `fetch()` on `file://` pages, so the same XML is also embedded in a JavaScript file. That is why double-clicking the page works. [Read the full architecture guide →](docs/ARCHITECTURE.md)

## 📁 Project structure

```text
Duligo/
├── login.html              Sign-in and sign-up page (start here)
├── index.html              Main app shell; redirects to login without a session
├── css/
│   ├── base.css            Design tokens, themes, reset
│   ├── components.css      Buttons, cards, modals, toasts
│   ├── layout.css          Sidebar, top bar, responsive rules
│   ├── path.css            Lesson path
│   ├── lesson.css          Exercise screens
│   └── views.css           League, quests, shop, profile
├── js/
│   ├── app.js              Startup, session check, theme
│   ├── auth-service.js     Local accounts and session
│   ├── storage-service.js  Profile, XP, gems, hearts, badges
│   ├── xml-service.js      Loads and parses course data
│   ├── lesson-engine.js    Runs exercises and checks answers
│   ├── sound-service.js    Sound effects and speech
│   ├── ui-manager.js       Renders all views and dialogs
│   └── embedded-data.js    Generated copy of data/*.xml
├── data/                   Course, question, shop, quest and league XML
├── tools/                  Python content generator and its sources
└── docs/                   Documentation and screenshots
```

## 📚 Documentation

| Guide | What it covers |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | Modules, startup and lesson flow, scoring, security |
| [Data reference](docs/DATA_REFERENCE.md) | XML formats and browser storage |
| [Content guide](docs/CONTENT_GUIDE.md) | Adding words, lessons and courses |
| [Deployment](docs/DEPLOYMENT.md) | Publishing with GitHub Pages or another static host |
| [Contributing](CONTRIBUTING.md) | Workflow and manual test checklist |

## 🧰 Technology

| Area | Used for |
|---|---|
| HTML5, CSS custom properties | Structure, theming, responsive layout |
| Vanilla JavaScript classes | All application logic |
| XML, `fetch()`, `DOMParser` | Content storage and loading |
| `localStorage`, `sessionStorage` | Profiles, progress, session |
| Web Audio, Web Speech, Canvas | Effects, pronunciation, confetti |
| Python 3.12+ (optional) | Regenerating course content |

## ⚠️ Current limitations

- **No backend.** Progress stays in one browser, and sign-in is for demonstration only.
- **The league table uses sample competitors.** Only your own XP is live, and leagues do not promote or reset.
- **Streaks and quests do not follow the calendar.** The streak number stays at its starting value, and quest progress does not reset daily.
- **Listening quest progress is not counted** when you complete listening exercises.
- **Running out of hearts shows a message but does not stop the lesson.** Heart practice does not yet restore a heart; use Heart Refill in the shop.
- **Three shop items have no effect yet:** Double or Nothing and both outfits spend gems only. Streak Freeze is counted but never used.
- **The "Review Mistakes" and "Listening Drill" cards** both open a fixed Spanish lesson.
- **The Sharpshooter, Wildfire and Overachiever badges** have no unlock rule yet.
- **The placement quiz awards XP but does not skip units.** It uses Spanish questions for every course.
- **Pronunciation depends on the voices** installed in your browser and operating system.

## 🗺️ Roadmap ideas

- [ ] Date-based streaks and daily quest resets
- [ ] Mistake tracking that feeds the review session
- [ ] Working outfits, wagers and streak freezes
- [ ] Course-specific placement tests and practice sets
- [ ] Backend with secure accounts and synced progress
- [ ] Automated tests

## 👩‍💻 Author

**Purnika Naga Durga Jyothi** · [@Purnika5](https://github.com/Purnika5)

---

<sub>Duligo is an independent educational project inspired by Duolingo. It is not affiliated with or endorsed by Duolingo, Inc.</sub>
