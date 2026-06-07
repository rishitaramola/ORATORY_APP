// ============================================
// ORATOR — Gemini AI Coach Engine
// Sends session data to Gemini for coaching
// ============================================

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

export class GeminiCoach {
  constructor() {
    this.apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    this.isAvailable = this.apiKey.length > 0;
    this.lastResponse = null;
  }

  /**
   * Analyze a completed speech session and return structured coaching
   */
  async analyzeSession(sessionData) {
    if (!this.isAvailable) {
      return this.getFallbackResponse(sessionData);
    }

    const prompt = this.buildPrompt(sessionData);

    try {
      const response = await fetch(`${GEMINI_API_URL}?key=${this.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 4096,
            responseMimeType: 'application/json'
          }
        })
      });

      if (!response.ok) {
        console.error('Gemini API error:', response.status);
        return this.getFallbackResponse(sessionData);
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        return this.getFallbackResponse(sessionData);
      }

      try {
        const parsed = JSON.parse(text);
        this.lastResponse = parsed;
        return this.normalizeResponse(parsed, sessionData);
      } catch (e) {
        // If Gemini didn't return valid JSON, try to extract it
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          this.lastResponse = parsed;
          return this.normalizeResponse(parsed, sessionData);
        }
        return this.getFallbackResponse(sessionData);
      }

    } catch (err) {
      console.error('Gemini Coach error:', err);
      return this.getFallbackResponse(sessionData);
    }
  }

  /**
   * Build the coaching prompt with all session data
   */
  buildPrompt(data) {
    const {
      transcript = '',
      targetScript = '',
      wpm = 0,
      fillerCount = 0,
      fillerWords = [],
      clarity = 0,
      pitchAvg = 0,
      pitchVariance = 0,
      pauses = [],
      emotionScores = {},
      duration = 0,
      wordCount = 0,
      language = 'en-US'
    } = data;

    return `You are an elite speech coach and public speaking expert. Analyze this speech session and provide detailed, actionable coaching feedback.

## SESSION DATA

**Transcript:**
"${transcript}"

${targetScript ? `**Target Script (what they were supposed to say):**\n"${targetScript}"\n` : '**Mode:** Free practice (no target script)\n'}

**Metrics:**
- Words Per Minute: ${wpm} (optimal range: 120-150 WPM)
- Word Count: ${wordCount}
- Duration: ${Math.round(duration)} seconds
- Filler Words Detected: ${fillerCount} (${fillerWords.join(', ') || 'none'})
- Clarity Score: ${clarity}%
- Average Pitch: ${Math.round(pitchAvg)} Hz
- Pitch Variance: ${Math.round(pitchVariance)} Hz (higher = more expressive)
- Pause Count: ${pauses.length}
- Pause Durations (ms): [${pauses.slice(0, 20).map(p => Math.round(p)).join(', ')}]
- Language: ${language}

**Emotion Scores:**
- Confidence: ${emotionScores.confidence || 'N/A'}
- Engagement: ${emotionScores.engagement || 'N/A'}
- Energy: ${emotionScores.energy || 'N/A'}
- Naturalness: ${emotionScores.naturalness || 'N/A'}

## INSTRUCTIONS

Return a JSON object with this EXACT structure:

{
  "overallScore": <number 0-100>,
  "overallVerdict": "<one line summary like 'Strong delivery with room for better pacing'>",
  "pauseMap": [
    {
      "afterWord": "<the word after which to pause>",
      "afterWordIndex": <index in transcript>,
      "duration": "<short|medium|long>",
      "durationMs": <300|800|1500>,
      "reason": "<why pause here>"
    }
  ],
  "pacingNotes": [
    {
      "type": "<slow_down|speed_up|good_pace>",
      "segment": "<the phrase or sentence>",
      "suggestion": "<specific advice>"
    }
  ],
  "emphasisWords": [
    {
      "word": "<word to stress>",
      "wordIndex": <index in transcript>,
      "reason": "<why emphasize this>"
    }
  ],
  "fillerFixes": [
    {
      "filler": "<the filler word used>",
      "replacement": "<what to do instead — e.g. 'pause briefly' or 'take a breath'>",
      "tip": "<coaching tip>"
    }
  ],
  "toneAssessment": {
    "current": "<how they sound now — e.g. 'rushed and nervous'>",
    "target": "<how they should sound — e.g. 'confident and measured'>",
    "tips": ["<specific tip 1>", "<specific tip 2>", "<specific tip 3>"]
  },
  "topStrengths": ["<strength 1>", "<strength 2>"],
  "topImprovements": ["<improvement 1>", "<improvement 2>", "<improvement 3>"],
  "annotatedTranscript": "<the full transcript with [PAUSE:short], [PAUSE:medium], [PAUSE:long] markers inserted where pauses should go, and **bold** around emphasis words>"
}

Be specific and actionable. Reference exact words from the transcript. Do not be generic.`;
  }

  /**
   * Normalize the Gemini response to ensure consistent shape
   */
  normalizeResponse(raw, sessionData) {
    return {
      success: true,
      source: 'gemini',
      overallScore: raw.overallScore ?? 70,
      overallVerdict: raw.overallVerdict ?? 'Analysis complete',
      pauseMap: Array.isArray(raw.pauseMap) ? raw.pauseMap : [],
      pacingNotes: Array.isArray(raw.pacingNotes) ? raw.pacingNotes : [],
      emphasisWords: Array.isArray(raw.emphasisWords) ? raw.emphasisWords : [],
      fillerFixes: Array.isArray(raw.fillerFixes) ? raw.fillerFixes : [],
      toneAssessment: raw.toneAssessment ?? { current: 'N/A', target: 'N/A', tips: [] },
      topStrengths: Array.isArray(raw.topStrengths) ? raw.topStrengths : [],
      topImprovements: Array.isArray(raw.topImprovements) ? raw.topImprovements : [],
      annotatedTranscript: raw.annotatedTranscript ?? sessionData.transcript ?? ''
    };
  }

  /**
   * Generate offline fallback when Gemini is unavailable
   */
  getFallbackResponse(data) {
    const { transcript = '', wpm = 0, fillerCount = 0, fillerWords = [], clarity = 0 } = data;
    const words = transcript.split(/\s+/).filter(w => w.length > 0);
    const sentences = transcript.split(/[.!?]+/).filter(s => s.trim().length > 0);

    // Generate basic pause map — pause after every sentence
    const pauseMap = [];
    let wordIdx = 0;
    sentences.forEach((sentence, i) => {
      const sentenceWords = sentence.trim().split(/\s+/);
      wordIdx += sentenceWords.length;
      if (i < sentences.length - 1) {
        pauseMap.push({
          afterWord: sentenceWords[sentenceWords.length - 1],
          afterWordIndex: wordIdx - 1,
          duration: 'medium',
          durationMs: 800,
          reason: 'Natural sentence boundary — let the thought land.'
        });
      }
    });

    // Pacing notes
    const pacingNotes = [];
    if (wpm > 160) pacingNotes.push({ type: 'slow_down', segment: 'Overall', suggestion: `You're at ${wpm} WPM. Slow down to 120-150 for a natural, authoritative pace.` });
    else if (wpm < 100 && wpm > 0) pacingNotes.push({ type: 'speed_up', segment: 'Overall', suggestion: `At ${wpm} WPM you sound hesitant. Aim for 120-150 WPM for confident delivery.` });
    else if (wpm >= 100) pacingNotes.push({ type: 'good_pace', segment: 'Overall', suggestion: `${wpm} WPM is a solid pace. Maintain this rhythm.` });

    // Filler fixes
    const fillerFixes = [...new Set(fillerWords)].map(f => ({
      filler: f,
      replacement: 'Pause briefly (0.5s silence)',
      tip: `Replace "${f}" with a confident pause. Silence is more powerful than filler.`
    }));

    // Tone
    let currentTone = 'neutral';
    if (wpm > 160) currentTone = 'rushed';
    else if (fillerCount > 5) currentTone = 'uncertain';
    else if (clarity > 80) currentTone = 'clear and articulate';

    return {
      success: true,
      source: 'fallback',
      overallScore: Math.round(clarity * 0.5 + (100 - Math.min(fillerCount * 5, 30)) * 0.3 + (wpm >= 100 && wpm <= 160 ? 80 : 50) * 0.2),
      overallVerdict: fillerCount > 3
        ? 'Good effort — focus on replacing filler words with strategic pauses.'
        : clarity > 80
        ? 'Strong delivery. Work on pause placement for even more impact.'
        : 'Keep practicing — clarity and pacing will improve with repetition.',
      pauseMap,
      pacingNotes,
      emphasisWords: [],
      fillerFixes,
      toneAssessment: {
        current: currentTone,
        target: 'confident, measured, and engaging',
        tips: [
          'Use strategic pauses before key points to build anticipation.',
          'Vary your pitch on important words to maintain listener attention.',
          'End sentences with a downward inflection for authority.'
        ]
      },
      topStrengths: clarity > 70 ? ['Good clarity score', 'Completed the session'] : ['Completed the session', 'Consistent pace'],
      topImprovements: [
        fillerCount > 3 ? `Reduce filler words (currently ${fillerCount})` : 'Add more strategic pauses',
        'Emphasize key words with pitch variation',
        'Practice the opening sentence for a strong start'
      ],
      annotatedTranscript: transcript
    };
  }
}
