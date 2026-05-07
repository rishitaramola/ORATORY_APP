// ============================================
// ORATOR — Adaptive Learning Path
// Spaced repetition for phoneme mastery
// ============================================

import { storage } from '../utils/storage.js';

export class AdaptiveLearningPath {
  constructor() {
    this.phonemeMap = storage.getPhonemeMap();
    this.confidenceThreshold = 80; // Must sustain 80%+ to "master"
    this.masteryAttempts = 5; // Must hit threshold across 5+ attempts
  }

  /**
   * Get the user's weak phonemes sorted by priority
   */
  getWeakPhonemes(limit = 5) {
    const entries = Object.entries(this.phonemeMap)
      .map(([phoneme, data]) => ({
        phoneme,
        avgScore: data.attempts > 0 ? Math.round(data.totalScore / data.attempts) : 0,
        attempts: data.attempts,
        lastPracticed: data.lastPracticed,
        mastered: this.isMastered(data)
      }))
      .filter(p => !p.mastered)
      .sort((a, b) => a.avgScore - b.avgScore);

    return entries.slice(0, limit);
  }

  /**
   * Check if a phoneme is mastered
   */
  isMastered(data) {
    if (data.attempts < this.masteryAttempts) return false;
    const avg = data.totalScore / data.attempts;
    return avg >= this.confidenceThreshold;
  }

  /**
   * Get recommended drills based on weak points
   */
  getRecommendedDrills() {
    const weak = this.getWeakPhonemes(3);
    const drills = [];

    const minimalPairs = {
      'th': [['think', 'sink'], ['bath', 'bass'], ['three', 'tree'], ['thought', 'taught']],
      'r': [['right', 'light'], ['rain', 'lane'], ['road', 'load'], ['red', 'led']],
      'l': [['light', 'right'], ['lap', 'rap'], ['lake', 'rake'], ['lock', 'rock']],
      'v': [['vest', 'best'], ['vine', 'wine'], ['very', 'berry'], ['van', 'ban']],
      'w': [['wine', 'vine'], ['west', 'vest'], ['wet', 'vet'], ['wail', 'veil']],
      'æ': [['bat', 'bet'], ['cat', 'cut'], ['man', 'men'], ['pan', 'pen']],
      'ɛ': [['bet', 'bat'], ['pen', 'pan'], ['set', 'sat'], ['met', 'mat']],
      'ɪ': [['bit', 'beat'], ['sit', 'seat'], ['ship', 'sheep'], ['fill', 'feel']],
      'ʊ': [['pull', 'pool'], ['full', 'fool'], ['could', 'cooed'], ['look', 'Luke']],
      'ə': [['about', 'a bout'], ['sofa', 'so far'], ['banana', 'ban ana']],
      'ʃ': [['ship', 'sip'], ['share', 'sare'], ['she', 'see'], ['shore', 'sore']],
      'ʒ': [['measure', 'mesher'], ['vision', 'vission'], ['beige', 'bash']],
      'tʃ': [['chip', 'ship'], ['catch', 'cash'], ['chain', 'Shane'], ['chop', 'shop']],
      'dʒ': [['jeer', 'year'], ['joke', 'yoke'], ['juice', 'use'], ['jam', 'yam']],
      'ŋ': [['sing', 'sin'], ['ring', 'rin'], ['bang', 'ban'], ['king', 'kin']]
    };

    weak.forEach(w => {
      const pairs = minimalPairs[w.phoneme];
      if (pairs) {
        drills.push({
          phoneme: w.phoneme,
          type: 'minimal_pair',
          title: `Minimal Pair Drill: /${w.phoneme}/`,
          description: `Practice distinguishing and producing the /${w.phoneme}/ sound`,
          pairs: pairs,
          currentScore: w.avgScore,
          targetScore: this.confidenceThreshold
        });
      }
    });

    return drills;
  }

  /**
   * Record a practice attempt for a phoneme
   */
  recordAttempt(phoneme, score) {
    storage.updatePhonemeMap(phoneme, score);
    this.phonemeMap = storage.getPhonemeMap();
  }

  /**
   * Get overall mastery percentage
   */
  getOverallMastery() {
    const entries = Object.entries(this.phonemeMap);
    if (entries.length === 0) return 0;
    const mastered = entries.filter(([_, data]) => this.isMastered(data)).length;
    return Math.round((mastered / entries.length) * 100);
  }

  /**
   * Predict weak points based on native language (L1 interference)
   */
  static predictWeakPoints(nativeLanguage, targetLanguage) {
    const interferenceMaps = {
      'es-en': ['v', 'ʒ', 'ð', 'θ', 'ɪ', 'æ'],    // Spanish → English
      'fr-en': ['h', 'θ', 'ð', 'ŋ', 'æ', 'ʊ'],      // French → English  
      'de-en': ['w', 'v', 'ð', 'θ', 'æ', 'ɛ'],       // German → English
      'hi-en': ['v', 'w', 'θ', 'ð', 'æ', 'ɒ'],       // Hindi → English
      'zh-en': ['r', 'l', 'θ', 'ð', 'v', 'ɪ'],       // Chinese → English
      'ja-en': ['r', 'l', 'θ', 'ð', 'v', 'f'],       // Japanese → English
      'ko-en': ['r', 'l', 'f', 'v', 'θ', 'ð'],       // Korean → English
      'ar-en': ['p', 'v', 'ŋ', 'tʃ', 'ɪ', 'ɛ'],     // Arabic → English
    };

    const nLang = nativeLanguage.split('-')[0];
    const tLang = targetLanguage.split('-')[0];
    const key = `${nLang}-${tLang}`;

    return interferenceMaps[key] || ['th', 'r', 'l', 'æ', 'ɛ'];
  }

  /**
   * Get the next lesson in the adaptive path
   */
  getNextLesson() {
    const drills = this.getRecommendedDrills();
    if (drills.length > 0) {
      return {
        type: 'drill',
        data: drills[0],
        reason: `Your /${drills[0].phoneme}/ accuracy is at ${drills[0].currentScore}%. Let's work on it.`
      };
    }

    return {
      type: 'free_practice',
      data: null,
      reason: 'Great progress! Try a free practice session to maintain your skills.'
    };
  }
}
