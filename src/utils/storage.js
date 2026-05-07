// ============================================
// ORATOR — Storage Utility (LocalStorage + IndexedDB)
// ============================================

const STORAGE_PREFIX = 'orator_';

export const storage = {
  get(key, defaultValue = null) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + key);
      return raw ? JSON.parse(raw) : defaultValue;
    } catch { return defaultValue; }
  },

  set(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (e) { console.warn('Storage full:', e); }
  },

  remove(key) {
    localStorage.removeItem(STORAGE_PREFIX + key);
  },

  getUserProfile() {
    return this.get('profile', {
      name: 'Learner',
      nativeLanguage: 'en',
      targetLanguage: 'en',
      level: 'intermediate',
      streak: 0,
      lastSession: null,
      totalSessions: 0,
      totalMinutes: 0,
      joinDate: new Date().toISOString()
    });
  },

  saveUserProfile(profile) {
    this.set('profile', profile);
  },

  getSessions() {
    return this.get('sessions', []);
  },

  saveSession(session) {
    const sessions = this.getSessions();
    sessions.unshift({ ...session, id: Date.now(), date: new Date().toISOString() });
    if (sessions.length > 100) sessions.pop();
    this.set('sessions', sessions);
  },

  getPhonemeMap() {
    return this.get('phonemeMap', {});
  },

  updatePhonemeMap(phoneme, score) {
    const map = this.getPhonemeMap();
    if (!map[phoneme]) map[phoneme] = { attempts: 0, totalScore: 0, lastPracticed: null };
    map[phoneme].attempts++;
    map[phoneme].totalScore += score;
    map[phoneme].lastPracticed = new Date().toISOString();
    this.set('phonemeMap', map);
  },

  getStreak() {
    const profile = this.getUserProfile();
    const last = profile.lastSession ? new Date(profile.lastSession) : null;
    const now = new Date();
    if (!last) return 0;
    const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));
    return diffDays <= 1 ? profile.streak : 0;
  },

  incrementStreak() {
    const profile = this.getUserProfile();
    const last = profile.lastSession ? new Date(profile.lastSession) : null;
    const now = new Date();
    if (!last || Math.floor((now - last) / (1000 * 60 * 60 * 24)) >= 1) {
      profile.streak = (profile.streak || 0) + 1;
    }
    profile.lastSession = now.toISOString();
    profile.totalSessions = (profile.totalSessions || 0) + 1;
    this.saveUserProfile(profile);
  }
};
