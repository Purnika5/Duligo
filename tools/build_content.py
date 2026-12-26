# -*- coding: utf-8 -*-
"""Builds data/questions.xml, data/curriculum.xml, data/courses.xml from tools/source/*.xml + content_data.py,
then refreshes data/*.whtl copies and js/embedded-data.js.   Run:  python3 tools/build_content.py
"""
import re, json, random, sys, os
from xml.sax.saxutils import escape, quoteattr
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from content_data import LESSONS, TROPHIES, course_of, COURSE_META

LESSON_TARGET, TROPHY_TARGET = 8, 10
rd = lambda p: open(os.path.join(HERE, 'source', p), encoding='utf8').read()
q_src, c_src, co_src = rd('questions.xml'), rd('curriculum.xml'), rd('courses.xml')

def shown(t, rom):   # Telugu shows romanization in brackets
    return f'{t} ({rom})' if rom else t

def clean_token(tok):
    m = re.match(r'^([¿¡"]*)(.+?)([,.?!:;]*)$', tok)
    return m.groups() if m else ('', tok, '')

def gen_items(gid, vocab, phrases, n, rng):
    course = course_of(gid); lang, sp = COURSE_META[course]; is_en = course == 'en'
    pool = vocab[:]; rng.shuffle(pool)
    if len(pool) < 8: pool = pool + vocab
    V = lambda i: pool[i % len(pool)]
    def distract(correct, key, k=3):
        others = [x for x in vocab if x[key] != correct[key]] if False else [x for x in vocab if x != correct]
        rng.shuffle(others); return others[:k]
    def mc_opts(correct, texter, key_other):
        wrong = [texter(x) for x in distract(correct, 0)]
        opts = [(texter(correct), True)] + [(w, False) for w in wrong]
        rng.shuffle(opts); return opts
    items = []; idx = [0]
    def iid(): idx[0] += 1; return f'{gid}_g{idx[0]}'
    def opts_xml(opts, icon=False):
        return '\n'.join(f'        <option id="o{i+1}" text={quoteattr(t)}{" isCorrect=\"true\"" if c else ""} />' for i, (t, c) in enumerate(opts))
    def mc_t2e(v):
        opts = mc_opts(v, lambda x: x[2], 2)
        prompt = f'What does "{shown(v[0], v[1])}" mean?'
        return f'''    <item type="multiple-choice" id="{iid()}">
      <prompt>{escape(prompt)}</prompt>
      <promptSpeech>{escape(v[0])}</promptSpeech>
      <promptSpeechLang>{sp}</promptSpeechLang>
      <speechLang>{sp}</speechLang>
      <options>
{opts_xml(opts)}
      </options>
      <explanation>{escape(f'"{shown(v[0], v[1])}" means "{v[2]}".')}</explanation>
    </item>'''
    def mc_e2t(v):
        opts = mc_opts(v, lambda x: shown(x[0], x[1]), 0)
        prompt = f'Which expression matches: "{v[2]}"?' if is_en else f'How do you say "{v[2]}" in {lang}?'
        return f'''    <item type="multiple-choice" id="{iid()}">
      <prompt>{escape(prompt)}</prompt>
      <speechLang>{sp}</speechLang>
      <options>
{opts_xml(opts)}
      </options>
      <explanation>{escape(f'"{v[2]}" is "{shown(v[0], v[1])}" in {lang}.')}</explanation>
    </item>'''
    def match(vs):
        pairs = '\n'.join(f'        <pair left={quoteattr(v[0])} right={quoteattr(v[2])} />' for v in vs)
        return f'''    <item type="matching-pairs" id="{iid()}">
      <prompt>{"Match each expression with its meaning:" if is_en else f"Match the {lang} words with their English meaning:"}</prompt>
      <speechLang>{sp}</speechLang>
      <pairs>
{pairs}
      </pairs>
      <explanation>Great matching! These words are now in your memory.</explanation>
    </item>'''
    def listen(v):
        opts = mc_opts(v, lambda x: x[0], 0)
        return f'''    <item type="listening" id="{iid()}">
      <prompt>Listen and choose what you hear:</prompt>
      <speechText>{escape(v[0])}</speechText>
      <speechLang>{sp}</speechLang>
      <correctAnswer>{escape(v[0])}</correctAnswer>
      <options>
{opts_xml(opts)}
      </options>
      <explanation>{escape(f'You heard "{shown(v[0], v[1])}" which means "{v[2]}".')}</explanation>
    </item>'''
    def order(p):
        toks = p[0].split()
        other = [t for ph in phrases if ph != p for t in ph[0].split() if t not in toks]
        extra = rng.sample(other, 1) if other else []
        words = toks + extra; rng.shuffle(words)
        if words == toks and len(words) > 1: words.reverse()
        prompt = f'Build the sentence: {p[2]}' if is_en else f'Arrange in {lang}: "{p[2]}"'
        wx = '\n'.join(f'        <word>{escape(w)}</word>' for w in words)
        return f'''    <item type="word-order" id="{iid()}">
      <prompt>{escape(prompt)}</prompt>
      <targetText>{escape(p[2])}</targetText>
      <speechText>{escape(p[0])}</speechText>
      <speechLang>{sp}</speechLang>
      <correctAnswer>{escape(p[0])}</correctAnswer>
      <words>
{wx}
      </words>
      <explanation>{escape(f'"{shown(p[0], p[1])}" = {p[2]}')}</explanation>
    </item>'''
    def fill(p):
        toks = p[0].split()
        cand = [i for i, t in enumerate(toks) if len(clean_token(t)[1]) >= 3] or list(range(len(toks)))
        i = rng.choice(cand); pre, word, post = clean_token(toks[i])
        sent = ' '.join(toks[:i] + [pre + '___' + post] + toks[i+1:])
        pool_w = list({clean_token(t)[1] for ph in phrases + vocab for t in ph[0].split()} - {word})
        pool_w = [w for w in pool_w if w.lower() != word.lower()]
        rng.shuffle(pool_w)
        opts = [(word, True)] + [(w, False) for w in pool_w[:2]]; rng.shuffle(opts)
        prompt = f'Complete the sentence: "{p[2]}"'
        return f'''    <item type="fill-blank" id="{iid()}">
      <prompt>{escape(prompt)}</prompt>
      <speechLang>{sp}</speechLang>
      <sentence>{escape(sent)}</sentence>
      <correctAnswer>{escape(word)}</correctAnswer>
      <options>
{opts_xml(opts)}
      </options>
      <explanation>{escape(f'"{shown(p[0], p[1])}" = {p[2]}')}</explanation>
    </item>'''
    P = lambda i: phrases[i % len(phrases)]
    recipe = [lambda: mc_t2e(V(0)), lambda: mc_e2t(V(1)), lambda: match([V(0), V(1), V(2), V(3)]),
              lambda: listen(V(2)), lambda: order(P(0)), lambda: mc_t2e(V(3)),
              lambda: fill(P(1)), lambda: mc_e2t(V(4)), lambda: match([V(4), V(5), V(6), V(7)]),
              lambda: order(P(2))]
    return [recipe[i]() for i in range(min(n, len(recipe)))]

