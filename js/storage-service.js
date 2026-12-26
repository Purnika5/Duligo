/**
 * DULIGO - Storage & State Service
 * Manages multi-user profiles, login state, streak, gems, hearts, inventory, and achievements in localStorage
 */

class StorageService {
  constructor() {
    this.ACTIVE_USER_KEY = 'duligo_active_username_v1';
    this.USERS_STORE_KEY = 'duligo_users_db_v1';

    this.initUserDatabase();
    this.currentUser = this.loadActiveUsername();
    this.data = this.loadUserData(this.currentUser);
  }

  initUserDatabase() {
    const defaultProfiles = {
      purnika: {
        username: 'purnika',
        name: 'Purnika',
        avatar: '🦉',
        joinedDate: 'November 2026',
        activeCourse: 'te', // Telugu default!
        coursesStarted: ['te', 'en'],
        learningLevel: 'beginner',
        dailyGoalMinutes: 10,
        onboardingComplete: true,
        streak: 3,
        lastStreakDate: new Date().toISOString().split('T')[0],
        gems: 600,
        hearts: 5,
        maxHearts: 5,
        totalXp: 85,
        dailyXp: 30,
        completedLessons: ['te_u1_l1'],
        openedChests: [],
        currentLeague: 'Bronze',
        leagueRank: 6,
        inventory: { streak_freeze: 1, outfits: [] },
        questProgress: { q_xp: 30, q_lessons: 1, q_accuracy: 1, q_listening: 1 },
        claimedQuests: [],
        unlockedAchievements: ['wildfire', 'sharpshooter']
      },
      alex: {
        username: 'alex',
        name: 'Alex (Polyglot)',
        avatar: '🌟',
        joinedDate: 'September 2026',
        activeCourse: 'en', // English default!
        coursesStarted: ['en', 'es', 'te'],
        learningLevel: 'intermediate',
        dailyGoalMinutes: 15,
        onboardingComplete: true,
        streak: 7,
        lastStreakDate: new Date().toISOString().split('T')[0],
        gems: 850,
        hearts: 5,
        maxHearts: 5,
        totalXp: 520,
        dailyXp: 45,
        completedLessons: ['en_u1_l1', 'en_u1_l2', 'basics_1'],
        openedChests: ['en_u1_chest1'],
        currentLeague: 'Gold',
        leagueRank: 3,
        inventory: { streak_freeze: 2, outfits: ['outfit_golden'] },
        questProgress: { q_xp: 45, q_lessons: 2, q_accuracy: 1, q_listening: 1 },
        claimedQuests: ['q_xp'],
        unlockedAchievements: ['wildfire', 'sharpshooter', 'sage', 'scholar']
      }
    };

    try {
      const existing = localStorage.getItem(this.USERS_STORE_KEY);
      if (!existing) {
        localStorage.setItem(this.USERS_STORE_KEY, JSON.stringify(defaultProfiles));
      }
    } catch (e) {
      console.warn("Could not initialize users database:", e);
    }
  }

  loadActiveUsername() {
    try {
      const user = localStorage.getItem(this.ACTIVE_USER_KEY);
      if (user) return user;
    } catch (e) {}
    return 'purnika'; // Default active user
  }

  loadUserData(username) {
    try {
      const db = JSON.parse(localStorage.getItem(this.USERS_STORE_KEY) || '{}');
      if (db[username]) {
        return db[username];
      }
    } catch (e) {
      console.warn("Error loading user profile:", e);
    }
    // Return default template
    return this.createDefaultUserObject(username, username);
  }

  createDefaultUserObject(username, displayName) {
    return {
      username: username,
      name: displayName || username,
      avatar: '🦉',
      joinedDate: 'November 2026',
      activeCourse: 'te',
      coursesStarted: ['te'],
      learningLevel: 'beginner',
      dailyGoalMinutes: 10,
      onboardingComplete: false,
      streak: 1,
      lastStreakDate: new Date().toISOString().split('T')[0],
      gems: 500,
      hearts: 5,
      maxHearts: 5,
      totalXp: 0,
      dailyXp: 0,
      completedLessons: [],
      openedChests: [],
      currentLeague: 'Bronze',
      leagueRank: 10,
      inventory: { streak_freeze: 1, outfits: [] },
      questProgress: { q_xp: 0, q_lessons: 0, q_accuracy: 0, q_listening: 0 },
      claimedQuests: [],
      unlockedAchievements: []
    };
  }

