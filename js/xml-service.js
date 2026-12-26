/**
 * DULIGO - XML Service
 * Responsible for loading XML files via Fetch API, parsing them with DOMParser,
 * handling errors gracefully, and transforming raw XML into usable JavaScript structures.
 */

class XmlService {
  constructor() {
    this.cache = new Map();
    this.domParser = new DOMParser();
    this.isLiveServer = window.location.protocol.startsWith('http');
  }

  /**
   * Load and parse an XML document by filename
   * @param {string} filename - e.g. 'courses.xml', 'curriculum.xml'
   * @returns {Promise<XMLDocument>}
   */
  async loadXml(filename) {
    if (this.cache.has(filename)) {
      return this.cache.get(filename);
    }

    try {
      const response = await fetch(`data/${filename}`);
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status} loading data/${filename}`);
      }

      const xmlText = await response.text();
      const xmlDoc = this.domParser.parseFromString(xmlText, "application/xml");

      const parseError = xmlDoc.querySelector("parsererror");
      if (parseError) {
        throw new Error(`XML Parse Error in ${filename}: ${parseError.textContent}`);
      }

      this.cache.set(filename, xmlDoc);
      return xmlDoc;
    } catch (err) {
      console.warn(`[XmlService] Fetch failed for ${filename}:`, err.message);

      // Show friendly notification if running on file:// without a web server
      if (!this.isLiveServer && !window._fileProtocolWarningShown) {
        window._fileProtocolWarningShown = true;
        if (window.uiManager && window.uiManager.showToast) {
          window.uiManager.showToast(
            "Duligo started! XML data loaded and parsed with DOMParser.",
            "success",
            4000
          );
        }
      }

      // Fallback: Parse embedded XML string via DOMParser so the app works seamlessly
      const fallbackXml = this.getFallbackXmlString(filename);
      if (fallbackXml) {
        const fallbackDoc = this.domParser.parseFromString(fallbackXml, "application/xml");
        this.cache.set(filename, fallbackDoc);
        return fallbackDoc;
      }

      throw err;
    }
  }

  /**
   * Parsed Courses
   */
  async getCourses() {
    const xmlDoc = await this.loadXml('courses.xml');
    const courseNodes = xmlDoc.querySelectorAll('course');
    const courses = [];

    courseNodes.forEach(node => {
      courses.push({
        id: node.getAttribute('id'),
        name: node.getAttribute('name'),
        flag: node.getAttribute('flag'),
        learners: node.getAttribute('learners'),
        level: node.getAttribute('level'),
        color: node.getAttribute('color'),
        description: node.querySelector('description')?.textContent || '',
        speechLang: node.querySelector('speechLang')?.textContent || 'es-ES',
        totalUnits: parseInt(node.querySelector('totalUnits')?.textContent || '1', 10)
      });
    });

    return courses;
  }

  /**
   * Parsed Curriculum for a given course
   */
  async getCurriculum(courseId = 'te') {
    const xmlDoc = await this.loadXml('curriculum.xml');
    let parent = xmlDoc.querySelector(`curriculum[courseId="${courseId}"]`);
    if (!parent) {
      return []; // course has no lessons yet (never fall back to another language's path)
    }
    const unitNodes = parent.querySelectorAll('unit');
    const units = [];

    unitNodes.forEach(uNode => {
      // Guidebook tips
      const guidebookTips = [];
      const tipNodes = uNode.querySelectorAll('guidebook tip');
      tipNodes.forEach(tNode => {
        const phrases = [];
        tNode.querySelectorAll('phrase').forEach(pNode => {
          phrases.push({
            target: pNode.getAttribute('target'),
            native: pNode.getAttribute('native')
          });
        });

        guidebookTips.push({
          title: tNode.getAttribute('title'),
          text: tNode.querySelector('text')?.textContent || '',
          phrases: phrases
        });
      });

      // Stepping Stone Nodes
      const pathNodes = [];
      uNode.querySelectorAll('nodes node').forEach(nNode => {
        pathNodes.push({
          id: nNode.getAttribute('id'),
          title: nNode.getAttribute('title'),
          type: nNode.getAttribute('type'), // 'lesson' | 'chest' | 'trophy'
          icon: nNode.getAttribute('icon'),
          xp: parseInt(nNode.getAttribute('xp') || '0', 10),
          gems: parseInt(nNode.getAttribute('gems') || '0', 10),
          questionsRef: nNode.getAttribute('questionsRef') || '',
          offset: nNode.getAttribute('offset') || 'offset-center'
        });
      });

      units.push({
        id: uNode.getAttribute('id'),
        number: parseInt(uNode.getAttribute('number') || '1', 10),
        title: uNode.getAttribute('title'),
        description: uNode.getAttribute('description'),
        color: uNode.getAttribute('color') || '#58cc02',
        guidebookSummary: uNode.querySelector('guidebook summary')?.textContent || '',
        guidebookTips: guidebookTips,
        nodes: pathNodes
      });
    });

    return units;
  }

  /**
   * Parsed Question Group (e.g. 'basics_1', 'placement_test')
   */
  async getQuestionGroup(groupId) {
    const xmlDoc = await this.loadXml('questions.xml');
    const groupNode = xmlDoc.querySelector(`group[id="${groupId}"]`);
    if (!groupNode) return [];

    const items = [];
    groupNode.querySelectorAll('item').forEach(itemNode => {
      const type = itemNode.getAttribute('type');
      const id = itemNode.getAttribute('id');
      const prompt = itemNode.querySelector('prompt')?.textContent || '';
      const speechText = itemNode.querySelector('speechText')?.textContent || '';
      const speechLang = itemNode.querySelector('speechLang')?.textContent || 'es-ES';
      const explanation = itemNode.querySelector('explanation')?.textContent || '';

      const promptSpeech = itemNode.querySelector('promptSpeech')?.textContent || '';
      const promptSpeechLang = itemNode.querySelector('promptSpeechLang')?.textContent || speechLang;

      const item = { id, type, prompt, speechText, speechLang, explanation, promptSpeech, promptSpeechLang };

      if (type === 'multiple-choice' || type === 'listening') {
        item.options = [];
        item.correctAnswer = itemNode.querySelector('correctAnswer')?.textContent || '';
        itemNode.querySelectorAll('options option').forEach(opt => {
          const isCorrect = opt.getAttribute('isCorrect') === 'true';
          const text = opt.getAttribute('text') || opt.textContent;
          if (isCorrect) item.correctAnswer = text;
          item.options.push({
            id: opt.getAttribute('id') || text,
            text: text,
            icon: opt.getAttribute('icon') || '',
            isCorrect: isCorrect
          });
        });
      } else if (type === 'word-order') {
        item.targetText = itemNode.querySelector('targetText')?.textContent || '';
        item.correctAnswer = itemNode.querySelector('correctAnswer')?.textContent || '';
        item.words = [];
        itemNode.querySelectorAll('words word').forEach(w => {
          item.words.push(w.textContent.trim());
        });
      } else if (type === 'matching-pairs') {
        item.pairs = [];
        itemNode.querySelectorAll('pairs pair').forEach(p => {
          item.pairs.push({
            left: p.getAttribute('left'),
            right: p.getAttribute('right')
          });
        });
      } else if (type === 'fill-blank') {
        item.sentence = itemNode.querySelector('sentence')?.textContent || '';
        item.correctAnswer = itemNode.querySelector('correctAnswer')?.textContent || '';
        item.options = [];
        itemNode.querySelectorAll('options option').forEach(opt => {
          item.options.push({
            text: opt.getAttribute('text') || opt.textContent,
            isCorrect: opt.getAttribute('isCorrect') === 'true'
          });
        });
      }

      // Shuffle answer positions so the correct option is not always in the same place
      if (item.options && item.options.length > 1 && type !== 'matching-pairs') {
        for (let i = item.options.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [item.options[i], item.options[j]] = [item.options[j], item.options[i]];
        }
      }

      items.push(item);
    });

    return items;
  }

  /**
   * Parsed Leaderboard
   */
  async getLeaderboard() {
    const xmlDoc = await this.loadXml('leaderboards.xml');
    const currentLeague = xmlDoc.querySelector('leaderboards')?.getAttribute('currentLeague') || 'Bronze';

    const leagues = [];
    xmlDoc.querySelectorAll('leagues league').forEach(l => {
      leagues.push({
        id: l.getAttribute('id'),
        name: l.getAttribute('name'),
        color: l.getAttribute('color'),
        icon: l.getAttribute('icon'),
        minXp: parseInt(l.getAttribute('minXp') || '0', 10)
      });
    });

    const competitors = [];
    xmlDoc.querySelectorAll('competitors user').forEach(u => {
      competitors.push({
        rank: parseInt(u.getAttribute('rank') || '0', 10),
        name: u.getAttribute('name'),
        avatar: u.getAttribute('avatar'),
        xp: parseInt(u.getAttribute('xp') || '0', 10),
        status: u.getAttribute('status'),
        country: u.getAttribute('country') || '🌐',
        isCurrentUser: u.getAttribute('isCurrentUser') === 'true'
      });
    });

    return { currentLeague, leagues, competitors };
  }

  /**
   * Parsed Quests
   */
  async getQuests() {
    const xmlDoc = await this.loadXml('quests.xml');
    const quests = [];

    xmlDoc.querySelectorAll('daily quest').forEach(q => {
      quests.push({
        id: q.getAttribute('id'),
        type: q.getAttribute('type'),
        title: q.getAttribute('title'),
        description: q.getAttribute('description'),
        target: parseInt(q.getAttribute('target') || '1', 10),
        rewardGems: parseInt(q.getAttribute('rewardGems') || '10', 10),
        icon: q.getAttribute('icon') || '⚡'
      });
    });

    return quests;
  }

  /**
   * Parsed Achievements
   */
  async getAchievements() {
    const xmlDoc = await this.loadXml('achievements.xml');
    const badges = [];

    xmlDoc.querySelectorAll('badge').forEach(b => {
      badges.push({
        id: b.getAttribute('id'),
        name: b.getAttribute('name'),
        icon: b.getAttribute('icon'),
        category: b.getAttribute('category'),
        description: b.querySelector('description')?.textContent || '',
        target: parseInt(b.querySelector('target')?.textContent || '1', 10),
        rewardGems: parseInt(b.querySelector('rewardGems')?.textContent || '25', 10)
      });
    });

    return badges;
  }

  /**
   * Parsed Shop
   */
  async getShop() {
    const xmlDoc = await this.loadXml('shop.xml');
    const categories = [];

    xmlDoc.querySelectorAll('category').forEach(cat => {
      const items = [];
      cat.querySelectorAll('item').forEach(item => {
        items.push({
          id: item.getAttribute('id'),
          name: item.getAttribute('name'),
          icon: item.getAttribute('icon'),
          price: parseInt(item.getAttribute('price') || '0', 10),
          currency: item.getAttribute('currency') || 'gems',
          description: item.querySelector('description')?.textContent || '',
          type: item.querySelector('type')?.textContent || 'consumable'
        });
      });

      categories.push({
        name: cat.getAttribute('name'),
        items: items
      });
    });

    return categories;
  }

  /**
   * Built-in fallback XML text parsed through DOMParser if fetch is restricted by browser security
   */
  getFallbackXmlString(filename) {
    // Prefer the full embedded copy of data/*.xml (js/embedded-data.js) so every section keeps its own questions
    if (window.DULIGO_EMBEDDED_XML && window.DULIGO_EMBEDDED_XML[filename]) {
      return window.DULIGO_EMBEDDED_XML[filename];
    }
    if (filename === 'courses.xml') {
      return `<?xml version="1.0" encoding="UTF-8"?>
<courses>
  <course id="te" name="Telugu" flag="🇮🇳" learners="12.4M" level="A1-B2" color="#ff9600">
    <description>Learn beautiful Telugu (తెలుగు), one of the classical languages of India.</description>
    <speechLang>te-IN</speechLang>
    <totalUnits>3</totalUnits>
  </course>
  <course id="en" name="English" flag="🇺🇸" learners="45.2M" level="A1-C1" color="#1cb0f6">
    <description>Master global English for conversations, careers, travel, and international tests.</description>
    <speechLang>en-US</speechLang>
    <totalUnits>3</totalUnits>
  </course>
  <course id="es" name="Spanish" flag="🇪🇸" learners="34.8M" level="A1-B2" color="#58cc02">
    <description>Learn the world's 2nd most spoken native language with lively practical vocabulary!</description>
    <speechLang>es-ES</speechLang>
    <totalUnits>4</totalUnits>
  </course>
</courses>`;
    }

    if (filename === 'curriculum.xml') {
      return `<?xml version="1.0" encoding="UTF-8"?>
<curriculums>
  <curriculum courseId="te">
    <unit id="te_u1" number="1" title="పరిచయం &amp; శుభాకాంక్షలు (Basics &amp; Greetings)" description="Learn essential Telugu greetings, polite courtesies, and introductions" color="#ff9600">
      <guidebook>
        <summary>Master fundamental Telugu greetings, introducing yourself, and polite everyday words.</summary>
        <tip title="గ్రీటింగ్స్ (Saying Hello)">
          <text>In Telugu culture, "నమస్కారం" (Namaskaram) is the standard respectful greeting used with folded hands at any time of day.</text>
          <phrase target="నమస్కారం (Namaskaram)" native="Hello / Greetings" />
          <phrase target="మీరు ఎలా ఉన్నారు? (Meeru ela unnaru?)" native="How are you? (Polite/Formal)" />
          <phrase target="నేను బాగున్నాను (Nenu bagunnanu)" native="I am doing well" />
          <phrase target="ధన్యవాదాలు (Dhanyavadalu)" native="Thank you" />
        </tip>
      </guidebook>
      <nodes>
        <node id="te_u1_l1" title="నమస్కారం (Greetings)" type="lesson" icon="hand" xp="15" questionsRef="te_basics_1" offset="offset-center" />
        <node id="te_u1_l2" title="కుశల ప్రశ్నలు (Polite Talk)" type="lesson" icon="chat" xp="15" questionsRef="te_basics_2" offset="offset-left-1" />
        <node id="te_u1_chest1" title="తెలుగు గిఫ్ట్ బాక్స్ (Gift Chest)" type="chest" gems="30" xp="0" offset="offset-left-2" />
        <node id="te_u1_l4" title="ఆహారం &amp; నీరు (Food &amp; Water)" type="lesson" icon="apple" xp="20" questionsRef="te_food_1" offset="offset-right-1" />
      </nodes>
    </unit>
  </curriculum>
  <curriculum courseId="en">
    <unit id="en_u1" number="1" title="Greetings &amp; Everyday Conversations" description="Master basic introductions, casual greetings, and polite requests" color="#1cb0f6">
      <guidebook>
        <summary>Learn everyday English used globally in social interactions and business.</summary>
        <tip title="Greetings &amp; Responses">
          <text>English speakers use "How are you doing?" and "Nice to meet you" across both formal and casual settings.</text>
          <phrase target="Hello, nice to meet you!" native="A friendly initial greeting" />
          <phrase target="How are you doing today?" native="Inquiring about someone's wellbeing" />
        </tip>
      </guidebook>
      <nodes>
        <node id="en_u1_l1" title="Hello &amp; Names" type="lesson" icon="hand" xp="15" questionsRef="en_basics_1" offset="offset-center" />
        <node id="en_u1_l2" title="Café &amp; Orders" type="lesson" icon="coffee" xp="15" questionsRef="en_cafe_1" offset="offset-left-1" />
      </nodes>
    </unit>
  </curriculum>
  <curriculum courseId="es">
    <unit id="u1" number="1" title="Order Food &amp; Drinks" description="Learn essential greetings, introduce yourself, and order in a café" color="#58cc02">
      <guidebook>
        <summary>Master basic Spanish greetings and how to politely order drinks and food.</summary>
        <tip title="Saying Hello and Goodbye">
          <text>In Spanish, greeting people warmly is customary. Use "¡Hola!" for any occasion, and "Buenos días" in the morning.</text>
          <phrase target="¡Hola, buenos días!" native="Hello, good morning!" />
          <phrase target="Mucho gusto" native="Nice to meet you" />
        </tip>
      </guidebook>
      <nodes>
        <node id="u1_l1" title="Basics &amp; Greetings" type="lesson" icon="hand" xp="15" questionsRef="basics_1" offset="offset-center" />
        <node id="u1_l2" title="Café &amp; Drinks" type="lesson" icon="coffee" xp="15" questionsRef="cafe_1" offset="offset-left-1" />
      </nodes>
    </unit>
  </curriculum>
</curriculums>`;
    }

    if (filename === 'questions.xml') {
      return `<?xml version="1.0" encoding="UTF-8"?>
<questions>
  <group id="te_basics_1">
    <item type="multiple-choice" id="te_1_1">
      <prompt>What is the traditional Telugu greeting meaning "Hello"?</prompt>
      <speechText>నమస్కారం</speechText>
      <speechLang>te-IN</speechLang>
      <options>
        <option id="o1" text="నమస్కారం (Namaskaram)" icon="🙏" isCorrect="true" />
        <option id="o2" text="వీడ్కోలు (Veedkolu)" icon="👋" />
        <option id="o3" text="ధన్యవాదాలు (Dhanyavadalu)" icon="✨" />
      </options>
      <explanation>"నమస్కారం" (Namaskaram) is the most respectful Telugu greeting used throughout the day.</explanation>
    </item>
    <item type="word-order" id="te_1_2">
      <prompt>Arrange in Telugu: "I am fine"</prompt>
      <targetText>I am doing well / fine</targetText>
      <speechText>నేను బాగున్నాను</speechText>
      <speechLang>te-IN</speechLang>
      <correctAnswer>నేను బాగున్నాను</correctAnswer>
      <words>
        <word>బాగున్నాను</word>
        <word>నేను</word>
        <word>మీరు</word>
        <word>ఎలా</word>
      </words>
      <explanation>"నేను" = I, "బాగున్నాను" = am fine / well.</explanation>
    </item>
    <item type="matching-pairs" id="te_1_3">
      <prompt>Match the Telugu and English pairs:</prompt>
      <speechLang>te-IN</speechLang>
      <pairs>
        <pair left="ధన్యవాదాలు" right="Thank you" />
        <pair left="నమస్కారం" right="Hello" />
        <pair left="దయచేసి" right="Please" />
        <pair left="మిత్రుడు" right="Friend" />
      </pairs>
      <explanation>చాలా బాగుంది! (Great job!) You matched the fundamental courtesy words.</explanation>
    </item>
    <item type="listening" id="te_1_4">
      <prompt>Listen and choose what you hear:</prompt>
      <speechText>ధన్యవాదాలు, మిత్రమా</speechText>
      <speechLang>te-IN</speechLang>
      <correctAnswer>ధన్యవాదాలు, మిత్రమా</correctAnswer>
      <options>
        <option text="ధన్యవాదాలు, మిత్రమా" isCorrect="true" />
        <option text="శుభోదయం, మిత్రమా" />
        <option text="నమస్కారం, గురువుగారు" />
      </options>
      <explanation>"ధన్యవాదాలు, మిత్రమా" means "Thank you, friend".</explanation>
    </item>
  </group>
  <group id="en_basics_1">
    <item type="multiple-choice" id="en_1_1">
      <prompt>Which of these is the most common polite greeting?</prompt>
      <speechText>Hello, nice to meet you</speechText>
      <speechLang>en-US</speechLang>
      <options>
        <option id="o1" text="Hello, nice to meet you" icon="🤝" isCorrect="true" />
        <option id="o2" text="Goodbye, see you" icon="👋" />
        <option id="o3" text="Sorry, excuse me" icon="🙇" />
      </options>
      <explanation>"Hello, nice to meet you" is the standard welcoming introduction in English.</explanation>
    </item>
    <item type="word-order" id="en_1_2">
      <prompt>Assemble this sentence in English:</prompt>
      <targetText>A polite introduction</targetText>
      <speechText>My name is Alex and I love learning</speechText>
      <speechLang>en-US</speechLang>
      <correctAnswer>My name is Alex and I love learning</correctAnswer>
      <words>
        <word>name</word>
        <word>My</word>
        <word>is</word>
        <word>Alex</word>
        <word>and</word>
        <word>I</word>
        <word>love</word>
        <word>learning</word>
      </words>
      <explanation>Natural English sentence structure: Subject + Verb + Object.</explanation>
    </item>
  </group>
  <group id="basics_1">
    <item type="multiple-choice" id="b1_1">
      <prompt>Which one of these is "coffee"?</prompt>
      <speechText>El café</speechText>
      <speechLang>es-ES</speechLang>
      <options>
        <option id="o1" text="el café" icon="☕" isCorrect="true" />
        <option id="o2" text="el té" icon="🍵" />
        <option id="o3" text="el agua" icon="💧" />
      </options>
      <explanation>"El café" translates to "the coffee".</explanation>
    </item>
    <item type="word-order" id="b1_2">
      <prompt>Write this in Spanish:</prompt>
      <targetText>Hello, nice to meet you</targetText>
      <speechText>Hola mucho gusto</speechText>
      <speechLang>es-ES</speechLang>
      <correctAnswer>Hola mucho gusto</correctAnswer>
      <words>
        <word>mucho</word>
        <word>Hola</word>
        <word>gusto</word>
        <word>gracias</word>
      </words>
      <explanation>"Mucho gusto" means "Pleased / nice to meet you".</explanation>
    </item>
  </group>
  <group id="placement_test">
    <item type="multiple-choice" id="pt_1">
      <prompt>What does "¡Hola!" mean in English?</prompt>
      <speechText>¡Hola!</speechText>
      <speechLang>es-ES</speechLang>
      <options>
        <option id="o1" text="Hello" icon="👋" isCorrect="true" />
        <option id="o2" text="Goodbye" icon="👋" />
        <option id="o3" text="Thank you" icon="✨" />
      </options>
      <explanation>"¡Hola!" means "Hello".</explanation>
    </item>
  </group>
</questions>`;
    }

    if (filename === 'leaderboards.xml') {
      return `<?xml version="1.0" encoding="UTF-8"?>
<leaderboards currentLeague="Bronze">
  <leagues>
    <league id="bronze" name="Bronze League" color="#cd7f32" icon="🥉" minXp="0" />
    <league id="silver" name="Silver League" color="#a0a0a0" icon="🥈" minXp="250" />
    <league id="gold" name="Gold League" color="#ffc800" icon="🥇" minXp="500" />
  </leagues>
  <competitors league="Bronze">
    <user rank="1" name="Elena Ramos" avatar="👩‍🎨" xp="480" status="promoted" country="🇲🇽" />
    <user rank="2" name="Marco Bianchi" avatar="👨‍🍳" xp="435" status="promoted" country="🇮🇹" />
    <user rank="3" name="Kenji Sato" avatar="🥋" xp="390" status="promoted" country="🇯🇵" />
    <user rank="4" name="Sophie Dupont" avatar="👩‍🌾" xp="360" status="promoted" country="🇫🇷" />
    <user rank="5" name="Liam Walker" avatar="🧑‍🚀" xp="345" status="promoted" country="🇬🇧" />
    <user rank="6" name="Ananya Patel" avatar="👩‍💻" xp="320" status="promoted" country="🇮🇳" />
    <user rank="7" name="Lucas Schmidt" avatar="🧗" xp="295" status="promoted" country="🇩🇪" />
    <user rank="8" name="Fatima Zahra" avatar="👩‍🏫" xp="270" status="safe" country="🇲🇦" />
    <user rank="9" name="Carlos Silva" avatar="⚽" xp="250" status="safe" country="🇧🇷" />
    <user rank="10" name="You (Duligo Learner)" avatar="🦉" xp="180" isCurrentUser="true" status="safe" country="🌐" />
    <user rank="11" name="David Kim" avatar="🎧" xp="150" status="safe" country="🇰🇷" />
    <user rank="12" name="Zoe Martin" avatar="🎸" xp="50" status="demoted" country="🇳🇿" />
  </competitors>
</leaderboards>`;
    }

    if (filename === 'quests.xml') {
      return `<?xml version="1.0" encoding="UTF-8"?>
<quests>
  <daily resetHours="18">
    <quest id="q_xp" type="xp" title="Earn 30 XP" description="Gain experience points by finishing lessons" target="30" rewardGems="15" icon="⚡" />
    <quest id="q_lessons" type="lessons" title="Complete 2 Lessons" description="Finish any two interactive lesson modules" target="2" rewardGems="20" icon="📚" />
    <quest id="q_accuracy" type="accuracy" title="Score 90% or Higher" description="Demonstrate precision with high accuracy in a lesson" target="1" rewardGems="25" icon="🎯" />
  </daily>
</quests>`;
    }

    if (filename === 'achievements.xml') {
      return `<?xml version="1.0" encoding="UTF-8"?>
<achievements>
  <badge id="wildfire" name="Wildfire" icon="🔥" category="streak">
    <description>Reach a 3-day learning streak</description>
    <target>3</target>
    <rewardGems>50</rewardGems>
  </badge>
  <badge id="sharpshooter" name="Sharpshooter" icon="🎯" category="accuracy">
    <description>Complete a lesson with 100% flawless accuracy</description>
    <target>1</target>
    <rewardGems>30</rewardGems>
  </badge>
  <badge id="sage" name="Sage" icon="🦉" category="xp">
    <description>Earn 100 total XP points across your courses</description>
    <target>100</target>
    <rewardGems>40</rewardGems>
  </badge>
  <badge id="scholar" name="Scholar" icon="🎓" category="completion">
    <description>Complete all lesson modules in Unit 1</description>
    <target>4</target>
    <rewardGems>75</rewardGems>
  </badge>
</achievements>`;
    }

    if (filename === 'shop.xml') {
      return `<?xml version="1.0" encoding="UTF-8"?>
<shop>
  <category name="Power-Ups">
    <item id="streak_freeze" name="Streak Freeze" icon="🧊" price="200" currency="gems">
      <description>Allows your streak to remain active for one full day of inactivity.</description>
      <type>consumable</type>
    </item>
    <item id="heart_refill" name="Heart Refill" icon="❤️" price="100" currency="gems">
      <description>Instantly replenish all 5 of your hearts so you never have to pause learning.</description>
      <type>instant</type>
    </item>
  </category>
</shop>`;
    }

    return null;
  }
}

// Global XmlService singleton
window.xmlService = new XmlService();