# ---------------------------------------------------------------- QUESTIONS
out = q_src
groups_in_src = dict((m.group(1), m.group(2)) for m in re.finditer(r'<group id="([^"]*)">(.*?)</group>', q_src, re.S))
def vocab_phrases(gid):
    if gid in LESSONS: return LESSONS[gid]['vocab'], LESSONS[gid]['phrases']
    v, p = [], []
    for l in TROPHIES[gid]: v += LESSONS[l]['vocab']; p += LESSONS[l]['phrases']
    return v, p
all_gids = list(LESSONS) + list(TROPHIES)
new_groups = []
for gid in all_gids:
    existing = len(re.findall(r'<item ', groups_in_src.get(gid, '')))
    target = TROPHY_TARGET if gid in TROPHIES else LESSON_TARGET
    need = target - existing
    if need <= 0: continue
    rng = random.Random(gid)
    vocab, phrases = vocab_phrases(gid)
    if gid in TROPHIES:   # review: sample from the combined pool, put phrases in varied order
        vocab = vocab[:]; phrases = phrases[:]; rng.shuffle(vocab); rng.shuffle(phrases)
        # mix of 8 distinct vocab words for the recipe
    items = gen_items(gid, vocab, phrases, need, rng)
    body = '\n'.join(items)
    if gid in groups_in_src:
        out = out.replace(f'<group id="{gid}">{groups_in_src[gid]}</group>',
                          f'<group id="{gid}">{groups_in_src[gid].rstrip()}\n\n{body}\n  </group>', 1)
    else:
        new_groups.append(f'  <group id="{gid}">\n{body}\n  </group>')
out = out.replace('</questions>', '\n  <!-- ===== GENERATED CONTENT: Spanish units 2-4, French, German (tools/build_content.py) ===== -->\n' + '\n'.join(new_groups) + '\n</questions>')
open(os.path.join(ROOT, 'data/questions.xml'), 'w', encoding='utf8').write(out)

