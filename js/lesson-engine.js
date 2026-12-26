/**
 * DULIGO - Interactive Lesson Engine
 * Drives the lesson quiz flow, evaluates answers, manages word bubbles & matching pairs,
 * controls feedback drawers, handles hearts/lives, and triggers celebrations.
 */

class LessonEngine {
  constructor() {
    this.overlay = document.getElementById('lesson-screen-overlay');
    this.progressBar = document.getElementById('lesson-progress-bar');
    this.heartsIcon = document.getElementById('lesson-hearts-icon');
    this.heartsNum = document.getElementById('lesson-hearts-num');
    this.contentArea = document.getElementById('lesson-content-area');
    this.bottomBar = document.getElementById('lesson-bottom-bar');
    this.checkBtn = document.getElementById('lesson-check-btn');
    this.skipBtn = document.getElementById('lesson-skip-btn');
    this.exitBtn = document.getElementById('lesson-exit-btn');
    this.feedbackDetails = document.getElementById('feedback-details');
    this.feedbackTitle = document.getElementById('feedback-title');
    this.feedbackExplanation = document.getElementById('feedback-explanation');

    this.exitModal = document.getElementById('exit-confirm-modal');
    this.exitKeepBtn = document.getElementById('exit-modal-keep-learning-btn');
    this.exitQuitBtn = document.getElementById('exit-modal-quit-btn');

    this.activeQuestions = [];
    this.currentIndex = 0;
    this.lessonId = null;
    this.lessonTitle = '';
    this.xpReward = 15;
    this.totalQuestions = 0;
    this.errorsCount = 0;
    this.isAnswerChecked = false;
    this.isLessonComplete = false;

    // Active question user interaction state
    this.selectedAnswer = null;
    this.wordBankSelected = []; // array of words in assembly
    this.wordBankOriginal = []; // original bank words
    this.matchingSelectedTile = null; // { element, text, type, index }
    this.matchedPairsCount = 0;

    this.bindEvents();
  }

