// ============================================
// ORATOR — Metrics Calculator
// ============================================

export class MetricsCalculator {
  /**
   * Calculate comprehensive session metrics from raw data
   */
  static calculateSessionScore(data) {
    const {
      wpm = 0,
      fillerCount = 0,
      clarityScore = 0,
      emotionScore = 0,
      pitchVariance = 0,
      pauseRatio = 0,
      wordCount = 0,
      duration = 0
    } = data;

    // WPM score (optimal: 120-150 WPM)
    const wpmScore = MetricsCalculator.wpmScore(wpm);

    // Filler penalty (each filler deducts up to 5 points, max 30 deduction)
    const fillerPenalty = Math.min(fillerCount * 5, 30);
    const fillerScore = 100 - fillerPenalty;

    // Pitch variance score (some variance is good — monotone is bad)
    const pitchScore = MetricsCalculator.pitchScore(pitchVariance);

    // Pause ratio score (optimal: 15-25% of speech is pauses)
    const pauseScore = MetricsCalculator.pauseScore(pauseRatio);

    // Weighted composite
    const overall = Math.round(
      clarityScore * 0.30 +
      wpmScore * 0.20 +
      emotionScore * 0.15 +
      fillerScore * 0.15 +
      pitchScore * 0.10 +
      pauseScore * 0.10
    );

    return {
      overall: Math.max(0, Math.min(100, overall)),
      wpmScore,
      fillerScore,
      clarityScore,
      emotionScore,
      pitchScore,
      pauseScore,
      breakdown: {
        wpm: { value: wpm, score: wpmScore, weight: '20%', status: MetricsCalculator.getWPMStatus(wpm) },
        fillers: { value: fillerCount, score: fillerScore, weight: '15%', status: fillerCount <= 2 ? 'excellent' : fillerCount <= 5 ? 'good' : 'needs_work' },
        clarity: { value: clarityScore, score: clarityScore, weight: '30%', status: clarityScore >= 85 ? 'excellent' : clarityScore >= 70 ? 'good' : 'needs_work' },
        emotion: { value: emotionScore, score: emotionScore, weight: '15%', status: emotionScore >= 70 ? 'excellent' : emotionScore >= 50 ? 'good' : 'needs_work' },
        pitch: { value: pitchVariance.toFixed(1), score: pitchScore, weight: '10%', status: pitchScore >= 70 ? 'good' : 'needs_work' },
        pauses: { value: (pauseRatio * 100).toFixed(1) + '%', score: pauseScore, weight: '10%', status: pauseScore >= 70 ? 'good' : 'needs_work' }
      }
    };
  }

  static wpmScore(wpm) {
    if (wpm === 0) return 0;
    // Gaussian-like score centered at 135 WPM
    const optimal = 135;
    const sigma = 35;
    const diff = Math.abs(wpm - optimal);
    return Math.round(100 * Math.exp(-(diff * diff) / (2 * sigma * sigma)));
  }

  static getWPMStatus(wpm) {
    if (wpm >= 110 && wpm <= 160) return 'optimal';
    if (wpm >= 90 && wpm <= 180) return 'acceptable';
    if (wpm < 90) return 'too_slow';
    return 'too_fast';
  }

  static pitchScore(variance) {
    // Some variance is desirable (20-60 Hz std dev)
    if (variance >= 20 && variance <= 60) return 100;
    if (variance < 20) return Math.round((variance / 20) * 80); // Monotone penalty
    if (variance > 60) return Math.round(Math.max(0, 100 - (variance - 60) * 2)); // Too erratic
    return 50;
  }

  static pauseScore(ratio) {
    // Optimal pause ratio: 15-25%
    if (ratio >= 0.15 && ratio <= 0.25) return 100;
    if (ratio < 0.15) return Math.round((ratio / 0.15) * 80);
    if (ratio > 0.25) return Math.round(Math.max(0, 100 - (ratio - 0.25) * 200));
    return 50;
  }

  /**
   * Calculate Emotional Authenticity Score from audio features
   */
  static calculateEmotionScore(features) {
    const {
      pitchVariance = 0,
      volumeVariance = 0,
      speechRateModulation = 0, // how much WPM varies over time
      microPauseCount = 0,
      avgVolume = 0,
      pitchRange = 0
    } = features;

    // Each component scored 0-25, total 0-100
    const engagementScore = Math.min(25, (pitchVariance / 50) * 25);
    const energyScore = Math.min(25, (avgVolume * 10) * 25);
    const dynamismScore = Math.min(25, (Math.min(pitchRange, 200) / 200) * 25);
    const naturalness = Math.min(25, microPauseCount > 0 ? 25 : 10);

    return Math.round(engagementScore + energyScore + dynamismScore + naturalness);
  }

  /**
   * Detect speech rate modulation (variance in WPM over sliding windows)
   */
  static calculateSpeechRateModulation(wordTimestamps, windowSize = 5000) {
    if (wordTimestamps.length < 10) return 0;

    const rates = [];
    let windowStart = 0;

    for (let i = 0; i < wordTimestamps.length; i++) {
      while (wordTimestamps[i] - wordTimestamps[windowStart] > windowSize && windowStart < i) {
        windowStart++;
      }
      const wordsInWindow = i - windowStart + 1;
      const timeSpan = (wordTimestamps[i] - wordTimestamps[windowStart]) / 1000;
      if (timeSpan > 1) {
        rates.push((wordsInWindow / timeSpan) * 60);
      }
    }

    if (rates.length < 2) return 0;
    const avg = rates.reduce((a, b) => a + b, 0) / rates.length;
    const variance = rates.reduce((sum, r) => sum + Math.pow(r - avg, 2), 0) / rates.length;
    return Math.sqrt(variance);
  }

  /**
   * Generate improvement suggestions based on metrics
   */
  static generateInsights(metrics) {
    const insights = [];
    const { breakdown } = metrics;

    if (breakdown.wpm.status === 'too_fast') {
      insights.push({ type: 'warning', title: 'Slow Down', text: `You're speaking at ${breakdown.wpm.value} WPM — try to stay between 120-150 for natural delivery.` });
    } else if (breakdown.wpm.status === 'too_slow') {
      insights.push({ type: 'warning', title: 'Pick Up the Pace', text: `At ${breakdown.wpm.value} WPM, you may sound hesitant. Aim for 120-150 WPM.` });
    }

    if (breakdown.fillers.value > 5) {
      insights.push({ type: 'warning', title: 'Filler Words', text: `You used ${breakdown.fillers.value} filler words. Try replacing "um" and "uh" with brief pauses.` });
    } else if (breakdown.fillers.value === 0) {
      insights.push({ type: 'success', title: 'No Fillers!', text: 'Perfect — zero filler words detected. Professional delivery.' });
    }

    if (breakdown.clarity.value >= 90) {
      insights.push({ type: 'success', title: 'Crystal Clear', text: `${breakdown.clarity.value}% clarity — your pronunciation is excellent.` });
    } else if (breakdown.clarity.value < 70) {
      insights.push({ type: 'info', title: 'Improve Clarity', text: 'Focus on enunciating each word clearly. Try slowing down slightly.' });
    }

    if (breakdown.emotion.value < 50) {
      insights.push({ type: 'info', title: 'More Expression', text: 'Your delivery sounds a bit flat. Try varying your pitch and volume for emphasis.' });
    }

    return insights;
  }
}