# ---------------------------------------------------------------- CURRICULUM
OFFS5 = ['offset-center', 'offset-left-1', 'offset-left-2', 'offset-center', 'offset-right-1']
OFFS4 = ['offset-center', 'offset-right-1', 'offset-center', 'offset-left-1']
def unit_xml(uid, num, title, desc, color, summary, tip_title, phrases, nodes):
    ph = '\n'.join(f'          <phrase target={quoteattr(a)} native={quoteattr(b)} />' for a, b in phrases)
    offs = OFFS5 if len(nodes) >= 5 else OFFS4
    nx = []
    for i, (nid, ntitle, typ, icon, xp, ref, gems) in enumerate(nodes):
        extra = f' gems="{gems}"' if typ == 'chest' else ''
        ic = f' icon="{icon}"' if icon else ''
        rf = f' questionsRef="{ref}"' if ref else ''
        nx.append(f'        <node id="{nid}" title={quoteattr(ntitle)} type="{typ}"{ic}{extra} xp="{xp}"{rf} offset="{offs[i]}" />')
    return f'''    <unit id="{uid}" number="{num}" title={quoteattr(title)} description={quoteattr(desc)} color="{color}">
      <guidebook>
        <summary>{escape(summary)}</summary>
        <tip title={quoteattr(tip_title)}>
{ph}
        </tip>
      </guidebook>
      <nodes>
{chr(10).join(nx)}
      </nodes>
    </unit>'''

def lessons_nodes(p, items, trophy_ref, unit_no, trophy_xp):
    """items = [(title, icon, xp, ref)] -> lessons, a chest after the 2nd lesson, trophy"""
    nodes = []
    for i, (t, ic, xp, ref) in enumerate(items):
        nodes.append((f'{p}_l{i+1}', t, 'lesson', ic, xp, ref, 0))
        if i == 1 and len(items) > 2 or (i == 0 and len(items) == 2): nodes.append((f'{p}_chest1', 'Treasure Chest', 'chest', '', 0, '', 30 + unit_no * 5))
    nodes.append((f'{p}_trophy', f'Unit {unit_no} Trophy', 'trophy', '', trophy_xp, trophy_ref, 0))
    return nodes

es_units = [
  unit_xml('u1', 1, 'Order Food & Drinks', 'Greet people, order drinks and talk about who is who', '#059669',
    'Master basic Spanish greetings and how to politely order drinks and food.', 'Saying Hello',
    [('¡Hola, buenos días!', 'Hello, good morning!'), ('Mucho gusto', 'Nice to meet you'), ('Quiero un café, por favor', 'I would like a coffee, please')],
    [('u1_l1', 'Basics & Greetings', 'lesson', 'hand', 15, 'basics_1', 0), ('u1_l2', 'Café & Drinks', 'lesson', 'coffee', 15, 'cafe_1', 0),
     ('u1_chest1', 'Mystery Chest', 'chest', '', 0, '', 25), ('u1_l3', 'People & Pronouns', 'lesson', 'person', 20, 'people_1', 0),
     ('u1_trophy', 'Unit 1 Trophy', 'trophy', '', 30, 'unit1_review', 0)]),
  unit_xml('es_u2', 2, 'Family & Home', 'Talk about your family and describe your house', '#2563eb',
    'Name family members and the rooms and things in a home.', 'Family & Home',
    [('Esta es mi familia', 'This is my family'), ('Mi casa es grande', 'My house is big'), ('Tengo dos hermanos', 'I have two brothers')],
    lessons_nodes('es_u2', [('Family Members', 'people', 20, 'es_family_1'), ('Around the House', 'star', 20, 'es_home_1')], 'es_trophy_2', 2, 40)),
  unit_xml('es_u3', 3, 'Travel & Directions', 'Get around town, buy tickets and ask for directions', '#f59e0b',
    'Use transport words and ask where places are.', 'Getting Around',
    [('Un billete, por favor', 'One ticket, please'), ('¿Dónde está el hotel?', 'Where is the hotel?'), ('Gire a la izquierda', 'Turn left')],
    lessons_nodes('es_u3', [('Transport', 'plane', 25, 'es_transport_1'), ('Directions', 'compass', 25, 'es_directions_1')], 'es_trophy_3', 3, 45)),
  unit_xml('es_u4', 4, 'Daily Life & Time', 'Say the time, days and what you do every day', '#8b5cf6',
    'Tell the time, talk about days and use common everyday verbs.', 'Time & Routine',
    [('¿Qué hora es?', 'What time is it?'), ('Hoy es lunes', 'Today is Monday'), ('Yo trabajo todos los días', 'I work every day')],
    lessons_nodes('es_u4', [('Time & Numbers', 'clock', 25, 'es_time_1'), ('Daily Routine', 'calendar', 30, 'es_daily_1')], 'es_trophy_4', 4, 60)),
]
def course_units(code, units):
    xs = []
    for n, (title, desc, color, summary, tip, phr, lessons) in enumerate(units, 1):
        xs.append(unit_xml(f'{code}_u{n}', n, title, desc, color, summary, tip, phr,
                           lessons_nodes(f'{code}_u{n}', lessons[0], lessons[1], n, 30 + n * 5 + 5)))
    return '\n\n'.join(xs)