  bindEvents() {
    this.checkBtn.addEventListener('click', () => this.handleCheckOrContinue());
    this.skipBtn.addEventListener('click', () => this.handleSkip());
    this.exitBtn.addEventListener('click', () => this.showExitModal());

    this.exitKeepBtn.addEventListener('click', () => {
      this.exitModal.classList.remove('active');
    });

    this.exitQuitBtn.addEventListener('click', () => {
      this.exitModal.classList.remove('active');
      this.closeLesson();
    });

    // Keyboard shortcuts (Enter to check/continue, 1-4 for options)
    window.addEventListener('keydown', (e) => {
      if (!this.overlay.classList.contains('active') || this.isLessonComplete) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        this.exitModal.classList.contains('active') ? this.exitModal.classList.remove('active') : this.showExitModal();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (this.exitModal.classList.contains('active')) return;
        this.handleCheckOrContinue();
      } else if (['1', '2', '3', '4'].includes(e.key) && !this.isAnswerChecked) {
        const optionCards = this.contentArea.querySelectorAll('.option-card');
        const idx = parseInt(e.key, 10) - 1;
        if (optionCards[idx]) {
          optionCards[idx].click();
        }
      }
    });
  }

  showExitModal() {
    if (this.isLessonComplete) {
      this.closeLesson();
      return;
    }
    this.exitModal.classList.add('active');
  }

  closeLesson() {
    this.overlay.classList.remove('active');
    this.resetBottomDrawer();
    if (window.uiManager) {
      window.uiManager.renderActiveView();
      window.uiManager.updateTopStats();
    }
  }

  /**
   * Start a new lesson session
   */
  async startLesson(questionsGroupId, title = 'Lesson', xpReward = 15, lessonId = null) {
    this.lessonId = lessonId || questionsGroupId;
    this.lessonTitle = title;
    this.xpReward = xpReward;
    this.currentIndex = 0;
    this.errorsCount = 0;
    this.isLessonComplete = false;

    // Load questions from XML
    try {
      let questions = await window.xmlService.getQuestionGroup(questionsGroupId);
      if (!questions || questions.length === 0) {
        // Fallback default questions matching course language!
        const activeCourse = (window.storageService && window.storageService.data) ? window.storageService.data.activeCourse : 'te';
        if ((questionsGroupId && questionsGroupId.startsWith('te_')) || activeCourse === 'te') {
          questions = await window.xmlService.getQuestionGroup('te_basics_1');
        } else if ((questionsGroupId && questionsGroupId.startsWith('en_')) || activeCourse === 'en') {
          questions = await window.xmlService.getQuestionGroup('en_basics_1');
        } else {
          questions = await window.xmlService.getQuestionGroup('basics_1');
        }
      }
      this.activeQuestions = questions || [];
    } catch (e) {
      console.error("Failed to load question group:", e);
      return;
    }

    this.totalQuestions = this.activeQuestions.length;
    this.updateHeartsDisplay();
    this.updateProgressBar();
    this.resetBottomDrawer();

    this.overlay.classList.add('active');
    this.renderCurrentQuestion();
  }

  updateHeartsDisplay() {
    const hearts = window.storageService.data.hearts;
    this.heartsNum.textContent = hearts;
  }

  updateProgressBar() {
    const percent = this.totalQuestions > 0 ? (this.currentIndex / this.totalQuestions) * 100 : 0;
    this.progressBar.style.width = `${percent}%`;
  }

  resetBottomDrawer() {
    this.isAnswerChecked = false;
    this.selectedAnswer = null;
    this.bottomBar.className = 'lesson-bottom-bar';
    this.feedbackDetails.style.display = 'none';
    this.checkBtn.textContent = 'Check';
    this.checkBtn.className = 'btn-3d btn-disabled';
    this.skipBtn.style.display = 'inline-flex';
  }

  setCanCheck(canCheck) {
    if (this.isAnswerChecked) return;
    if (canCheck) {
      this.checkBtn.className = 'btn-3d btn-green';
    } else {
      this.checkBtn.className = 'btn-3d btn-disabled';
    }
  }

  /**
   * Render the current question in the sequence
   */
  renderCurrentQuestion() {
    this.resetBottomDrawer();
    this.updateProgressBar();

    if (this.currentIndex >= this.totalQuestions) {
      this.renderCompletionScreen();
      return;
    }

    const q = this.activeQuestions[this.currentIndex];
    this.contentArea.innerHTML = '';

    // Auto-speak foreign text if question contains speechText
    // Read the QUESTION aloud (never the answer). Listening questions play their audio themselves.
    if (q.prompt && q.type !== 'listening') {
      if (q.promptSpeech) {
        window.soundService.speak(q.promptSpeech, q.promptSpeechLang || 'en-US');
      } else {
        window.soundService.speak(this.plainText(q.prompt), 'en-US');
      }
    }

    switch (q.type) {
      case 'multiple-choice':
        this.renderMultipleChoice(q);
        break;
      case 'word-order':
        this.renderWordOrder(q);
        break;
      case 'matching-pairs':
        this.renderMatchingPairs(q);
        break;
      case 'fill-blank':
        this.renderFillBlank(q);
        break;
      case 'listening':
        this.renderListening(q);
        break;
      default:
        this.renderMultipleChoice(q);
    }
  }

  plainText(html) {
    const d = document.createElement('div');
    d.innerHTML = html || '';
    return d.textContent || '';
  }

  renderMultipleChoice(q) {
    const wrap = document.createElement('div');

    wrap.innerHTML = `
      <div class="question-header">
        <h2 class="question-prompt-title">${q.prompt}</h2>
      </div>
      ${q.prompt ? `
        <div class="audio-prompt-row">
          <button class="speaker-btn" id="q-speaker-btn" title="Listen">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
            </svg>
          </button>
        </div>
      ` : ''}
      <div class="cards-options-grid" id="q-options-grid"></div>
    `;

    const grid = wrap.querySelector('#q-options-grid');
    q.options.forEach((opt, idx) => {
      const card = document.createElement('div');
      card.className = 'option-card';
      card.innerHTML = `
        ${opt.icon ? `<div class="option-card-icon">${opt.icon}</div>` : ''}
        <div class="option-card-label">${opt.text}</div>
        <div class="option-key-badge">${idx + 1}</div>
      `;

      card.addEventListener('click', () => {
        if (this.isAnswerChecked) return;
        window.soundService.play('pop');
        grid.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.selectedAnswer = opt.text;
        this.setCanCheck(true);
      });

      grid.appendChild(card);
    });

    const speakerBtn = wrap.querySelector('#q-speaker-btn');
    if (speakerBtn) {
      speakerBtn.addEventListener('click', () => {
        if (q.promptSpeech) {
          window.soundService.speak(q.promptSpeech, q.promptSpeechLang || 'en-US');
        } else {
          window.soundService.speak(this.plainText(q.prompt), 'en-US');
        }
      });
    }

    this.contentArea.appendChild(wrap);
  }

  /**
   * Render Word Order / Sentence Builder Question
   */
  renderWordOrder(q) {
    this.wordBankSelected = [];
    this.wordBankOriginal = [...q.words];

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="question-header">
        <h2 class="question-prompt-title">${q.prompt}</h2>
        <div class="question-prompt-subtitle">${q.targetText}</div>
      </div>
      <div class="sentence-assembly-area" id="word-assembly-area"></div>
      <div class="word-bank-area" id="word-bank-area"></div>
    `;

    const assemblyArea = wrap.querySelector('#word-assembly-area');
    const bankArea = wrap.querySelector('#word-bank-area');

    this.wordBankOriginal.forEach((word, idx) => {
      const bubble = document.createElement('div');
      bubble.className = 'word-bubble';
      bubble.textContent = word;
      bubble.dataset.index = idx;

      bubble.addEventListener('click', () => {
        if (this.isAnswerChecked) return;
        window.soundService.play('pop');
        bubble.classList.add('in-bank-used');

        // Add to assembly
        const assembled = document.createElement('div');
        assembled.className = 'word-bubble';
        assembled.textContent = word;
        assembled.dataset.index = idx;

        assembled.addEventListener('click', () => {
          if (this.isAnswerChecked) return;
          window.soundService.play('pop');
          assembled.remove();
          bubble.classList.remove('in-bank-used');
          this.wordBankSelected = this.wordBankSelected.filter(w => w.bubble !== assembled);
          this.updateWordOrderAnswer();
        });

        assemblyArea.appendChild(assembled);
        this.wordBankSelected.push({ word, bubble: assembled });
        this.updateWordOrderAnswer();
      });

      bankArea.appendChild(bubble);
    });

    this.contentArea.appendChild(wrap);
  }

  updateWordOrderAnswer() {
    const assembledText = this.wordBankSelected.map(w => w.word).join(' ');
    this.selectedAnswer = assembledText;
    this.setCanCheck(this.wordBankSelected.length > 0);
  }

  /**
   * Render Matching Pairs Question
   */
  renderMatchingPairs(q) {
    this.matchingSelectedTile = null;
    this.matchedPairsCount = 0;
    const totalPairs = q.pairs.length;

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="question-header">
        <h2 class="question-prompt-title">${q.prompt}</h2>
      </div>
      <div class="matching-pairs-grid" id="matching-grid"></div>
    `;

    const grid = wrap.querySelector('#matching-grid');

    // Shuffle left and right items
    const leftItems = q.pairs.map(p => ({ text: p.left, side: 'left', match: p.right }));
    const rightItems = q.pairs.map(p => ({ text: p.right, side: 'right', match: p.left }));
    const allTiles = [...leftItems, ...rightItems].sort(() => Math.random() - 0.5);

    allTiles.forEach((tile) => {
      const tileEl = document.createElement('div');
      tileEl.className = 'pair-tile';
      tileEl.textContent = tile.text;

      tileEl.addEventListener('click', () => {
        if (this.isAnswerChecked || tileEl.classList.contains('matched')) return;

        window.soundService.play('pop');

        if (!this.matchingSelectedTile) {
          // First tile selection
          grid.querySelectorAll('.pair-tile').forEach(t => t.classList.remove('selected'));
          tileEl.classList.add('selected');
          this.matchingSelectedTile = { element: tileEl, data: tile };
        } else {
          // Second tile selection
          const prev = this.matchingSelectedTile;
          if (prev.element === tileEl) {
            // Deselect same tile
            tileEl.classList.remove('selected');
            this.matchingSelectedTile = null;
            return;
          }

          // Check if match
          if (prev.data.side !== tile.side && prev.data.match === tile.text) {
            // Match found!
            window.soundService.play('correct');
            prev.element.classList.remove('selected');
            prev.element.classList.add('matched');
            tileEl.classList.add('matched');
            this.matchedPairsCount++;
            this.matchingSelectedTile = null;

            if (this.matchedPairsCount === totalPairs) {
              this.selectedAnswer = 'all_matched';
              this.handleCheckOrContinue(); // Auto complete
            }
          } else {
            // Wrong match
            window.soundService.play('wrong');
            prev.element.classList.add('wrong');
            tileEl.classList.add('wrong');
            setTimeout(() => {
              prev.element.classList.remove('selected', 'wrong');
              tileEl.classList.remove('wrong');
            }, 600);
            this.matchingSelectedTile = null;
          }
        }
      });

      grid.appendChild(tileEl);
    });

    this.contentArea.appendChild(wrap);
    this.skipBtn.style.display = 'inline-flex'; // Skip stays available (counts as a miss)
  }

  /**
   * Render Fill-in-the-Blank Question
   */
  renderFillBlank(q) {
    const wrap = document.createElement('div');
    const parts = q.sentence.split('___');

    wrap.innerHTML = `
      <div class="question-header">
        <h2 class="question-prompt-title">${q.prompt}</h2>
      </div>
      <div style="font-size: 24px; font-weight: 800; margin: 28px 0; display: flex; align-items: center; flex-wrap: wrap; gap: 8px;">
        <span>${parts[0]}</span>
        <span id="blank-slot" style="min-width: 90px; border-bottom: 3px solid var(--blue); padding: 0 10px; color: var(--blue); text-align: center;">...</span>
        <span>${parts[1] || ''}</span>
      </div>
      <div class="word-bank-area" id="fill-options-area"></div>
    `;

    const slot = wrap.querySelector('#blank-slot');
    const optionsArea = wrap.querySelector('#fill-options-area');

    q.options.forEach(opt => {
      const bubble = document.createElement('div');
      bubble.className = 'word-bubble';
      bubble.textContent = opt.text;

      bubble.addEventListener('click', () => {
        if (this.isAnswerChecked) return;
        window.soundService.play('pop');
        optionsArea.querySelectorAll('.word-bubble').forEach(b => b.classList.remove('selected'));
        bubble.classList.add('selected');
        slot.textContent = opt.text;
        this.selectedAnswer = opt.text;
        this.setCanCheck(true);
      });

      optionsArea.appendChild(bubble);
    });

    this.contentArea.appendChild(wrap);
  }

  /**
   * Render Listening Quiz Question
   */
  renderListening(q) {
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="question-header">
        <h2 class="question-prompt-title">${q.prompt}</h2>
      </div>
      <div class="audio-prompt-row" style="justify-content: center; margin: 36px 0;">
        <button class="speaker-btn btn-lg" id="listen-speaker-normal" title="Normal Speed">
          <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor">
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
          </svg>
        </button>
        <button class="speaker-btn speaker-btn-turtle" id="listen-speaker-turtle" title="Slow Speed (Turtle Mode)">
          🐢
        </button>
      </div>
      <div class="cards-options-grid" id="listen-options-grid"></div>
    `;

    wrap.querySelector('#listen-speaker-normal').addEventListener('click', () => {
      window.soundService.speak(q.speechText, q.speechLang, 0.9);
    });

    wrap.querySelector('#listen-speaker-turtle').addEventListener('click', () => {
      window.soundService.speak(q.speechText, q.speechLang, 0.55);
    });

    // Auto-play initial sound
    setTimeout(() => {
      window.soundService.speak(q.speechText, q.speechLang, 0.9);
    }, 300);

    const grid = wrap.querySelector('#listen-options-grid');
    q.options.forEach((opt, idx) => {
      const card = document.createElement('div');
      card.className = 'option-card';
      card.innerHTML = `
        <div class="option-card-label">${opt.text}</div>
        <div class="option-key-badge">${idx + 1}</div>
      `;

      card.addEventListener('click', () => {
        if (this.isAnswerChecked) return;
        window.soundService.play('pop');
        grid.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.selectedAnswer = opt.text;
        this.setCanCheck(true);
      });

      grid.appendChild(card);
    });

    this.contentArea.appendChild(wrap);
  }

  /**
   * Handle user clicking Check or Continue button
   */
  handleCheckOrContinue() {
    // On the completion screen this button reads "Finish"
    if (this.isLessonComplete) {
      this.closeLesson();
      return;
    }
    if (!this.isAnswerChecked) {
      if (!this.selectedAnswer) return;
      this.evaluateAnswer();
    } else {
      this.currentIndex++;
      this.renderCurrentQuestion();
    }
  }

  handleSkip() {
    if (this.isAnswerChecked) return;
    this.selectedAnswer = '';
    this.evaluateAnswer();
  }

  /**
   * Check correctness of active question
   */
  evaluateAnswer() {
    this.isAnswerChecked = true;
    const q = this.activeQuestions[this.currentIndex];

    let isCorrect = false;

    if (q.type === 'matching-pairs') {
      isCorrect = this.selectedAnswer === 'all_matched'; // skipping counts as a miss
    } else if (q.correctAnswer) {
      isCorrect = this.selectedAnswer.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
    }

    if (isCorrect) {
      // Play ascending chime
      window.soundService.play('correct');

      this.bottomBar.className = 'lesson-bottom-bar feedback-correct';
      this.feedbackDetails.style.display = 'flex';
      this.feedbackTitle.textContent = 'Nicely done!';
      this.feedbackExplanation.textContent = q.explanation || 'Great job!';
      this.checkBtn.textContent = 'Continue';
      this.checkBtn.className = 'btn-3d btn-green';
      this.skipBtn.style.display = 'none';
    } else {
      // Play disappointed thud
      window.soundService.play('wrong');
      this.errorsCount++;

      // Lose a heart
      const remainingHearts = window.storageService.decrementHeart();
      this.updateHeartsDisplay();
      this.heartsIcon.classList.add('heart-pulse');
      setTimeout(() => this.heartsIcon.classList.remove('heart-pulse'), 600);

      this.bottomBar.className = 'lesson-bottom-bar feedback-incorrect';
      this.feedbackDetails.style.display = 'flex';
      this.feedbackTitle.textContent = 'Correct solution:';
      this.feedbackExplanation.textContent = q.type === 'matching-pairs' && q.pairs
        ? q.pairs.map(p => `${p.left} = ${p.right}`).join('  •  ')
        : (q.correctAnswer || q.explanation || 'Keep practicing!');
      this.checkBtn.textContent = 'Continue';
      this.checkBtn.className = 'btn-3d btn-red';
      this.skipBtn.style.display = 'none';

      // Check for Game Over (0 hearts)
      if (remainingHearts <= 0) {
        setTimeout(() => {
          this.showOutOfHeartsPrompt();
        }, 800);
      }
    }
  }

  showOutOfHeartsPrompt() {
    if (window.uiManager) {
      window.uiManager.showToast("You're out of hearts! Practice in the Practice Hub or refill in the Shop.", "error", 5000);
    }
  }

  /**
   * Render Lesson Completion & Celebrations Screen
   */
  renderCompletionScreen() {
    this.isLessonComplete = true;
    this.progressBar.style.width = '100%';

    // Calculate accuracy & XP
    const total = this.totalQuestions;
    const accuracy = total > 0 ? Math.round(((total - this.errorsCount) / total) * 100) : 100;
    const xp = this.xpReward;

    // Save progress to localStorage
    window.storageService.completeLesson(this.lessonId, xp, accuracy);

    // Play celebration audio and confetti
    window.soundService.play('complete');
    this.triggerConfetti();

    this.contentArea.innerHTML = `
      <div class="lesson-complete-view">
        <div class="complete-mascot">
          <svg viewBox="0 0 100 100" width="140" height="140">
            <circle cx="50" cy="50" r="46" fill="#58cc02" />
            <!-- Eyes Smiling -->
            <path d="M 28 44 Q 38 34 48 44" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path d="M 54 44 Q 64 34 74 44" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/>
            <!-- Beak -->
            <polygon points="50,46 42,60 58,60" fill="#ff9600" />
            <!-- Crown -->
            <polygon points="32,24 40,10 50,20 60,10 68,24" fill="#ffc800" />
          </svg>
        </div>
        <h1 class="complete-title">Lesson Complete!</h1>
        <p style="font-size: 16px; font-weight: 700; color: var(--text-secondary);">
          You're making great progress towards your language fluency.
        </p>

        <div class="complete-stats-grid">
          <div class="complete-stat-card">
            <div class="complete-stat-title">Total XP</div>
            <div class="complete-stat-val" style="color: var(--yellow-dark);">+${xp}</div>
          </div>
          <div class="complete-stat-card">
            <div class="complete-stat-title">Accuracy</div>
            <div class="complete-stat-val" style="color: var(--green);">${accuracy}%</div>
          </div>
          <div class="complete-stat-card">
            <div class="complete-stat-title">Streak</div>
            <div class="complete-stat-val" style="color: var(--orange);">${window.storageService.data.streak} Days 🔥</div>
          </div>
        </div>
      </div>
    `;

    this.bottomBar.className = 'lesson-bottom-bar';
    this.feedbackDetails.style.display = 'none';
    this.checkBtn.textContent = 'Finish';
    this.checkBtn.className = 'btn-3d btn-green';
    this.skipBtn.style.display = 'none';
  }

  /**
   * Confetti Particle Animation
   */
  triggerConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#58cc02', '#1cb0f6', '#ff9600', '#ff4b4b', '#ffc800', '#ce82ff'];

    for (let i = 0; i < 90; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 1.2) * 18,
        size: Math.random() * 8 + 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rSpeed: (Math.random() - 0.5) * 10
      });
    }

    let frame = 0;
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.45; // gravity
        p.rotation += p.rSpeed;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });

      frame++;
      if (frame < 120) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(animate);
  }
}

// Global LessonEngine singleton
window.lessonEngine = new LessonEngine();
