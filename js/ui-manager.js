/**
 * DULIGO - UI Manager
 * Handles navigation routing, view rendering (Learn Path, Leaderboard, Quests, Shop, Profile, Practice),
 * Guidebook modals, Course selector, and Onboarding wizard with Placement Test.
 */

class UiManager {
  constructor() {
    this.currentView = 'learn';
    this.mainContainer = document.getElementById('main-view-container');
    this.activeCourseFlag = document.getElementById('active-flag-emoji');
    this.activeCourseName = document.getElementById('active-course-name');
    this.streakCounter = document.getElementById('streak-counter');
    this.gemsCounter = document.getElementById('gems-counter');
    this.heartsCounter = document.getElementById('hearts-counter');

    this.guidebookModal = document.getElementById('guidebook-modal');
    this.guidebookContent = document.getElementById('guidebook-modal-content');
    this.guidebookCloseBtn = document.getElementById('guidebook-close-btn');

    this.onboardingModal = document.getElementById('onboarding-modal');
    this.onboardingCard = document.getElementById('onboarding-modal-card');

    this.courseModal = document.getElementById('course-modal');
    this.courseModalList = document.getElementById('course-modal-list');
    this.courseModalCloseBtn = document.getElementById('course-modal-close-btn');

    this.toastContainer = document.getElementById('toast-container');

    // Auth / Login Modal Elements
    this.authModal = document.getElementById('auth-modal');
    this.authModalCloseBtn = document.getElementById('auth-modal-close-btn');
    this.authForm = document.getElementById('auth-form');
    this.authTabLogin = document.getElementById('auth-tab-login');
    this.authTabSignup = document.getElementById('auth-tab-signup');
    this.authNameGroup = document.getElementById('auth-name-group');
    this.authSubmitBtn = document.getElementById('auth-submit-btn');

    this.bindGlobalEvents();
  }

