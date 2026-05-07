// ============================================
// ORATOR — Practice Scripts Library
// ============================================

export const scriptCategories = [
  { id: 'interview', name: 'Job Interview', icon: '💼', color: '#3b82f6' },
  { id: 'presentation', name: 'Presentation', icon: '📊', color: '#7c3aed' },
  { id: 'casual', name: 'Casual Talk', icon: '💬', color: '#10b981' },
  { id: 'medical', name: 'Medical', icon: '🏥', color: '#ef4444' },
  { id: 'legal', name: 'Legal', icon: '⚖️', color: '#f59e0b' },
  { id: 'academic', name: 'Academic', icon: '🎓', color: '#06b6d4' },
  { id: 'sales', name: 'Sales Pitch', icon: '📈', color: '#ec4899' },
  { id: 'speech', name: 'Public Speech', icon: '🎤', color: '#8b5cf6' }
];

export const practiceScripts = {
  interview: [
    {
      id: 'int1',
      title: 'Tell Me About Yourself',
      difficulty: 'beginner',
      text: "Thank you for having me. I'm a software developer with three years of experience in building web applications. I graduated from university with a degree in computer science, and since then I've been working at a technology startup where I lead the frontend team. I'm passionate about creating user-friendly interfaces, and I'm excited about this opportunity because your company's mission aligns perfectly with my values.",
      targetWPM: 140,
      tips: ['Maintain steady pace', 'Pause between key points', 'Project confidence']
    },
    {
      id: 'int2',
      title: 'Why Should We Hire You',
      difficulty: 'intermediate',
      text: "I believe I bring a unique combination of technical expertise and communication skills to this role. In my previous position, I reduced page load times by forty percent and mentored three junior developers. I'm someone who doesn't just solve problems — I anticipate them. I've consistently received feedback that I'm a strong collaborator, and I thrive in environments where cross-functional teamwork drives results.",
      targetWPM: 135,
      tips: ['Emphasize key achievements', 'Use confident tone', 'Natural pauses for impact']
    }
  ],
  presentation: [
    {
      id: 'pres1',
      title: 'Project Introduction',
      difficulty: 'beginner',
      text: "Good morning everyone. Today I'd like to walk you through our latest project update. Over the past quarter, our team has made significant progress on three key initiatives. First, we've completed the redesign of our customer dashboard. Second, we've integrated real-time analytics into our reporting pipeline. And third, we've launched our new mobile application to beta users. Let me take you through each of these in detail.",
      targetWPM: 130,
      tips: ['Strong opening', 'Clear enumeration', 'Engage audience with eye contact']
    },
    {
      id: 'pres2',
      title: 'Quarterly Results',
      difficulty: 'intermediate',
      text: "I'm pleased to report that this quarter exceeded our expectations across all major metrics. Revenue grew by twenty-two percent year over year, reaching twelve point five million dollars. Customer satisfaction scores hit an all-time high of ninety-four percent. Perhaps most importantly, our employee retention rate improved to ninety-one percent, reflecting the investments we've made in our team culture. Let's look at what drove these results.",
      targetWPM: 125,
      tips: ['Emphasize numbers clearly', 'Pause after key figures', 'Build excitement gradually']
    }
  ],
  casual: [
    {
      id: 'cas1',
      title: 'Meeting Someone New',
      difficulty: 'beginner',
      text: "Hey! Nice to meet you. I heard you just moved here from Portland. How are you finding the city so far? I remember when I first moved here, I was completely overwhelmed by the subway system. It took me about a month to stop getting lost. But honestly, once you get the hang of it, it's the best way to get around. Have you tried any good restaurants in the neighborhood yet?",
      targetWPM: 155,
      tips: ['Friendly, warm tone', 'Natural rhythm', 'Show genuine interest']
    }
  ],
  medical: [
    {
      id: 'med1',
      title: 'Patient Consultation',
      difficulty: 'advanced',
      text: "Good afternoon, Mrs. Johnson. I've reviewed your test results, and I'd like to discuss them with you. Your blood work shows that your cholesterol levels have come down since your last visit, which is encouraging. However, your blood pressure readings are still slightly elevated. I'd like to recommend we continue with the current medication and also discuss some lifestyle adjustments that could help bring those numbers down further.",
      targetWPM: 120,
      tips: ['Clear and measured pace', 'Empathetic tone', 'Pause to allow understanding']
    }
  ],
  legal: [
    {
      id: 'leg1',
      title: 'Opening Statement',
      difficulty: 'advanced',
      text: "Your Honor, members of the jury, the evidence in this case will demonstrate beyond any reasonable doubt that the defendant acted with full knowledge and intent. Over the next three days, we will present testimony from four expert witnesses, forensic evidence from the scene, and documentary records that establish a clear timeline of events. We ask only that you listen carefully and follow the evidence where it leads.",
      targetWPM: 115,
      tips: ['Authoritative tone', 'Deliberate pausing', 'Command the room']
    }
  ],
  academic: [
    {
      id: 'acad1',
      title: 'Thesis Defense',
      difficulty: 'advanced',
      text: "Thank you, committee members. My research investigates the correlation between social media usage patterns and academic performance among undergraduate students. Using a mixed-methods approach combining quantitative survey data from over two thousand participants with qualitative interviews, I found that the relationship is more nuanced than previous studies have suggested. Rather than a simple negative correlation, my findings indicate that the type of social media engagement matters significantly more than the total time spent.",
      targetWPM: 125,
      tips: ['Precise vocabulary', 'Confident delivery', 'Structured argumentation']
    }
  ],
  sales: [
    {
      id: 'sal1',
      title: 'Product Demo Opening',
      difficulty: 'intermediate',
      text: "Thank you for taking the time to meet with me today. I know your team has been looking for a solution that can streamline your workflow without adding complexity. That's exactly what our platform was designed to do. In the next fifteen minutes, I'm going to show you three features that I believe will transform how your team handles project management. And the best part? Your team can be up and running within forty-eight hours.",
      targetWPM: 145,
      tips: ['Energetic but not pushy', 'Emphasize value propositions', 'Create urgency naturally']
    }
  ],
  speech: [
    {
      id: 'sp1',
      title: 'Inspirational Opening',
      difficulty: 'intermediate',
      text: "When I was twelve years old, my teacher told me I would never be a good public speaker. She said I was too quiet, too nervous, too unsure of myself. And you know what? She was right — at that moment, I was all of those things. But here's what she didn't account for: the human capacity for change. Standing before you today, I want to share three lessons about finding your voice that I wish someone had told that twelve-year-old kid.",
      targetWPM: 130,
      tips: ['Emotional storytelling', 'Dramatic pauses', 'Build to climax']
    }
  ]
};

