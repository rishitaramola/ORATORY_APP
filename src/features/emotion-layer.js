// ============================================
// ORATOR — Emotion & Intent Layer
// Paralinguistic AI analysis
// ============================================

export class EmotionLayer {
  constructor() {
    this.history = [];
    this.windowSize = 3000; // 3-second analysis windows
    this.energyHistory = [];
    this.rateHistory = [];
  }

  /**
   * Analyze a segment of audio features for emotional content
   */
  analyzeSegment(features) {
    const {
      pitchMean = 0,
      pitchStdDev = 0,
      pitchRange = 0,
      volumeMean = 0,
      volumeStdDev = 0,
      wpm = 0,
      pauseCount = 0,
      pauseDuration = 0
    } = features;

    // Detect emotional state based on acoustic features
    const state = this.classifyEmotion(features);
    
    this.history.push({
      timestamp: Date.now(),
      state,
      features: { pitchMean, pitchStdDev, volumeMean, wpm }
    });

    return state;
  }

  /**
   * Classify emotional state from acoustic features
   * Based on research in paralinguistic analysis
   */
  classifyEmotion(features) {
    const { pitchMean, pitchStdDev, pitchRange, volumeMean, volumeStdDev, wpm } = features;

    let confidence = 50;
    let engagement = 50;
    let energy = 50;
    let naturalness = 50;

    // Confidence indicators
    // - Steady pitch (low variance) → confident
    // - Moderate volume → confident  
    // - Steady pace → confident
    if (pitchStdDev < 30) confidence += 20;
    else if (pitchStdDev > 60) confidence -= 15; // Shaky voice
    if (volumeMean > 0.05 && volumeMean < 0.2) confidence += 15;
    if (wpm >= 110 && wpm <= 160) confidence += 15;

    // Engagement indicators
    // - Wide pitch range → engaged
    // - Volume variation → engaged
    // - Moderate-fast pace → engaged
    if (pitchRange > 80) engagement += 20;
    if (volumeStdDev > 0.02) engagement += 15;
    if (wpm >= 120 && wpm <= 170) engagement += 15;

    // Energy indicators
    // - Higher volume → more energy
    // - Faster pace → more energy
    // - Higher pitch → more energy
    energy = Math.min(100, Math.round(
      (volumeMean * 300) + (Math.min(wpm, 180) / 180 * 40) + (Math.min(pitchMean, 300) / 300 * 20)
    ));

    // Naturalness indicators
    // - Some pitch variation (not monotone, not erratic)
    // - Natural pause patterns
    // - WPM in normal range
    if (pitchStdDev >= 15 && pitchStdDev <= 50) naturalness += 25;
    if (wpm >= 100 && wpm <= 170) naturalness += 15;
    naturalness += Math.min(10, volumeStdDev * 200);

    // Detect specific states
    const states = [];
    
    if (confidence >= 70) states.push('confident');
    else if (confidence < 40) states.push('nervous');

    if (engagement >= 70) states.push('engaged');
    else if (engagement < 40) states.push('disengaged');

    if (energy >= 70) states.push('energetic');
    else if (energy < 30) states.push('low-energy');

    if (pitchStdDev < 10 && volumeStdDev < 0.01) states.push('monotone');
    if (wpm > 180) states.push('rushing');
    if (wpm < 80 && wpm > 0) states.push('hesitant');

    const primaryState = states.length > 0 ? states[0] : 'neutral';

    return {
      primary: primaryState,
      states,
      scores: {
        confidence: Math.max(0, Math.min(100, Math.round(confidence))),
        engagement: Math.max(0, Math.min(100, Math.round(engagement))),
        energy: Math.max(0, Math.min(100, Math.round(energy))),
        naturalness: Math.max(0, Math.min(100, Math.round(naturalness)))
      },
      // Composite Emotional Authenticity Score
      eas: Math.round(
        confidence * 0.25 + engagement * 0.30 + energy * 0.20 + naturalness * 0.25
      ),
      feedback: this.generateFeedback(primaryState, { confidence, engagement, energy, naturalness })
    };
  }

  /**
   * Generate human-readable feedback based on emotional analysis
   */
  generateFeedback(state, scores) {
    const feedback = [];

    switch (state) {
      case 'confident':
        feedback.push({ type: 'success', text: 'Your delivery sounds confident and assured. Great projection.' });
        break;
      case 'nervous':
        feedback.push({ type: 'warning', text: 'Your voice shows signs of nervousness — try taking a deep breath and speaking from your diaphragm.' });
        break;
      case 'engaged':
        feedback.push({ type: 'success', text: 'Excellent vocal variety — you sound genuinely invested in what you\'re saying.' });
        break;
      case 'disengaged':
        feedback.push({ type: 'warning', text: 'Your delivery sounds somewhat flat. Try emphasizing key words and varying your pitch.' });
        break;
      case 'monotone':
        feedback.push({ type: 'warning', text: 'Your pitch is very steady — almost monotone. Add vocal inflection to maintain listener attention.' });
        break;
      case 'rushing':
        feedback.push({ type: 'warning', text: 'You\'re speaking very quickly. Slow down and use strategic pauses for emphasis.' });
        break;
      case 'hesitant':
        feedback.push({ type: 'info', text: 'Your pace is quite slow, which can signal uncertainty. Try to maintain a steadier rhythm.' });
        break;
      default:
        feedback.push({ type: 'info', text: 'Your delivery is neutral. Try adding more vocal dynamics to make it compelling.' });
    }

    if (scores.naturalness < 50) {
      feedback.push({ type: 'info', text: 'Your speech sounds somewhat rehearsed. Try to relax and speak more conversationally.' });
    }

    return feedback;
  }

  /**
   * Get trend analysis over the session
   */
  getSessionTrend() {
    if (this.history.length < 3) return null;

    const firstHalf = this.history.slice(0, Math.floor(this.history.length / 2));
    const secondHalf = this.history.slice(Math.floor(this.history.length / 2));

    const avgFirst = this.averageEAS(firstHalf);
    const avgSecond = this.averageEAS(secondHalf);

    return {
      startEAS: avgFirst,
      endEAS: avgSecond,
      trend: avgSecond > avgFirst ? 'improving' : avgSecond < avgFirst ? 'declining' : 'stable',
      delta: avgSecond - avgFirst,
      interpretation: avgSecond > avgFirst
        ? 'Your emotional delivery improved as you settled in. Great warm-up effect!'
        : avgSecond < avgFirst
        ? 'Your energy dropped toward the end. Try to maintain intensity throughout.'
        : 'Consistent emotional delivery throughout the session.'
    };
  }

  averageEAS(entries) {
    if (entries.length === 0) return 0;
    return Math.round(entries.reduce((sum, e) => sum + e.state.eas, 0) / entries.length);
  }

  /**
   * Reset for new session
   */
  reset() {
    this.history = [];
    this.energyHistory = [];
    this.rateHistory = [];
  }
}