  bindGlobalEvents() {
    // Sidebar & Mobile Nav clicks
    document.querySelectorAll('[data-view]').forEach(el => {
      el.addEventListener('click', (e) => {
        const view = el.getAttribute('data-view');
        this.switchView(view);
      });
    });

    // Course Selector Modal
    const courseBtn = document.getElementById('course-selector-btn');
    if (courseBtn) {
      courseBtn.addEventListener('click', () => this.showCourseModal());
    }
    const mobileCourseBtn = document.getElementById('mobile-course-btn');
    if (mobileCourseBtn) {
      mobileCourseBtn.addEventListener('click', () => this.showCourseModal());
    }
    if (this.courseModalCloseBtn) {
      this.courseModalCloseBtn.addEventListener('click', () => {
        this.courseModal.classList.remove('active');
      });
    }

    // Guidebook Modal Close
    if (this.guidebookCloseBtn) {
      this.guidebookCloseBtn.addEventListener('click', () => {
        this.guidebookModal.classList.remove('active');
      });
    }

    // Auth / Login Modal Triggers
    const sidebarUserCard = document.getElementById('sidebar-user-card');
    if (sidebarUserCard) {
      sidebarUserCard.addEventListener('click', () => this.logoutUser());
    }
    const mobileLoginBtn = document.getElementById('mobile-login-btn');
    if (mobileLoginBtn) {
      mobileLoginBtn.addEventListener('click', () => this.logoutUser());
    }
    if (this.authModalCloseBtn) {
      this.authModalCloseBtn.addEventListener('click', () => {
        this.authModal.classList.remove('active');
      });
    }

    // Auth Tabs (Login vs Sign Up)
    if (this.authTabLogin && this.authTabSignup) {
      this.authTabLogin.addEventListener('click', (e) => {
        e.preventDefault();
        this.authMode = 'login';
        this.showAuthError('');
        this.authTabLogin.className = 'btn-3d btn-sm btn-blue';
        this.authTabSignup.className = 'btn-3d btn-sm btn-outline';
        if (this.authNameGroup) this.authNameGroup.style.display = 'none';
        if (this.authSubmitBtn) this.authSubmitBtn.textContent = 'Log In';
        document.getElementById('auth-modal-title').textContent = 'Welcome Back to Duligo';
      });

      this.authTabSignup.addEventListener('click', (e) => {
        e.preventDefault();
        this.authMode = 'signup';
        this.showAuthError('');
        this.authTabSignup.className = 'btn-3d btn-sm btn-green';
        this.authTabLogin.className = 'btn-3d btn-sm btn-outline';
        if (this.authNameGroup) this.authNameGroup.style.display = 'flex';
        if (this.authSubmitBtn) this.authSubmitBtn.textContent = 'Create Free Account';
        document.getElementById('auth-modal-title').textContent = 'Create Your Free Account';
      });
    }

    // Auth Form Submission (real credential check)
    if (this.authForm) {
      this.authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('auth-input-email').value;
        const password = document.getElementById('auth-input-password').value;
        const nameInput = document.getElementById('auth-input-name');
        const isSignup = this.authMode === 'signup';

        const result = isSignup
          ? window.authService.signUp(nameInput ? nameInput.value : '', username, password)
          : window.authService.logIn(username, password);

        if (!result.ok) {
          this.showAuthError(result.error);
          window.soundService.play('wrong');
          return;
        }
        this.completeLogin(result);
      });
    }

    // Demo accounts only pre-fill the form; the password is still verified
    [['demo-user-purnika', 'purnika'], ['demo-user-alex', 'alex']].forEach(([id, user]) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', () => {
          this.authTabLogin.click();
          document.getElementById('auth-input-email').value = user;
          document.getElementById('auth-input-password').value = 'duligo123';
          this.showAuthError('');
        });
      }
    });

    // Log out buttons
    const sidebarAuthBtn = document.getElementById('sidebar-auth-btn');
    if (sidebarAuthBtn) {
      sidebarAuthBtn.addEventListener('click', (e) => { e.stopPropagation(); this.logoutUser(); });
    }

    // Close popovers when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.node-circle-btn') && !e.target.closest('.node-popover')) {
        document.querySelectorAll('.node-popover').forEach(p => p.remove());
      }
    });
  }

  showAuthModal() {
    if (this.authModal) {
      this.authModal.classList.add('active');
    }
  }

  showAuthError(msg) {
    const el = document.getElementById('auth-error');
    if (!el) return;
    el.textContent = msg || '';
    el.style.display = msg ? 'block' : 'none';
  }

  /** Called after a successful login / sign-up: load profile and enter the app */
  async completeLogin(result) {
    window.storageService.login(result.username, result.name);
    window.soundService.play('complete');
    this.authForm.reset();
    this.showAuthError('');
    this.authModal.classList.remove('active');
    this.showToast(`Welcome${result.isNew ? '' : ' back'}, ${result.name}!`, "success");
    this.updateTopStats && this.updateTopStats();
    await this.renderActiveView();
    if (!window.storageService.data.onboardingComplete) {
      setTimeout(() => this.showOnboardingWizard(), 400);
    }
  }

  logoutUser() {
    if (!confirm('Log out of Duligo?')) return;
    window.authService.logOut();
    window.location.replace('login.html');
  }

  /**
   * Switch Active View Tab
   */
  switchView(viewName) {
    this.currentView = viewName;

    // Update active nav items
    document.querySelectorAll('.nav-item, .mobile-nav-item').forEach(el => {
      if (el.getAttribute('data-view') === viewName) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });

    this.renderActiveView();
  }

  /**
   * Render Topbar Stats
   */
  async updateTopStats() {
    const data = window.storageService.data;
    if (this.streakCounter) this.streakCounter.textContent = data.streak;
    if (this.gemsCounter) this.gemsCounter.textContent = data.gems;
    if (this.heartsCounter) this.heartsCounter.textContent = data.hearts > 100 ? '∞' : data.hearts;

    const mobileStreak = document.getElementById('mobile-streak-count');
    const mobileGems = document.getElementById('mobile-gems-count');
    const mobileHearts = document.getElementById('mobile-hearts-count');
    if (mobileStreak) mobileStreak.textContent = data.streak;
    if (mobileGems) mobileGems.textContent = data.gems;
    if (mobileHearts) mobileHearts.textContent = data.hearts > 100 ? '∞' : data.hearts;

    const sidebarUserName = document.getElementById('sidebar-user-name');
    const sidebarUserAvatar = document.getElementById('sidebar-user-avatar');
    if (sidebarUserName) sidebarUserName.textContent = data.name || data.username;
    if (sidebarUserAvatar) sidebarUserAvatar.textContent = data.avatar || '🦉';

    // Course info
    try {
      const courses = await window.xmlService.getCourses();
      const current = courses.find(c => c.id === data.activeCourse) || courses[0];
      if (current) {
        if (this.activeCourseFlag) this.activeCourseFlag.textContent = current.flag;
        if (this.activeCourseName) this.activeCourseName.textContent = current.name;
        const mobileFlag = document.getElementById('mobile-active-flag');
        if (mobileFlag) mobileFlag.textContent = current.flag;
      }
    } catch (e) {
      console.warn("Could not load course info for stats:", e);
    }

    // Update side widgets
    this.renderSideWidgets();
  }

  /**
   * Render Right Auxiliary Panel Widgets (Quests preview & Leaderboard)
   */
  async renderSideWidgets() {
    const questsContainer = document.getElementById('side-quests-content');
    if (!questsContainer) return;

    try {
      const quests = await window.xmlService.getQuests();
      const userProgress = window.storageService.data.questProgress;

      questsContainer.innerHTML = '';
      quests.slice(0, 2).forEach(q => {
        const current = userProgress[q.id] || 0;
        const percent = Math.min(100, Math.round((current / q.target) * 100));

        const item = document.createElement('div');
        item.innerHTML = `
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; font-weight: 800; font-size: 14px;">
            <span>${q.icon} ${q.title}</span>
            <span style="color: var(--text-secondary); font-size: 12px;">${current}/${q.target}</span>
          </div>
          <div class="progress-track progress-track-sm">
            <div class="progress-fill" style="width: ${percent}%;"></div>
          </div>
        `;
        questsContainer.appendChild(item);
      });
    } catch (e) {
      console.warn("Could not load side widgets:", e);
    }
  }

  /**
   * Master View Renderer
   */
  async renderActiveView() {
    this.updateTopStats();
    this.mainContainer.innerHTML = '';

    switch (this.currentView) {
      case 'learn':
        await this.renderLearnPathView();
        break;
      case 'practice':
        await this.renderPracticeView();
        break;
      case 'leaderboard':
        await this.renderLeaderboardView();
        break;
      case 'quests':
        await this.renderQuestsView();
        break;
      case 'shop':
        await this.renderShopView();
        break;
      case 'profile':
        await this.renderProfileView();
        break;
      default:
        await this.renderLearnPathView();
    }
  }

  /**
   * 1. LEARN VIEW (The Winding Stepping Stones Path)
   */
  async renderLearnPathView() {
    const courseId = window.storageService.data.activeCourse;
    const completedLessons = window.storageService.data.completedLessons;
    const openedChests = window.storageService.data.openedChests;

    let units = [];
    try {
      units = await window.xmlService.getCurriculum(courseId);
    } catch (e) {
      this.showToast("Failed to load curriculum from XML.", "error");
      return;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'learning-path-wrapper';

    if (!units.length) {
      wrapper.innerHTML = '<div style="text-align:center; padding:60px 20px;"><div style="font-size:56px;">🚧</div><h2 style="font-weight:900; margin:12px 0 6px;">Lessons coming soon</h2><p style="color:var(--text-secondary); font-weight:600;">This course has no lessons yet. Pick another language from the course menu.</p></div>';
      this.mainContainer.appendChild(wrapper);
      return;
    }

    // Find next incomplete lesson for "Continue Learning" CTA
    let nextLesson = null;
    let nextUnit = null;
    for (const unit of units) {
      for (const node of unit.nodes) {
        if (node.type === 'lesson' && !completedLessons.includes(node.id)) {
          nextLesson = node;
          nextUnit = unit;
          break;
        }
      }
      if (nextLesson) break;
    }

    // Top "Continue Learning" Banner
    if (nextLesson && nextUnit) {
      const continueCard = document.createElement('div');
      continueCard.className = 'continue-learning-card';
      continueCard.innerHTML = `
        <div class="continue-info">
          <span class="continue-badge">Unit ${nextUnit.number} • Next Lesson</span>
          <h2 class="continue-title">${nextLesson.title}</h2>
          <p class="continue-desc">${nextUnit.description}</p>
        </div>
        <button class="btn-3d continue-action-btn btn-lg" id="continue-learning-btn">
          Continue
        </button>
      `;

      continueCard.querySelector('#continue-learning-btn').addEventListener('click', () => {
        window.lessonEngine.startLesson(nextLesson.questionsRef, nextLesson.title, nextLesson.xp, nextLesson.id);
      });

      wrapper.appendChild(continueCard);
    }

    // Units and Stepping Stones
    units.forEach((unit, uIdx) => {
      const section = document.createElement('div');
      section.className = 'unit-section';

      // Unit Header Banner
      const banner = document.createElement('div');
      banner.className = 'unit-banner';
      banner.style.backgroundColor = unit.color;
      banner.style.boxShadow = `0 4px 0 rgba(0, 0, 0, 0.2)`;

      banner.innerHTML = `
        <div class="unit-banner-info">
          <div class="unit-number-tag">Unit ${unit.number}</div>
          <div class="unit-title-text">${unit.title}</div>
          <div class="unit-desc-text">${unit.description}</div>
        </div>
        <button class="unit-guidebook-btn" data-unit-id="${unit.id}">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/>
          </svg>
          Guidebook
        </button>
      `;

      banner.querySelector('.unit-guidebook-btn').addEventListener('click', () => {
        this.showGuidebookModal(unit);
      });

      section.appendChild(banner);

      // Path Nodes Container
      const pathContainer = document.createElement('div');
      pathContainer.className = 'path-nodes-container';

      // Determine active node index
      let foundCurrent = false;

      unit.nodes.forEach((node, nIdx) => {
        const row = document.createElement('div');
        row.className = `node-row ${node.offset}`;

        const btn = document.createElement('button');
        btn.className = 'node-circle-btn';
        const isCompleted = completedLessons.includes(node.id);
        const isChestOpened = openedChests.includes(node.id);

        let nodeState = isCompleted ? 'completed' : 'open';

        if (node.type === 'lesson') {
          if (isCompleted) {
            btn.classList.add('node-completed');
            btn.innerHTML = `<span style="font-size: 22px;">⭐</span>`;
          } else {
            btn.classList.add('node-open');
            btn.innerHTML = `<span style="font-size: 22px;">📖</span>`;
          }
        } else if (node.type === 'chest') {
          if (isChestOpened) {
            btn.classList.add('node-chest', 'chest-opened');
            btn.innerHTML = `<span style="font-size: 22px;">📦</span>`;
          } else {
            btn.classList.add('node-chest');
            btn.innerHTML = `<span style="font-size: 24px;">🎁</span>`;
          }
        } else if (node.type === 'trophy') {
          btn.classList.add('node-trophy');
          btn.innerHTML = `<span style="font-size: 26px;">🏆</span>`;
        }

        // Stepping stone click interaction - 100% ACCESSIBLE FOR EVERYONE
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          document.querySelectorAll('.node-popover').forEach(p => p.remove());

          if (node.type === 'chest') {
            if (!isChestOpened) {
              window.storageService.openChest(node.id, node.gems || 30);
              window.soundService.play('complete');
              this.showToast(`Unlocked Chest! +${node.gems || 30} Gems 💎`, "success");
              this.renderActiveView();
            } else {
              this.showToast("This chest has already been collected!", "info");
            }
            return;
          }

          // Show Action Popover - Always open and accessible
          const popover = document.createElement('div');
          popover.className = 'node-popover';
          popover.innerHTML = `
            <div class="popover-title">${node.title}</div>
            <div class="popover-subtitle">${isCompleted ? 'Practice Review • +10 XP' : 'Lesson • +15 XP'}</div>
            <button class="btn-3d ${isCompleted ? 'btn-blue' : 'btn-green'} popover-btn" id="popover-start-btn">
              ${isCompleted ? 'Practice' : 'Start'}
            </button>
          `;

          popover.querySelector('#popover-start-btn').addEventListener('click', () => {
            popover.remove();
            window.lessonEngine.startLesson(node.questionsRef, node.title, isCompleted ? 10 : node.xp, node.id);
          });

          row.appendChild(popover);
        });

        row.appendChild(btn);
        pathContainer.appendChild(row);
      });

      section.appendChild(pathContainer);
      wrapper.appendChild(section);
    });

    this.mainContainer.appendChild(wrapper);
  }

  /**
   * 2. PRACTICE HUB VIEW
   */
  async renderPracticeView() {
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="view-page-header">
        <h1 class="view-page-title">Practice Hub</h1>
        <p class="view-page-subtitle">Restore hearts and strengthen your skills without losing points.</p>
      </div>

      <div style="display: flex; flex-direction: column; gap: 16px;">
        <!-- Heart Refill Practice -->
        <div class="card-3d card-hoverable" id="practice-hearts-card" style="display: flex; align-items: center; justify-content: space-between; gap: 20px;">
          <div style="display: flex; align-items: center; gap: 18px;">
            <div style="width: 60px; height: 60px; border-radius: var(--radius-xl); background-color: var(--red-light); display: flex; align-items: center; justify-content: center; font-size: 32px;">
              ❤️
            </div>
            <div>
              <h3 style="font-size: 18px; font-weight: 800;">Refill Hearts</h3>
              <p style="font-size: 14px; color: var(--text-secondary); font-weight: 600;">Answer quick questions to restore 1 full heart!</p>
            </div>
          </div>
          <button class="btn-3d btn-red">Practice</button>
        </div>

        <!-- Mistake Review -->
        <div class="card-3d card-hoverable" id="practice-mistakes-card" style="display: flex; align-items: center; justify-content: space-between; gap: 20px;">
          <div style="display: flex; align-items: center; gap: 18px;">
            <div style="width: 60px; height: 60px; border-radius: var(--radius-xl); background-color: var(--orange-light); display: flex; align-items: center; justify-content: center; font-size: 32px;">
              🎯
            </div>
            <div>
              <h3 style="font-size: 18px; font-weight: 800;">Review Mistakes</h3>
              <p style="font-size: 14px; color: var(--text-secondary); font-weight: 600;">Target vocabulary and grammar you previously missed.</p>
            </div>
          </div>
          <button class="btn-3d btn-orange">Review</button>
        </div>

        <!-- Listening Comprehension Drill -->
        <div class="card-3d card-hoverable" id="practice-listening-card" style="display: flex; align-items: center; justify-content: space-between; gap: 20px;">
          <div style="display: flex; align-items: center; gap: 18px;">
            <div style="width: 60px; height: 60px; border-radius: var(--radius-xl); background-color: var(--blue-light); display: flex; align-items: center; justify-content: center; font-size: 32px;">
              🎧
            </div>
            <div>
              <h3 style="font-size: 18px; font-weight: 800;">Listening Drill</h3>
              <p style="font-size: 14px; color: var(--text-secondary); font-weight: 600;">Tune your ear with native audio speech comprehension.</p>
            </div>
          </div>
          <button class="btn-3d btn-blue">Start Drill</button>
        </div>
      </div>
    `;

    wrap.querySelector('#practice-hearts-card').addEventListener('click', () => {
      window.lessonEngine.startLesson('practice_hearts', 'Heart Refill Practice', 10);
    });

    wrap.querySelector('#practice-mistakes-card').addEventListener('click', () => {
      window.lessonEngine.startLesson('basics_1', 'Mistake Review Session', 10);
    });

    wrap.querySelector('#practice-listening-card').addEventListener('click', () => {
      window.lessonEngine.startLesson('basics_1', 'Listening Drill', 10);
    });

    this.mainContainer.appendChild(wrap);
  }

  /**
   * 3. LEADERBOARD VIEW
   */
  async renderLeaderboardView() {
    let leaderboardData = null;
    try {
      leaderboardData = await window.xmlService.getLeaderboard();
    } catch (e) {
      this.showToast("Failed to load leaderboards.", "error");
      return;
    }

    const userXp = window.storageService.data.totalXp;
    const competitors = [...leaderboardData.competitors];

    // Find and update current user's XP in competitors list
    const userIndex = competitors.findIndex(c => c.isCurrentUser);
    if (userIndex !== -1) {
      competitors[userIndex].xp = userXp;
    }

    // Re-sort dynamically by XP descending
    competitors.sort((a, b) => b.xp - a.xp);

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="league-banner-card">
        <div class="league-info">
          <div class="league-badge-name">🏆 ${leaderboardData.currentLeague} League</div>
          <div class="league-timer-tag">Weekly Tournament • 2 days remaining</div>
        </div>
        <div style="font-size: 44px;">⚡</div>
      </div>

      <div class="leaderboard-table" id="leaderboard-table-body"></div>
    `;

    const tableBody = wrap.querySelector('#leaderboard-table-body');

    competitors.forEach((c, idx) => {
      const rank = idx + 1;

      // Promotion line after rank 7
      if (rank === 8) {
        const promo = document.createElement('div');
        promo.className = 'promotion-divider';
        promo.textContent = '▲ PROMOTION ZONE (TOP 7 ADVANCE)';
        tableBody.appendChild(promo);
      }

      // Demotion line before bottom 5
      if (rank === competitors.length - 4) {
        const demo = document.createElement('div');
        demo.className = 'demotion-divider';
        demo.textContent = '▼ DEMOTION ZONE';
        tableBody.appendChild(demo);
      }

      const row = document.createElement('div');
      row.className = `leaderboard-row ${c.isCurrentUser ? 'user-row' : ''}`;

      let rankClass = '';
      if (rank === 1) rankClass = 'rank-1';
      else if (rank === 2) rankClass = 'rank-2';
      else if (rank === 3) rankClass = 'rank-3';

      row.innerHTML = `
        <div class="rank-num ${rankClass}">${rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : rank}</div>
        <div class="player-avatar">${c.avatar}</div>
        <div class="player-name">
          <span>${c.name}</span>
          <span>${c.country}</span>
          ${c.isCurrentUser ? `<span class="you-tag">YOU</span>` : ''}
        </div>
        <div class="player-xp">${c.xp} XP</div>
      `;

      tableBody.appendChild(row);
    });

    this.mainContainer.appendChild(wrap);
  }

  /**
   * 4. QUESTS & ACHIEVEMENTS VIEW
   */
  async renderQuestsView() {
    let quests = [];
    let achievements = [];
    try {
      quests = await window.xmlService.getQuests();
      achievements = await window.xmlService.getAchievements();
    } catch (e) {
      this.showToast("Failed to load quests data.", "error");
      return;
    }

    const userProgress = window.storageService.data.questProgress;
    const claimed = window.storageService.data.claimedQuests || [];
    const unlockedBadges = window.storageService.data.unlockedAchievements || [];

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="view-page-header">
        <h1 class="view-page-title">Daily Quests</h1>
        <p class="view-page-subtitle">Earn gems and keep your learning momentum going every day.</p>
      </div>

      <div class="quests-list" id="quests-list-container"></div>

      <div class="view-page-header" style="margin-top: 36px;">
        <h2 class="view-page-title" style="font-size: 22px;">Achievements &amp; Badges</h2>
        <p class="view-page-subtitle">Milestones achieved on your language learning journey.</p>
      </div>

      <div class="achievements-list" id="achievements-list-container"></div>
    `;

    const questsList = wrap.querySelector('#quests-list-container');
    quests.forEach(q => {
      const current = userProgress[q.id] || 0;
      const target = q.target;
      const percent = Math.min(100, Math.round((current / target) * 100));
      const isCompleted = current >= target;
      const isClaimed = claimed.includes(q.id);

      const card = document.createElement('div');
      card.className = 'quest-card';
      card.innerHTML = `
        <div class="quest-icon">${q.icon}</div>
        <div class="quest-body">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div class="quest-title">${q.title}</div>
            <div style="font-weight: 800; font-size: 13px; color: var(--blue);">+${q.rewardGems} 💎</div>
          </div>
          <div class="quest-desc">${q.description}</div>
          <div class="progress-track progress-track-sm">
            <div class="progress-fill progress-fill-orange" style="width: ${percent}%;"></div>
          </div>
        </div>
        <div>
          ${isClaimed ? `
            <button class="btn-3d btn-gray btn-sm" disabled>Claimed</button>
          ` : isCompleted ? `
            <button class="btn-3d btn-yellow btn-sm" data-claim-id="${q.id}">Claim</button>
          ` : `
            <span style="font-size: 13px; font-weight: 800; color: var(--text-secondary);">${current}/${target}</span>
          `}
        </div>
      `;

      const claimBtn = card.querySelector(`[data-claim-id="${q.id}"]`);
      if (claimBtn) {
        claimBtn.addEventListener('click', () => {
          window.storageService.data.claimedQuests.push(q.id);
          window.storageService.addGems(q.rewardGems);
          window.soundService.play('complete');
          this.showToast(`Claimed +${q.rewardGems} Gems! 💎`, "success");
          this.renderActiveView();
        });
      }

      questsList.appendChild(card);
    });

    const achievementsList = wrap.querySelector('#achievements-list-container');
    achievements.forEach(b => {
      const isUnlocked = unlockedBadges.includes(b.id);

      const card = document.createElement('div');
      card.className = `achievement-card ${isUnlocked ? 'achievement-unlocked' : ''}`;
      card.innerHTML = `
        <div class="achievement-badge-icon">${b.icon}</div>
        <div class="achievement-body">
          <div class="achievement-name">${b.name}</div>
          <div class="achievement-desc">${b.description}</div>
        </div>
        <div>
          ${isUnlocked ? `
            <span class="badge-pill badge-streak" style="background-color: var(--yellow-light); color: var(--yellow-dark);">UNLOCKED ⭐</span>
          ` : `
            <span style="font-size: 20px; opacity: 0.4;">🔒</span>
          `}
        </div>
      `;
      achievementsList.appendChild(card);
    });

    this.mainContainer.appendChild(wrap);
  }

  /**
   * 5. SHOP VIEW
   */
  async renderShopView() {
    let categories = [];
    try {
      categories = await window.xmlService.getShop();
    } catch (e) {
      this.showToast("Failed to load shop items.", "error");
      return;
    }

    const gems = window.storageService.data.gems;

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="view-page-header">
        <h1 class="view-page-title">Shop</h1>
        <p class="view-page-subtitle">Spend your hard-earned gems on power-ups and styles.</p>
      </div>
      <div id="shop-categories-container"></div>
    `;

    const catContainer = wrap.querySelector('#shop-categories-container');

    categories.forEach(cat => {
      const sec = document.createElement('div');
      sec.className = 'shop-section';
      sec.innerHTML = `
        <h3 class="shop-section-title">${cat.name}</h3>
        <div class="shop-items-grid" id="grid-${cat.name.replace(/\s+/g, '')}"></div>
      `;

      const grid = sec.querySelector('.shop-items-grid');
      cat.items.forEach(item => {
        const itemCard = document.createElement('div');
        itemCard.className = 'shop-item-card';

        const canAfford = gems >= item.price;

        itemCard.innerHTML = `
          <div class="shop-item-info">
            <div class="shop-item-icon">${item.icon}</div>
            <div>
              <div class="shop-item-title">${item.name}</div>
              <div class="shop-item-desc">${item.description}</div>
            </div>
          </div>
          <button class="btn-3d ${canAfford ? 'btn-blue' : 'btn-disabled'} btn-sm" data-buy-id="${item.id}">
            ${item.price} 💎
          </button>
        `;

        const buyBtn = itemCard.querySelector(`[data-buy-id="${item.id}"]`);
        if (buyBtn && canAfford) {
          buyBtn.addEventListener('click', () => {
            if (window.storageService.spendGems(item.price)) {
              window.soundService.play('complete');
              if (item.id === 'heart_refill') {
                window.storageService.refillHearts();
                this.showToast("Hearts replenished to 5! ❤️", "success");
              } else if (item.id === 'streak_freeze') {
                window.storageService.data.inventory.streak_freeze = (window.storageService.data.inventory.streak_freeze || 0) + 1;
                window.storageService.save();
                this.showToast("Streak Freeze equipped! 🧊", "success");
              } else {
                this.showToast(`Purchased ${item.name}!`, "success");
              }
              this.renderActiveView();
            }
          });
        }

        grid.appendChild(itemCard);
      });

      catContainer.appendChild(sec);
    });

    this.mainContainer.appendChild(wrap);
  }

  /**
   * 6. PROFILE VIEW
   */
  async renderProfileView() {
    const data = window.storageService.data;

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <!-- Profile Hero -->
      <div class="profile-hero-card" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 18px;">
        <div style="display: flex; align-items: center; gap: 20px;">
          <div class="profile-avatar-large">${data.avatar || '🦉'}</div>
          <div class="profile-details">
            <h2 class="profile-username">${data.name || data.username}</h2>
            <div class="profile-joined-date">Joined ${data.joinedDate} • @${data.username}</div>
            <div style="margin-top: 8px;">
              <span class="badge-pill badge-streak">🔥 ${data.streak} Day Streak</span>
              <span class="badge-pill badge-gem" style="margin-left: 8px;">💎 ${data.gems} Gems</span>
            </div>
          </div>
        </div>
        <button class="btn-3d btn-outline btn-sm" id="profile-switch-account-btn">
          Switch Account / Log In
        </button>
      </div>

      <!-- Statistics Grid -->
      <h3 style="font-size: 20px; font-weight: 900; margin-bottom: 16px;">Statistics</h3>
      <div class="profile-stats-grid">
        <div class="stat-box">
          <div class="stat-box-icon">⚡</div>
          <div>
            <div class="stat-box-value">${data.totalXp}</div>
            <div class="stat-box-label">Total XP</div>
          </div>
        </div>
        <div class="stat-box">
          <div class="stat-box-icon">🔥</div>
          <div>
            <div class="stat-box-value">${data.streak}</div>
            <div class="stat-box-label">Day Streak</div>
          </div>
        </div>
        <div class="stat-box">
          <div class="stat-box-icon">🏆</div>
          <div>
            <div class="stat-box-value">${data.currentLeague}</div>
            <div class="stat-box-label">Current League</div>
          </div>
        </div>
        <div class="stat-box">
          <div class="stat-box-icon">📚</div>
          <div>
            <div class="stat-box-value">${data.completedLessons.length}</div>
            <div class="stat-box-label">Lessons Finished</div>
          </div>
        </div>
      </div>

      <!-- Weekly Learning Activity Tracker -->
      <h3 style="font-size: 20px; font-weight: 900; margin-bottom: 16px;">Weekly Progress</h3>
      <div class="card-3d" style="display: flex; justify-content: space-between; align-items: flex-end; height: 160px; padding: 24px 20px;">
        ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
          const height = [40, 60, 30, 85, 50, 95, 70][i];
          const isToday = i === 6;
          return `
            <div style="display: flex; flex-direction: column; align-items: center; gap: 8px; flex: 1;">
              <div style="width: 24px; height: ${height}%; background-color: ${isToday ? 'var(--green)' : 'var(--blue-light)'}; border-radius: var(--radius-pill); transition: height 0.5s;"></div>
              <span style="font-size: 12px; font-weight: 800; color: ${isToday ? 'var(--green-dark)' : 'var(--text-secondary)'};">${day}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;

    const switchBtn = wrap.querySelector('#profile-switch-account-btn');
    if (switchBtn) {
      switchBtn.addEventListener('click', () => {
        this.logoutUser();
      });
    }

    this.mainContainer.appendChild(wrap);
  }

  /**
   * Show Unit Guidebook Modal
   */
  showGuidebookModal(unit) {
    this.guidebookContent.innerHTML = `
      <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 20px;">
        <span style="font-size: 32px;">📖</span>
        <div>
          <h2 style="font-size: 24px; font-weight: 900;">Unit ${unit.number} Guidebook</h2>
          <p style="font-size: 15px; color: var(--text-secondary); font-weight: 700;">${unit.title}</p>
        </div>
      </div>
      <p style="font-size: 16px; margin-bottom: 24px; font-weight: 600;">${unit.guidebookSummary}</p>

      <div class="guidebook-section">
        ${unit.guidebookTips.map(tip => `
          <div style="margin-bottom: 20px;">
            <h4 style="font-size: 18px; font-weight: 800; margin-bottom: 6px;">${tip.title}</h4>
            <p style="font-size: 14px; color: var(--text-secondary); margin-bottom: 12px;">${tip.text}</p>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${tip.phrases.map(p => `
                <div class="guidebook-phrase-card">
                  <div>
                    <div class="phrase-target">${p.target}</div>
                    <div class="phrase-native">${p.native}</div>
                  </div>
                  <button class="speaker-btn speaker-btn-turtle" data-speech-text="${p.target}" title="Listen to pronunciation">
                    🔊
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    // Bind pronunciation audio buttons with active course speech locale
    const activeCourse = window.storageService.data.activeCourse;
    const speechLang = ({ te: 'te-IN', en: 'en-US', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', ja: 'ja-JP', it: 'it-IT' })[activeCourse] || 'en-US';

    this.guidebookContent.querySelectorAll('[data-speech-text]').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-speech-text');
        // Clean off Roman transliteration in parentheses if any for native speech
        const cleanText = text.split('(')[0].trim();
        window.soundService.speak(cleanText, speechLang);
      });
    });

    this.guidebookModal.classList.add('active');
  }

  /**
   * Course Switcher Modal
   */
  async showCourseModal() {
    let courses = [];
    try {
      courses = await window.xmlService.getCourses();
    } catch (e) {
      this.showToast("Could not load courses.", "error");
      return;
    }

    this.courseModalList.innerHTML = '';
    courses.forEach(c => {
      const card = document.createElement('div');
      card.className = `language-select-card ${c.id === window.storageService.data.activeCourse ? 'selected' : ''}`;
      card.innerHTML = `
        <span style="font-size: 36px;">${c.flag}</span>
        <span style="font-weight: 800; font-size: 16px;">${c.name}</span>
        <span style="font-size: 12px; color: var(--text-secondary);">${c.learners} learners</span>
      `;

      card.addEventListener('click', () => {
        window.storageService.setActiveCourse(c.id);
        this.courseModal.classList.remove('active');
        this.showToast(`Switched course to ${c.name} ${c.flag}!`, "info");
        this.renderActiveView();
      });

      this.courseModalList.appendChild(card);
    });

    this.courseModal.classList.add('active');
  }

  /**
   * User Onboarding Wizard with Placement Test
   */
  async showOnboardingWizard() {
    let courses = [];
    try {
      courses = await window.xmlService.getCourses();
    } catch (e) {
      courses = [{ id: 'es', name: 'Spanish', flag: '🇪🇸', learners: '34.8M' }];
    }

    let selectedCourse = window.storageService.data.activeCourse || 'te';
    let selectedGoal = 10;

    // Step 1: Welcome & Course Selection
    const renderStep1 = () => {
      this.onboardingCard.innerHTML = `
        <div class="onboarding-step-content">
          <div style="font-size: 64px;">🦉</div>
          <h2 style="font-size: 28px; font-weight: 900;">Welcome to Duligo!</h2>
          <p style="font-size: 16px; color: var(--text-secondary); font-weight: 600;">
            What language would you like to start learning?
          </p>
          <div class="language-options-grid" id="onboard-lang-grid">
            ${courses.map(c => `
              <div class="language-select-card ${c.id === selectedCourse ? 'selected' : ''}" data-course-id="${c.id}">
                <span style="font-size: 36px;">${c.flag}</span>
                <span style="font-weight: 800; font-size: 15px;">${c.name}</span>
              </div>
            `).join('')}
          </div>
          <button class="btn-3d btn-green btn-full btn-lg" id="onboard-step1-btn">Continue</button>
        </div>
      `;

      this.onboardingCard.querySelectorAll('.language-select-card').forEach(card => {
        card.addEventListener('click', () => {
          this.onboardingCard.querySelectorAll('.language-select-card').forEach(c => c.classList.remove('selected'));
          card.classList.add('selected');
          selectedCourse = card.getAttribute('data-course-id');
        });
      });

      this.onboardingCard.querySelector('#onboard-step1-btn').addEventListener('click', () => {
        renderStep2();
      });
    };

    // Step 2: Learning Goal
    const renderStep2 = () => {
      this.onboardingCard.innerHTML = `
        <div class="onboarding-step-content">
          <div style="font-size: 48px;">🎯</div>
          <h2 style="font-size: 26px; font-weight: 900;">Pick a Daily Learning Goal</h2>
          <p style="font-size: 15px; color: var(--text-secondary); font-weight: 600;">
            Consistency is the secret to language fluency.
          </p>
          <div class="goal-options-list">
            <div class="goal-select-card" data-goal="5">
              <span>Casual</span>
              <span style="color: var(--text-secondary);">5 mins / day</span>
            </div>
            <div class="goal-select-card selected" data-goal="10">
              <span>Regular (Recommended)</span>
              <span style="color: var(--text-secondary);">10 mins / day</span>
            </div>
            <div class="goal-select-card" data-goal="15">
              <span>Serious</span>
              <span style="color: var(--text-secondary);">15 mins / day</span>
            </div>
            <div class="goal-select-card" data-goal="20">
              <span>Intense</span>
              <span style="color: var(--text-secondary);">20 mins / day</span>
            </div>
          </div>
          <button class="btn-3d btn-green btn-full btn-lg" id="onboard-step2-btn">Continue</button>
        </div>
      `;

      this.onboardingCard.querySelectorAll('.goal-select-card').forEach(card => {
        card.addEventListener('click', () => {
          this.onboardingCard.querySelectorAll('.goal-select-card').forEach(c => c.classList.remove('selected'));
          card.classList.add('selected');
          selectedGoal = parseInt(card.getAttribute('data-goal'), 10);
        });
      });

      this.onboardingCard.querySelector('#onboard-step2-btn').addEventListener('click', () => {
        renderStep3();
      });
    };

    // Step 3: Start Level or Placement Test
    const renderStep3 = () => {
      this.onboardingCard.innerHTML = `
        <div class="onboarding-step-content">
          <div style="font-size: 48px;">🗺️</div>
          <h2 style="font-size: 26px; font-weight: 900;">Choose Your Starting Point</h2>
          <p style="font-size: 15px; color: var(--text-secondary); font-weight: 600;">
            How much do you already know?
          </p>
          <div style="display: flex; flex-direction: column; gap: 14px; width: 100%;">
            <div class="card-3d card-selectable" id="onboard-start-fresh" style="padding: 20px; text-align: left;">
              <h4 style="font-size: 18px; font-weight: 800;">Learning for the first time?</h4>
              <p style="font-size: 14px; color: var(--text-secondary);">Start from the very beginning with basic greetings and phrases.</p>
            </div>
            <div class="card-3d card-selectable" id="onboard-placement-test" style="padding: 20px; text-align: left;">
              <h4 style="font-size: 18px; font-weight: 800;">Already know some?</h4>
              <p style="font-size: 14px; color: var(--text-secondary);">Take a 2-minute placement quiz to jump ahead!</p>
            </div>
          </div>
        </div>
      `;

      this.onboardingCard.querySelector('#onboard-start-fresh').addEventListener('click', () => {
        window.storageService.setOnboardingDone(selectedCourse, 'beginner', selectedGoal);
        this.onboardingModal.classList.remove('active');
        this.showToast("Welcome to Duligo! Let's start Unit 1.", "success");
        this.renderActiveView();
      });

      this.onboardingCard.querySelector('#onboard-placement-test').addEventListener('click', () => {
        window.storageService.setOnboardingDone(selectedCourse, 'intermediate', selectedGoal);
        this.onboardingModal.classList.remove('active');
        // Launch placement test quiz
        window.lessonEngine.startLesson('placement_test', 'Placement Assessment Quiz', 25);
      });
    };

    renderStep1();
    this.onboardingModal.classList.add('active');
  }

  /**
   * Floating Toast Notifications
   */
  showToast(message, type = 'info', duration = 4000) {
    if (!this.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icons = {
      success: '🎉',
      warning: '⚠️',
      error: '❌',
      info: '✨'
    };

    toast.innerHTML = `
      <span style="font-size: 20px;">${icons[type] || '✨'}</span>
      <div style="flex: 1; font-size: 14px;">${message}</div>
    `;

    this.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
}

// Global UiManager singleton
window.uiManager = new UiManager();