  save() {
    try {
      const db = JSON.parse(localStorage.getItem(this.USERS_STORE_KEY) || '{}');
      db[this.currentUser] = this.data;
      localStorage.setItem(this.USERS_STORE_KEY, JSON.stringify(db));
      localStorage.setItem(this.ACTIVE_USER_KEY, this.currentUser);
    } catch (e) {
      console.warn("Could not save user data:", e);
    }
  }

  /**
   * Switch Active User / Login
   */
  login(username, displayName = null) {
    const cleanUser = username.trim().toLowerCase();
    this.currentUser = cleanUser;
    const db = JSON.parse(localStorage.getItem(this.USERS_STORE_KEY) || '{}');

    if (!db[cleanUser]) {
      // New profile creation
      db[cleanUser] = this.createDefaultUserObject(cleanUser, displayName || username);
      localStorage.setItem(this.USERS_STORE_KEY, JSON.stringify(db));
    }

    this.data = db[cleanUser];
    localStorage.setItem(this.ACTIVE_USER_KEY, cleanUser);
    return this.data;
  }

  logout() {
    this.login('guest', 'Guest Learner');
    return this.data;
  }

  // Profile & Preferences
  setOnboardingDone(courseId, level, dailyGoalMinutes) {
    this.data.onboardingComplete = true;
    this.data.activeCourse = courseId;
    this.data.learningLevel = level;
    this.data.dailyGoalMinutes = dailyGoalMinutes;
    if (!this.data.coursesStarted.includes(courseId)) {
      this.data.coursesStarted.push(courseId);
    }
    this.save();
  }

  setActiveCourse(courseId) {
    this.data.activeCourse = courseId;
    if (!this.data.coursesStarted.includes(courseId)) {
      this.data.coursesStarted.push(courseId);
    }
    this.save();
  }

  // XP, Hearts & Gems
  addXp(amount) {
    this.data.totalXp += amount;
    this.data.dailyXp += amount;
    this.data.questProgress.q_xp = (this.data.questProgress.q_xp || 0) + amount;
    this.checkAchievements();
    this.save();
    return this.data.totalXp;
  }

  addGems(amount) {
    this.data.gems += amount;
    this.save();
    return this.data.gems;
  }

  spendGems(amount) {
    if (this.data.gems >= amount) {
      this.data.gems -= amount;
      this.save();
      return true;
    }
    return false;
  }

  decrementHeart() {
    if (this.data.hearts > 0) {
      this.data.hearts -= 1;
      this.save();
    }
    return this.data.hearts;
  }

  refillHearts() {
    this.data.hearts = this.data.maxHearts;
    this.save();
    return this.data.hearts;
  }

  // Lesson & Chest Completion
  completeLesson(lessonId, xpEarned = 15, accuracy = 100) {
    if (!this.data.completedLessons.includes(lessonId)) {
      this.data.completedLessons.push(lessonId);
    }

    this.addXp(xpEarned);
    this.data.questProgress.q_lessons = (this.data.questProgress.q_lessons || 0) + 1;

    if (accuracy >= 90) {
      this.data.questProgress.q_accuracy = (this.data.questProgress.q_accuracy || 0) + 1;
    }

    this.checkAchievements();
    this.save();
  }

  openChest(chestId, gemsReward = 30) {
    if (!this.data.openedChests.includes(chestId)) {
      this.data.openedChests.push(chestId);
      this.addGems(gemsReward);
      this.save();
      return true;
    }
    return false;
  }

  // Achievements
  checkAchievements() {
    const list = this.data.unlockedAchievements;

    if (this.data.totalXp >= 100 && !list.includes('sage')) {
      list.push('sage');
      this.addGems(40);
    }
    if (this.data.completedLessons.length >= 4 && !list.includes('scholar')) {
      list.push('scholar');
      this.addGems(75);
    }
    if (this.data.coursesStarted.length >= 2 && !list.includes('polyglot')) {
      list.push('polyglot');
      this.addGems(60);
    }

    this.save();
  }
}

// Global StorageService singleton
window.storageService = new StorageService();