export const languages = [
  { code: 'en-US', name: 'English (US)', flag: '🇺🇸' },
  { code: 'en-GB', name: 'English (UK)', flag: '🇬🇧' },
  { code: 'es-ES', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr-FR', name: 'French', flag: '🇫🇷' },
  { code: 'de-DE', name: 'German', flag: '🇩🇪' },
  { code: 'it-IT', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt-BR', name: 'Portuguese', flag: '🇧🇷' },
  { code: 'hi-IN', name: 'Hindi', flag: '🇮🇳' },
  { code: 'ja-JP', name: 'Japanese', flag: '🇯🇵' },
  { code: 'zh-CN', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ko-KR', name: 'Korean', flag: '🇰🇷' },
  { code: 'ar-SA', name: 'Arabic', flag: '🇸🇦' },
  { code: 'ru-RU', name: 'Russian', flag: '🇷🇺' },
  { code: 'nl-NL', name: 'Dutch', flag: '🇳🇱' },
  { code: 'sv-SE', name: 'Swedish', flag: '🇸🇪' },
  { code: 'tr-TR', name: 'Turkish', flag: '🇹🇷' }
];

export const achievements = [
  { id: 'first_session', name: 'First Words', icon: '🎙️', desc: 'Complete your first practice session', threshold: 1 },
  { id: 'streak_7', name: 'Week Warrior', icon: '🔥', desc: '7-day practice streak', threshold: 7 },
  { id: 'streak_30', name: 'Dedicated', icon: '💎', desc: '30-day practice streak', threshold: 30 },
  { id: 'clarity_90', name: 'Crystal Clear', icon: '✨', desc: 'Achieve 90%+ clarity score', threshold: 90 },
  { id: 'wpm_master', name: 'Natural Pace', icon: '⚡', desc: 'Maintain optimal WPM for 5 sessions', threshold: 5 },
  { id: 'filler_free', name: 'No Fillers', icon: '🎯', desc: 'Complete a session with zero fillers', threshold: 0 },
  { id: 'multilingual', name: 'Polyglot', icon: '🌍', desc: 'Practice in 3 different languages', threshold: 3 },
  { id: 'sessions_50', name: 'Committed', icon: '🏆', desc: 'Complete 50 practice sessions', threshold: 50 }
];