fr_units = course_units('fr', [
  ('Greetings & Politeness', 'Say hello, introduce yourself and be polite in French', '#ce82ff', 'Greet people and use polite French expressions.', 'Saying Hello',
   [('Bonjour', 'Hello'), ('Comment allez-vous?', 'How are you?'), ("Je m'appelle Marie", 'My name is Marie')],
   ([('Bonjour & Salutations', 'hand', 15, 'fr_greet_1'), ('Se présenter', 'person', 15, 'fr_intro_1'), ('Politesse', 'star', 20, 'fr_polite_1')], 'fr_trophy_1')),
  ('Café & Food', 'Order at a café and in a restaurant', '#059669', 'Name drinks and dishes and order politely.', 'At the Café',
   [("Un café, s'il vous plaît", 'A coffee, please'), ('Une table pour deux', 'A table for two'), ('C\'est délicieux', 'It is delicious')],
   ([('Au café', 'coffee', 20, 'fr_cafe_1'), ('Au restaurant', 'apple', 20, 'fr_food_1')], 'fr_trophy_2')),
  ('Travel & City', 'Use transport and find your way around', '#f59e0b', 'Talk about transport and ask for directions.', 'Getting Around',
   [('Un billet pour Paris', 'A ticket to Paris'), ('Où est la gare?', 'Where is the station?'), ('Tournez à gauche', 'Turn left')],
   ([('Transport', 'plane', 25, 'fr_transport_1'), ('En ville', 'compass', 25, 'fr_city_1')], 'fr_trophy_3')),
])
de_units = course_units('de', [
  ('Greetings & Politeness', 'Say hello, introduce yourself and be polite in German', '#ef4444', 'Greet people and use polite German expressions.', 'Saying Hello',
   [('Guten Morgen', 'Good morning'), ("Wie geht's?", 'How are you?'), ('Ich heiße Anna', 'My name is Anna')],
   ([('Begrüßungen', 'hand', 15, 'de_greet_1'), ('Sich vorstellen', 'person', 15, 'de_intro_1'), ('Höflichkeit', 'star', 20, 'de_polite_1')], 'de_trophy_1')),
  ('Café & Food', 'Order at a café and in a restaurant', '#059669', 'Name drinks and dishes and order politely.', 'At the Café',
   [('Einen Kaffee, bitte', 'A coffee, please'), ('Einen Tisch für zwei', 'A table for two'), ('Das schmeckt lecker', 'It tastes delicious')],
   ([('Im Café', 'coffee', 20, 'de_cafe_1'), ('Im Restaurant', 'apple', 20, 'de_food_1')], 'de_trophy_2')),
  ('Travel & City', 'Use transport and find your way around', '#f59e0b', 'Talk about transport and ask for directions.', 'Getting Around',
   [('Eine Fahrkarte nach Berlin', 'A ticket to Berlin'), ('Wo ist der Bahnhof?', 'Where is the train station?'), ('Gehen Sie links', 'Go left')],
   ([('Verkehr', 'plane', 25, 'de_transport_1'), ('In der Stadt', 'compass', 25, 'de_city_1')], 'de_trophy_3')),
])
ja_units = course_units('ja', [
  ('Greetings & Basics', 'Say hello, introduce yourself and be polite in Japanese', '#ef4444', 'Greet people and use polite Japanese expressions.', 'Saying Hello',
   [('こんにちは (Konnichiwa)', 'Hello'), ('はじめまして (Hajimemashite)', 'Nice to meet you'), ('ありがとう (Arigatou)', 'Thank you')],
   ([('Greetings', 'hand', 15, 'ja_greet_1'), ('Introductions', 'person', 15, 'ja_intro_1'), ('Politeness', 'star', 20, 'ja_polite_1')], 'ja_trophy_1')),
  ('Food & Drinks', 'Order drinks and meals', '#059669', 'Name common foods and order politely.', 'Ordering',
   [('水を ください (Mizu o kudasai)', 'Please give me water'), ('これは おいしいです (Kore wa oishii desu)', 'This is delicious')],
   ([('Food & Drinks', 'coffee', 20, 'ja_food_1'), ('Restaurant', 'apple', 20, 'ja_restaurant_1')], 'ja_trophy_2')),
  ('Travel & City', 'Use transport and find your way around', '#f59e0b', 'Talk about transport and ask for directions.', 'Getting Around',
   [('駅は どこですか (Eki wa doko desu ka)', 'Where is the station?'), ('切符を ください (Kippu o kudasai)', 'One ticket, please')],
   ([('Transport', 'plane', 25, 'ja_transport_1'), ('In the City', 'compass', 25, 'ja_city_1')], 'ja_trophy_3')),
])
it_units = course_units('it', [
  ('Greetings & Politeness', 'Say hello, introduce yourself and be polite in Italian', '#22c55e', 'Greet people and use polite Italian expressions.', 'Saying Hello',
   [('Ciao', 'Hello'), ('Come stai?', 'How are you?'), ('Mi chiamo Marco', 'My name is Marco')],
   ([('Saluti', 'hand', 15, 'it_greet_1'), ('Presentazioni', 'person', 15, 'it_intro_1'), ('Cortesia', 'star', 20, 'it_polite_1')], 'it_trophy_1')),
  ('Café & Food', 'Order at a café and in a restaurant', '#059669', 'Name drinks and dishes and order politely.', 'At the Café',
   [('Un caffè, per favore', 'A coffee, please'), ('Un tavolo per due', 'A table for two')],
   ([('Al bar', 'coffee', 20, 'it_cafe_1'), ('Al ristorante', 'apple', 20, 'it_food_1')], 'it_trophy_2')),
  ('Travel & City', 'Use transport and find your way around', '#f59e0b', 'Talk about transport and ask for directions.', 'Getting Around',
   [('Un biglietto per Roma', 'A ticket to Rome'), ('Dov\'è la stazione?', 'Where is the station?')],
   ([('Trasporti', 'plane', 25, 'it_transport_1'), ('In città', 'compass', 25, 'it_city_1')], 'it_trophy_3')),
])
cur = c_src
a = cur.index('<curriculum courseId="es">'); b = cur.index('</curriculum>', a) + len('</curriculum>')
cur = cur[:a] + '<curriculum courseId="es">\n' + '\n\n'.join(es_units) + '\n  </curriculum>\n\n  <!-- FRENCH -->\n  <curriculum courseId="fr">\n' + fr_units + '\n  </curriculum>\n\n  <!-- GERMAN -->\n  <curriculum courseId="de">\n' + de_units + '\n  </curriculum>\n\n  <!-- JAPANESE -->\n  <curriculum courseId="ja">\n' + ja_units + '\n  </curriculum>\n\n  <!-- ITALIAN -->\n  <curriculum courseId="it">\n' + it_units + '\n  </curriculum>' + cur[b:]
open(os.path.join(ROOT, 'data/curriculum.xml'), 'w', encoding='utf8').write(cur)

