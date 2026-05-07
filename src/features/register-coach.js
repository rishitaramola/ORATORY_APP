// ============================================
// ORATOR — Cultural Register Coach
// Sociolinguistic intelligence layer
// ============================================

export class RegisterCoach {
  constructor() {
    this.registers = {
      formal: {
        name: 'Formal',
        icon: '👔',
        description: 'Business, academic, and professional contexts',
        markers: {
          vocabulary: ['therefore', 'furthermore', 'regarding', 'consequently', 'respectively', 'whereas', 'hereby', 'pursuant'],
          avoidWords: ['gonna', 'wanna', 'kinda', 'stuff', 'things', 'like', 'you know', 'basically'],
          pacing: { wpmRange: [110, 140], pauseFrequency: 'moderate' },
          tone: 'measured, authoritative, precise'
        }
      },
      semiformal: {
        name: 'Semi-Formal',
        icon: '👕',
        description: 'Workplace conversations, team meetings',
        markers: {
          vocabulary: ['I think', 'it seems', 'in my experience', 'from what I understand', 'the data suggests'],
          avoidWords: ['gonna', 'like totally', 'dude'],
          pacing: { wpmRange: [120, 150], pauseFrequency: 'natural' },
          tone: 'professional but approachable'
        }
      },
      casual: {
        name: 'Casual',
        icon: '👋',
        description: 'Friends, family, informal settings',
        markers: {
          vocabulary: ['yeah', 'cool', 'awesome', 'hey', 'gonna', 'wanna', 'kinda'],
          avoidWords: [],
          pacing: { wpmRange: [140, 180], pauseFrequency: 'loose' },
          tone: 'relaxed, warm, expressive'
        }
      },
      academic: {
        name: 'Academic',
        icon: '🎓',
        description: 'Lectures, thesis defense, research presentations',
        markers: {
          vocabulary: ['hypothesis', 'methodology', 'findings indicate', 'the literature suggests', 'statistically significant', 'correlation', 'paradigm'],
          avoidWords: ['stuff', 'things', 'like', 'basically', 'you know'],
          pacing: { wpmRange: [100, 130], pauseFrequency: 'deliberate' },
          tone: 'precise, evidenced, measured'
        }
      },
      persuasive: {
        name: 'Persuasive',
        icon: '📢',
        description: 'Sales, negotiations, motivational speeches',
        markers: {
          vocabulary: ['imagine', 'consider', 'what if', 'together', 'opportunity', 'transform', 'results', 'proven'],
          avoidWords: ['maybe', 'possibly', 'I guess', 'sort of', 'kind of'],
          pacing: { wpmRange: [130, 160], pauseFrequency: 'strategic' },
          tone: 'energetic, confident, compelling'
        }
      }
    };
  }

  /**
   * Analyze transcript for register appropriateness
   */
  analyzeRegister(transcript, targetRegister = 'formal') {
    const words = transcript.toLowerCase().split(/\s+/);
    const register = this.registers[targetRegister];
    if (!register) return null;

    const results = {
      register: targetRegister,
      registerName: register.name,
      score: 100,
      flags: [],
      suggestions: []
    };

    // Check for inappropriate vocabulary
    register.markers.avoidWords.forEach(avoid => {
      const count = words.filter(w => w === avoid || transcript.toLowerCase().includes(avoid)).length;
      if (count > 0) {
        results.score -= count * 5;
        results.flags.push({
          type: 'vocabulary',
          severity: 'warning',
          word: avoid,
          count,
          message: `"${avoid}" is too informal for ${register.name} register`
        });
      }
    });

    // Check for register-appropriate vocabulary usage
    let appropriateCount = 0;
    register.markers.vocabulary.forEach(vocab => {
      if (transcript.toLowerCase().includes(vocab)) {
        appropriateCount++;
      }
    });

    if (appropriateCount === 0 && words.length > 20) {
      results.suggestions.push({
        type: 'vocabulary',
        message: `Consider using more ${register.name.toLowerCase()}-register vocabulary like: "${register.markers.vocabulary.slice(0, 3).join('", "')}"`
      });
    }

    results.score = Math.max(0, Math.min(100, results.score));

    return results;
  }

  /**
   * Get code-switching scenarios
   */
  static getCodeSwitchScenarios() {
    return [
      {
        id: 'morning_boardroom',
        title: 'Morning Boardroom → Afternoon Café',
        description: 'Practice switching from formal presentation English to casual conversation',
        scenes: [
          { register: 'formal', scenario: 'Presenting quarterly results to the board of directors', duration: 120 },
          { register: 'casual', scenario: 'Catching up with a colleague over coffee', duration: 90 }
        ]
      },
      {
        id: 'interview_to_team',
        title: 'Job Interview → Team Lunch',
        description: 'Switch from high-stakes formal interview to relaxed team bonding',
        scenes: [
          { register: 'formal', scenario: 'Answering "Why should we hire you?" in a panel interview', duration: 90 },
          { register: 'semiformal', scenario: 'Introducing yourself to potential new teammates at lunch', duration: 60 }
        ]
      },
      {
        id: 'academic_to_social',
        title: 'Thesis Defense → Lab Party',
        description: 'Move from highly technical academic speech to social celebration',
        scenes: [
          { register: 'academic', scenario: 'Defending your methodology to committee professors', duration: 120 },
          { register: 'casual', scenario: 'Celebrating with labmates at the post-defense party', duration: 60 }
        ]
      },
      {
        id: 'sales_to_debrief',
        title: 'Client Pitch → Internal Debrief',
        description: 'Switch from persuasive client-facing mode to candid internal discussion',
        scenes: [
          { register: 'persuasive', scenario: 'Pitching your SaaS platform to a potential enterprise client', duration: 120 },
          { register: 'semiformal', scenario: 'Debriefing with your team about what worked and what didn\'t', duration: 90 }
        ]
      }
    ];
  }

  /**
   * Analyze cultural appropriateness of silence/pausing
   */
  analyzePausingCulture(pauseData, culture = 'western') {
    const culturalNorms = {
      western: { maxPauseMs: 3000, interpretation: 'Extended pauses may signal uncertainty' },
      japanese: { maxPauseMs: 8000, interpretation: 'Silence shows thoughtfulness and respect' },
      finnish: { maxPauseMs: 6000, interpretation: 'Comfortable silences are normal and expected' },
      arabic: { maxPauseMs: 2000, interpretation: 'Rapid turn-taking is valued; long pauses feel awkward' },
      indian: { maxPauseMs: 4000, interpretation: 'Moderate pauses acceptable; context-dependent' }
    };

    const norms = culturalNorms[culture] || culturalNorms.western;
    const longPauses = pauseData.filter(p => p > norms.maxPauseMs);

    return {
      culture,
      longPauseCount: longPauses.length,
      maxAcceptablePause: norms.maxPauseMs,
      interpretation: norms.interpretation,
      suggestion: longPauses.length > 0
        ? `${longPauses.length} pause(s) exceeded the ${norms.maxPauseMs / 1000}s norm for this cultural context`
        : 'Your pausing pattern is appropriate for this cultural context'
    };
  }
}
