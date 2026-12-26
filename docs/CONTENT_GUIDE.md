# Content guide

[← Back to README](../README.md)

## Which file to edit

| To change | Edit | Then |
|---|---|---|
| Vocabulary or phrases in a generated lesson | `tools/content_data.py` | Run the generator |
| A hand-written question | `tools/source/questions.xml` | Run the generator |
| Telugu or English units | `tools/source/curriculum.xml` | Run the generator |
| Units in the other five courses | `tools/build_content.py` | Run the generator |
| Shop, quests, badges, league | `data/<file>.xml` | Run the generator |

Do not edit `data/courses.xml`, `data/curriculum.xml`, `data/questions.xml` or `js/embedded-data.js` directly. The generator overwrites them.

## How it works

```mermaid
flowchart LR
    V[content_data.py] --> G[build_content.py]
    S[tools/source/*.xml] --> G
    G --> D[data/*.xml]
    D --> W[data/*.whtl]
    D --> E[js/embedded-data.js]
```

The generator keeps hand-written questions and tops up each group to **8 exercises per lesson** and **10 per trophy review**.

## Run the generator

It needs **Python 3.12 or newer** and no packages. Set `PYTHONHASHSEED` so repeated runs give identical output; without it, some wrong answers in fill-in-the-blank exercises vary between runs.

```bash
# macOS / Linux
PYTHONHASHSEED=0 python3 tools/build_content.py
```

```powershell
# Windows PowerShell
$env:PYTHONHASHSEED = "0"; python tools/build_content.py
```

It prints `done`. The first seeded run may change some existing wrong answers.

## Vocabulary format

Each line is `target|romanisation|English`. Leave the middle part empty when it is not needed.

```python
'es_example_1': L('''
el pan||bread
la leche||milk
el queso||cheese
la sopa||soup
el arroz||rice
la fruta||fruit
el huevo||egg
la carne||meat
''','''
Quiero pan||I want bread
La sopa está caliente||The soup is hot
Me gusta la fruta||I like fruit
'''),
```

Use at least **8 words and 3 phrases** so exercises do not repeat.

## Add a lesson

1. Add an entry to `LESSONS` in `content_data.py`.
2. Add its key to the unit's entry in `TROPHIES` so the review includes it.
3. Add a node to the unit with a unique `id` and a `questionsRef` equal to the lesson key.
4. Run the generator, reload the app and play the lesson.

## Add a course

1. Add the course to `tools/source/courses.xml`.
2. Add its prefix and speech locale to `COURSE_META`, and check `course_of()`, in `content_data.py`.
3. Add its lessons and trophies.
4. Define its units in `build_content.py`, following `it_units`, and include them where the curriculum is assembled.
5. Add its unit count to the course-count dictionary in `build_content.py`.
6. Add its locale to the `speechLang` map in `showGuidebookModal()` in `ui-manager.js`.
7. Run the generator and test every node.