# ---------------------------------------------------------------- COURSES (unit counts)
co = co_src
for cid, n in {'te': 5, 'en': 5, 'es': 4, 'fr': 3, 'de': 3, 'ja': 3, 'it': 3}.items():
    co = re.sub(rf'(<course id="{cid}".*?<totalUnits>)\d+(</totalUnits>)', rf'\g<1>{n}\g<2>', co, count=1, flags=re.S)
open(os.path.join(ROOT, 'data/courses.xml'), 'w', encoding='utf8').write(co)

# ---------------------------------------------------------------- COPIES (.whtl + embedded js)
files = ['courses', 'curriculum', 'questions', 'leaderboards', 'quests', 'achievements', 'shop']
emb = {}
for f in files:
    txt = open(os.path.join(ROOT, f'data/{f}.xml'), encoding='utf8').read()
    open(os.path.join(ROOT, f'data/{f}.whtl'), 'w', encoding='utf8').write(txt)
    emb[f + '.xml'] = txt
open(os.path.join(ROOT, 'js/embedded-data.js'), 'w', encoding='utf8').write(
    '/* Auto-generated mirror of data/*.xml (tools/build_content.py) so the app works when opened via file:// */\nwindow.DULIGO_EMBEDDED_XML = ' + json.dumps(emb, ensure_ascii=False, indent=1) + ';\n')
print('done')
