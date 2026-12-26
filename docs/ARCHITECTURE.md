# Architecture

[← Back to README](../README.md)

Duligo is a client-only app with two HTML pages. Each script creates one shared object on `window`, and the scripts talk to each other through those objects. There is no bundler or module loader, so **script order in `index.html` matters**.

## Modules

| Load order | File | Global | Responsibility |
|:---:|---|---|---|
| 1 | `sound-service.js` | `soundService` | Synthesised effects and text-to-speech |
| 2 | `auth-service.js` | `authService` | Accounts, password check, session |
| 3 | `storage-service.js` | `storageService` | Active profile and all progress changes |
| 4 | `embedded-data.js` | `DULIGO_EMBEDDED_XML` | Generated copy of the XML files |
| 5 | `xml-service.js` | `xmlService` | Loads, caches and parses XML into objects |
| 6 | `lesson-engine.js` | `lessonEngine` | Lesson state, exercise rendering, answer checking |
| 7 | `ui-manager.js` | `uiManager` | Navigation, six views, dialogs, toasts |
| 8 | `app.js` | none | Startup after `DOMContentLoaded` |

`login.html` loads only `auth-service.js`.

## Startup

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as app.js
    participant Au as authService
    participant S as storageService
    participant U as uiManager
    B->>A: DOMContentLoaded
    A->>A: apply saved theme
    A->>Au: getSession()
    alt no session
        A->>B: redirect to login.html
    else signed in
        A->>S: login(username, name)
        opt onboarding not finished
            A->>U: showOnboardingWizard()
        end
        A->>U: renderActiveView()
    end
```

## Loading content

`xmlService.loadXml(name)` tries these sources in order:

1. The in-memory cache
2. `fetch('data/<name>')`, which works over HTTP
3. The copy in `embedded-data.js`, which makes `file://` work
4. A small built-in sample inside `xml-service.js`, used only if the embedded copy is missing

Answer options are shuffled each time a question group is loaded.

## Lesson flow

```mermaid
stateDiagram-v2
    [*] --> Question: startLesson()
    Question --> Checked: Check or Skip
    Checked --> Question: Continue, more questions
    Checked --> Complete: Continue, last question
    Complete --> [*]: Finish
    Question --> [*]: Exit and confirm
```

If a lesson refers to a missing question group, the engine falls back to the first Telugu, English or Spanish group.

### Answer checking

| Exercise | Counts as correct when |
|---|---|
| Multiple choice, listening, fill in the blank | The chosen text equals the correct answer |
| Sentence building | The chosen words, joined with spaces, equal the correct answer |
| Matching pairs | Every pair is matched; wrong attempts are not penalised |

Comparison ignores letter case and surrounding spaces, but not accents or punctuation. A skipped question counts as a mistake.

## Rewards

| Event | Effect |
|---|---|
| Wrong or skipped answer | −1 heart, never below 0 |
| First completion of a lesson or trophy | The XP set in `curriculum.xml` |
| Repeat of a completed lesson | 10 XP |
| Practice Hub session | 10 XP |
| Placement quiz | 25 XP |
| Chest | Gems set in `curriculum.xml`, once per chest |
| Lesson accuracy of 90% or more | +1 accuracy quest progress |

Accuracy is `(questions − mistakes) / questions`, rounded to a whole percentage.

Three badges unlock automatically:

| Badge | Rule | Gems |
|---|---|:---:|
| Sage | 100 total XP | 40 |
| Scholar | 4 completed lessons | 75 |
| Polyglot | 2 courses started | 60 |

These rules are written in `storageService.checkAchievements()`. Changing `achievements.xml` alone changes only what is displayed.

## Theming and layout

Colours, radii and shadows are CSS variables in `base.css`. Dark mode sets `data-theme="dark"` on `<html>`.

| Width | Layout |
|---|---|
| Above 1180px | Full sidebar, content, right panel |
| 993–1180px | Icon sidebar, content, right panel |
| 769–992px | Icon sidebar and content |
| 768px and below | Top bar, content, bottom navigation |

## Security model

**Sign-in is a demonstration, not protection.**

- Accounts live in `localStorage`, where anyone using that browser can read or edit them.
- Passwords go through a fast, unsalted, non-cryptographic hash. It would not withstand an attack.
- The demo password is public.
- Some views insert text, including the profile name, with `innerHTML`. Escape it before adding any shared or server-provided data.

A production version needs a server that handles accounts, uses a password hash such as Argon2 or bcrypt, and validates rewards.

The app makes no analytics calls. `index.html` requests fonts from Google Fonts, and some browsers use an online service for speech voices.
