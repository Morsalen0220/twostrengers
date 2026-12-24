(() => {
  const socket = io({
    transports: ['websocket', 'polling'],
    upgrade: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 600,
    reconnectionDelayMax: 3000
  });

  // --- Bilingual Dictionary (EN default / বাংলা) ---
  const I18N = {
    en: {
      quietZoneMsg: 'You are temporarily in the Quiet Zone due to rule violations or reports.',
      heroTitle: 'Meet someone new, one chat at a time.',
      heroSubtitle: 'Private 1-on-1 text conversations. No account required.',
      strangersOnline: 'online',
      startChatting: 'Start a conversation',
      check1: 'Instant & Anonymous',
      check2: 'Never Saved',
      check3: 'Safe & Moderated',
      cardFootnote: 'Conversations vanish the moment you disconnect. Strictly for adults 18+.',
      matchRegion: 'Match Region',
      regionBD: 'Bangladesh',
      regionGlobal: 'Worldwide',
      interestsLabel: 'Interests (Optional)',
      interestsHint: 'Enter to add',
      soundOn: 'Sound On',
      soundOff: 'Sound Off',
      communityGuidelines: 'Community Guidelines',
      privacyPolicy: 'Privacy Policy',
      termsOfUse: 'Terms of Use',
      report: 'Report',
      next: 'Next',
      confirmNext: 'Sure?',
      stop: 'Stop',
      lookingForStranger: 'Looking for someone to chat with...',
      searchingSub: 'Hang tight, matching you with a stranger now.',
      cancel: 'Cancel',
      strangerTyping: 'Stranger is typing...',
      rulesModalTitle: '18+ & Community Guidelines',
      rulesIntro: 'To keep Two Strangers safe and enjoyable for everyone, please follow these rules:',
      rule1: '<strong>18+ Only:</strong> You must be at least 18 years old to use this platform.',
      rule2: '<strong>Be Respectful:</strong> No harassment, hate speech, threats, or bullying.',
      rule3: '<strong>No Spam or Explicit Content:</strong> Sexual content, scams, and link spamming are prohibited.',
      rule4: '<strong>Protect Your Privacy:</strong> Never share passwords, phone numbers, or personal info with strangers.',
      rule5: '<strong>Quiet Zone:</strong> Repeated reports or filter violations result in a temporary Quiet Zone timeout.',
      agreeAndContinue: 'I am 18+ & I Agree',
      reportModalTitle: 'Report & Disconnect',
      reportDesc: 'Select a reason. This will immediately end your current chat.',
      reasonHarassment: 'Harassment or Hate Speech',
      reasonNSFW: 'Inappropriate / Sexual Content',
      reasonSpam: 'Spam or Scam Links',
      reasonUnderage: 'Underage User',
      submitReport: 'Report & Leave',
      statusSearching: 'Searching for a stranger...',
      statusConnected: 'Stranger connected',
      statusReconnecting: 'Reconnecting...',
      statusDisconnected: 'Stranger disconnected',
      matchedNotice: 'You are now chatting with a random stranger. Say hi!',
      matchedShared: 'You both like:',
      strangerLeft: 'Stranger has disconnected.',
      strangerRemoved: 'Stranger was removed for violating guidelines.',
      reportSent: 'Report submitted. You have been disconnected.',
      warnRateLimit: 'You are sending messages too fast. Please slow down.',
      warnProfanity: 'Warning: Your message was not sent because it contains restricted words. Please keep the chat respectful.',
      findNewStranger: 'Find New Stranger',
      inputPlaceholder: 'Type a message...',
      inputPlaceholderOff: 'Chat ended. Click Next to find someone new.',
      howTitle: 'How Anonymous Random Chat Works on Two Strangers',
      howDesc:
        'Looking for a fast, private Omegle text chat alternative? Two Strangers (TwoStrangers online) lets you talk to strangers 1-on-1 worldwide or in Bangladesh—free anonymous random chat with no registration, no login, and zero saved history.',
      step1Title: 'Pick Region & Interests',
      step1Desc: 'Open the top-right menu to choose Bangladesh or Worldwide and add optional tags.',
      step2Title: 'Confirm 18+ & Match',
      step2Desc: 'Click Start chatting. No account, no email, and no phone number needed.',
      step3Title: 'Chat Freely & Skip Anytime',
      step3Desc: 'Have a genuine conversation, press Esc to meet someone new, or report rule-breakers instantly.',
      faqTitle: 'Frequently Asked Questions',
      faq1Q: 'Is Two Strangers free and do I need to sign up?',
      faq1A: 'Yes, Two Strangers is 100% free. You never need to create an account, enter an email, or share your phone number.',
      faq2Q: 'Are my chat messages saved or logged?',
      faq2A: 'No. Conversations are completely ephemeral and are never stored in a database. When a chat ends, all messages vanish.',
      faq3Q: 'Can I chat in Bangla and match only with people from Bangladesh?',
      faq3A: 'Yes! Open the top-right preferences icon to choose Bangladesh or Worldwide, and toggle between English and বাংলা anytime.',
      faq4Q: 'How does the Quiet Zone safety system work?',
      faq4A: 'If a user repeatedly triggers our automated profanity/spam filter or receives multiple community reports, they are temporarily placed in the Quiet Zone cooldown.',
      faq5Q: 'Is Two Strangers a free Omegle text chat alternative?',
      faq5A: 'Yes! Two Strangers is a clean, fast, text-only Omegle alternative built for anonymous 1-on-1 random chat with strangers worldwide and in Bangladesh—no webcam, no account, and zero history.',
      faq6Q: 'How can I chat with random people online without registration?',
      faq6A: 'Just click Start a conversation on Two Strangers. You are paired instantly with a random stranger in seconds—no email, phone number, or signup needed.'
    },
    bn: {
      quietZoneMsg: 'নিয়ম ভঙ্গ বা রিপোর্টের কারণে আপনি সাময়িকভাবে Quiet Zone-এ আছেন।',
      heroTitle: 'নতুন কারো সাথে পরিচিত হোন, এক ক্লিকেই।',
      heroSubtitle: 'ব্যক্তিগত ১-অন-১ টেক্সট চ্যাট। কোনো অ্যাকাউন্ট লাগবে না।',
      strangersOnline: 'অনলাইন',
      startChatting: 'কথোপকথন শুরু করুন',
      check1: 'তাৎক্ষণিক ও বেনামী',
      check2: 'কখনো সেভ হয় না',
      check3: 'নিরাপদ ও মডারেটেড',
      cardFootnote: 'সংযোগ বিচ্ছিন্ন হলেই সব মেসেজ মুছে যায়। শুধুমাত্র ১৮+ বয়সীদের জন্য।',
      matchRegion: 'রিজিয়ন বেছে নিন',
      regionBD: 'বাংলাদেশ',
      regionGlobal: 'বিশ্বব্যাপী',
      interestsLabel: 'আগ্রহ / টপিক (ঐচ্ছিক)',
      interestsHint: 'যোগ করতে Enter',
      soundOn: 'সাউন্ড চালু',
      soundOff: 'সাউন্ড বন্ধ',
      communityGuidelines: 'কমিউনিটি গাইডলাইন',
      privacyPolicy: 'প্রাইভেসি পলিসি',
      termsOfUse: 'ব্যবহারের শর্তাবলী',
      report: 'রিপোর্ট',
      next: 'পরবর্তী',
      confirmNext: 'নিশ্চিত?',
      stop: 'বন্ধ করুন',
      lookingForStranger: 'অপরিচিত কাউকে খোঁজা হচ্ছে...',
      searchingSub: 'অপেক্ষা করুন, খুব শীঘ্রই সংযোগ হচ্ছে।',
      cancel: 'বাতিল',
      strangerTyping: 'অপরিচিত ব্যক্তি টাইপ করছেন...',
      rulesModalTitle: '১৮+ এবং কমিউনিটি গাইডলাইন',
      rulesIntro: 'Two Strangers সবার জন্য নিরাপদ রাখতে নিচের নিয়মগুলো মেনে চলুন:',
      rule1: '<strong>শুধুমাত্র ১৮+:</strong> এই প্ল্যাটফর্ম ব্যবহার করতে আপনার বয়স কমপক্ষে ১৮ হতে হবে।',
      rule2: '<strong>সম্মানজনক আচরণ:</strong> কোনো ধরনের হয়রানি, গালিগালাজ বা বিদ্বেষমূলক কথা বলা যাবে না।',
      rule3: '<strong>স্প্যাম বা অশ্লীলতা নিষিদ্ধ:</strong> অশ্লীল কনটেন্ট, স্ক্যাম বা স্প্যাম লিংক দেওয়া নিষিদ্ধ।',
      rule4: '<strong>নিজের গোপনীয়তা রক্ষা করুন:</strong> কখনো পাসওয়ার্ড, ফোন নম্বর বা ব্যক্তিগত তথ্য শেয়ার করবেন না।',
      rule5: '<strong>Quiet Zone:</strong> বারবার রিপোর্ট বা নিয়ম ভাঙলে সাময়িক Quiet Zone-এ পাঠানো হবে।',
      agreeAndContinue: 'আমার বয়স ১৮+ এবং আমি সম্মত',
      reportModalTitle: 'রিপোর্ট করুন এবং বিচ্ছিন্ন হোন',
      reportDesc: 'রিপোর্টের কারণ নির্বাচন করুন। এতে বর্তমান চ্যাটটি সাথে সাথে বন্ধ হয়ে যাবে।',
      reasonHarassment: 'হয়রানি বা অশালীন ভাষা',
      reasonNSFW: 'অশ্লীল / অনুপযুক্ত কনটেন্ট',
      reasonSpam: 'স্প্যাম বা স্ক্যাম লিংক',
      reasonUnderage: 'অপ্রাপ্তবয়স্ক ব্যবহারকারী',
      submitReport: 'রিপোর্ট ও বিদায়',
      statusSearching: 'অপরিচিত কাউকে খোঁজা হচ্ছে...',
      statusConnected: 'অপরিচিত ব্যক্তির সাথে যুক্ত',
      statusReconnecting: 'রিকানেক্ট হচ্ছে...',
      statusDisconnected: 'সংযোগ বিচ্ছিন্ন হয়েছে',
      matchedNotice: 'একজন অপরিচিত ব্যক্তির সাথে সংযোগ হয়েছে। হ্যালো বলুন!',
      matchedShared: 'আপনাদের কমন টপিক:',
      strangerLeft: 'অপরিচিত ব্যক্তি চ্যাট ছেড়ে চলে গেছেন।',
      strangerRemoved: 'নিয়ম ভঙ্গের কারণে অপরিচিত ব্যক্তিকে সরানো হয়েছে।',
      reportSent: 'রিপোর্ট জমা হয়েছে এবং চ্যাট বিচ্ছিন্ন করা হয়েছে।',
      warnRateLimit: 'আপনি খুব দ্রুত মেসেজ পাঠাচ্ছেন। একটু ধীরে লিখুন।',
      warnProfanity: 'সতর্কবার্তা: আপত্তিকর শব্দ থাকায় আপনার মেসেজটি পাঠানো হয়নি। অনুগ্রহ করে শালীন ভাষা ব্যবহার করুন।',
      findNewStranger: 'নতুন কাউকে খুঁজুন',
      inputPlaceholder: 'মেসেজ লিখুন...',
      inputPlaceholderOff: 'চ্যাট শেষ। নতুন কাউকে খুঁজতে "পরবর্তী" ক্লিক করুন।',
      howTitle: 'Two Strangers-এ অ্যানোনিমাস র‍্যান্ডম চ্যাট কীভাবে কাজ করে',
      howDesc:
        'নিরাপদ, দ্রুত এবং ফ্রি অ্যানোনিমাস চ্যাট খুঁজছেন? Two Strangers আপনাকে বাংলাদেশ বা বিশ্বের যেকোনো প্রান্তের মানুষের সাথে ইংরেজি বা বাংলায় ১-অন-১ যুক্ত করে।',
      step1Title: 'রিজিয়ন ও টপিক বেছে নিন',
      step1Desc: 'উপরের ডানদিকের মেনু থেকে বাংলাদেশ বা বিশ্বব্যাপী সিলেক্ট করুন এবং চাইলে ট্যাগ যোগ করুন।',
      step2Title: '১৮+ নিশ্চিত করে ম্যাচ করুন',
      step2Desc: 'চ্যাট শুরু করুন বাটনে ক্লিক করুন। কোনো অ্যাকাউন্ট, ইমেইল বা ফোন নম্বর লাগবে না।',
      step3Title: 'খোলামেলা কথা বলুন, যখন খুশি স্কিপ করুন',
      step3Desc: 'আড্ডা দিন, নতুন কারো সাথে কথা বলতে Esc চাপুন, অথবা নিয়ম ভাঙলে সাথে সাথে রিপোর্ট করুন।',
      faqTitle: 'সাধারণ জিজ্ঞাসা (FAQ)',
      faq1Q: 'Two Strangers কি ফ্রি এবং সাইন-আপ করতে হয়?',
      faq1A: 'হ্যাঁ, এটি ১০০% ফ্রি। কোনো অ্যাকাউন্ট, ইমেইল বা ফোন নম্বর ছাড়াই চ্যাট শুরু করতে পারবেন।',
      faq2Q: 'আমার চ্যাটের মেসেজ কি কোথাও সেভ হয়?',
      faq2A: 'না। চ্যাটগুলো সম্পূর্ণ ইফেমেরাল এবং কোনো ডেটাবেসে সেভ হয় না। চ্যাট শেষ হলেই মেসেজ মুছে যায়।',
      faq3Q: 'আমি কি বাংলায় এবং শুধু বাংলাদেশের মানুষের সাথে চ্যাট করতে পারব?',
      faq3A: 'হ্যাঁ! উপরের ডানদিকের মেনু থেকে "বাংলাদেশ" রিজিয়ন সিলেক্ট করুন এবং যেকোনো সময় বাংলা/ইংরেজি ভাষা পরিবর্তন করুন।',
      faq4Q: 'Quiet Zone নিরাপত্তা ব্যবস্থা কীভাবে কাজ করে?',
      faq4A: 'কেউ বারবার স্প্যাম/গালিগালাজ ফিল্টার ট্রিগার করলে বা একাধিক রিপোর্ট পেলে তাকে সাময়িক Quiet Zone টাইমআউটে পাঠানো হয়।',
      faq5Q: 'Two Strangers কি Omegle-এর ফ্রি টেক্সট চ্যাট বিকল্প?',
      faq5A: 'হ্যাঁ! এটি একটি দ্রুত, নিরাপদ এবং সম্পূর্ণ ফ্রি টেক্সট-অনলি Omegle বিকল্প—কোনো ক্যামেরা, লগইন বা চ্যাট হিস্ট্রি ছাড়াই বাংলাদেশ ও বিশ্বব্যাপী অপরিচিতদের সাথে চ্যাট করা যায়।',
      faq6Q: 'রেজিস্ট্রেশন ছাড়াই কীভাবে অপরিচিত মানুষের সাথে চ্যাট করব?',
      faq6A: 'শুধু Start a conversation বাটনে ক্লিক করুন—কোনো ইমেইল, ফোন নম্বর বা সাইন-আপ ছাড়াই কয়েক সেকেন্ডে একজন অপরিচিত ব্যক্তির সাথে যুক্ত হয়ে যাবেন।'
    }
  };

  const ICEBREAKERS = {
    en: [
      'Hey! How is your day going so far?',
      'Tea or coffee — which side are you on?',
      'What is the best movie or series you watched recently?',
      'If you could travel anywhere tomorrow, where would you go?',
      'Night owl or early bird?',
      'What song is stuck in your head right now?'
    ],
    bn: [
      'হ্যালো! দিনকাল কেমন যাচ্ছে?',
      'চা নাকি কফি — কোনটা বেশি পছন্দ?',
      'সম্প্রতি দেখা সবচেয়ে ভালো মুভি বা সিরিজ কোনটা?',
      'কালকে যেকোনো জায়গায় ঘুরতে যেতে পারলে কোথায় যেতেন?',
      'রাত জাগা মানুষ নাকি সকালের পাখি?',
      'বৃষ্টির দিনে খিচুড়ি নাকি ঝালমুড়ি?'
    ]
  };

  // --- App State (Default: English + Light Mode matching original) ---
  let lang = localStorage.getItem('ts_lang') || 'en';
  let theme = localStorage.getItem('ts_theme') || 'light';
  let soundEnabled = localStorage.getItem('ts_sound') !== 'false';
  let rulesAccepted = localStorage.getItem('ts_rules_v1') === 'true';

  let selectedRegion = 'global';
  let interests = [];
  let chatState = 'lobby';
  let currentRoomId = null;
  let partnerCountry = null;
  let sessionLog = [];
  let skipConfirmPending = false;
  let skipConfirmTimeout = null;
  let typingTimeout = null;
  let isCurrentlyTyping = false;
  let quietCountdownInterval = null;
  let pendingStartAfterRules = false;
  let reconnectSafetyTimer = null;

  // --- DOM Elements ---
  const el = {
    prefsToggle: document.getElementById('prefsToggle'),
    prefsPopover: document.getElementById('prefsPopover'),
    onlineCount: document.getElementById('onlineCount'),
    langToggle: document.getElementById('langToggle'),
    langLabel: document.getElementById('langLabel'),
    soundToggle: document.getElementById('soundToggle'),
    soundEmoji: document.getElementById('soundEmoji'),
    soundLabel: document.getElementById('soundLabel'),
    themeToggle: document.getElementById('themeToggle'),
    sunIcon: document.getElementById('sunIcon'),
    moonIcon: document.getElementById('moonIcon'),
    quietZoneBanner: document.getElementById('quietZoneBanner'),
    quietZoneTimer: document.getElementById('quietZoneTimer'),

    landingView: document.getElementById('landingView'),
    chatView: document.getElementById('chatView'),
    mobileTopPromo: document.getElementById('mobileTopPromo'),
    sharedNativeAd: document.getElementById('sharedNativeAd'),
    homeNativeAdMount: document.getElementById('homeNativeAdMount'),
    chatNativeAdMount: document.getElementById('chatNativeAdMount'),

    regionBtns: document.querySelectorAll('.seg-btn'),
    interestInput: document.getElementById('interestInput'),
    tagsList: document.getElementById('tagsList'),
    quickTags: document.querySelectorAll('.chip'),
    startChatBtn: document.getElementById('startChatBtn'),
    openRulesBtn: document.getElementById('openRulesBtn'),

    statusDot: document.getElementById('statusDot'),
    chatStatusTitle: document.getElementById('chatStatusTitle'),
    chatStatusSub: document.getElementById('chatStatusSub'),
    reportBtn: document.getElementById('reportBtn'),
    nextBtn: document.getElementById('nextBtn'),
    nextBtnText: document.getElementById('nextBtnText'),
    leaveBtn: document.getElementById('leaveBtn'),

    chatBody: document.getElementById('chatBody'),
    searchingState: document.getElementById('searchingState'),
    cancelSearchBtn: document.getElementById('cancelSearchBtn'),
    messagesList: document.getElementById('messagesList'),
    typingIndicator: document.getElementById('typingIndicator'),

    chatForm: document.getElementById('chatForm'),
    icebreakerBtn: document.getElementById('icebreakerBtn'),
    messageInput: document.getElementById('messageInput'),
    sendBtn: document.getElementById('sendBtn'),

    rulesModal: document.getElementById('rulesModal'),
    closeRulesBtn: document.getElementById('closeRulesBtn'),
    acceptRulesBtn: document.getElementById('acceptRulesBtn'),

    reportModal: document.getElementById('reportModal'),
    closeReportBtn: document.getElementById('closeReportBtn'),
    cancelReportBtn: document.getElementById('cancelReportBtn'),
    submitReportBtn: document.getElementById('submitReportBtn'),

    topFriendsBtn: document.getElementById('topFriendsBtn'),
    chatFriendsBtn: document.getElementById('chatFriendsBtn'),
    addFriendWrap: document.getElementById('addFriendWrap'),
    addFriendBtn: document.getElementById('addFriendBtn'),
    friendTooltip: document.getElementById('friendTooltip'),
    friendsModal: document.getElementById('friendsModal'),
    closeFriendsBtn: document.getElementById('closeFriendsBtn'),
    friendsCountText: document.getElementById('friendsCountText'),
    friendsListWrap: document.getElementById('friendsListWrap'),
    friendsEmptyState: document.getElementById('friendsEmptyState'),
    myBackupCode: document.getElementById('myBackupCode'),
    copyBackupCodeBtn: document.getElementById('copyBackupCodeBtn'),
    restoreCodeInput: document.getElementById('restoreCodeInput'),
    useBackupCodeBtn: document.getElementById('useBackupCodeBtn'),
    friendInviteToast: document.getElementById('friendInviteToast'),
    friendInviteText: document.getElementById('friendInviteText'),
    declineFriendInviteBtn: document.getElementById('declineFriendInviteBtn'),
    acceptFriendInviteBtn: document.getElementById('acceptFriendInviteBtn'),
    replyPreviewBar: document.getElementById('replyPreviewBar'),
    replyPreviewWho: document.getElementById('replyPreviewWho'),
    replyPreviewText: document.getElementById('replyPreviewText'),
    cancelReplyBtn: document.getElementById('cancelReplyBtn')
  };

  // --- Audio ---
  let audioCtx = null;
  function playTone(freq = 640, duration = 0.09) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Ignore autoplay blocks
    }
  }

  function t(key) {
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  }

  function applyLanguage() {
    document.documentElement.lang = lang;
    el.langLabel.textContent = lang === 'en' ? 'বাংলা' : 'English';
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      const val = t(key);
      if (val.includes('<strong>')) {
        node.innerHTML = val;
      } else {
        node.textContent = val;
      }
    });
    applySoundUI();
    updateDynamicStatusText();
    localStorage.setItem('ts_lang', lang);
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', theme);
    el.sunIcon.classList.toggle('hidden', theme === 'light');
    el.moonIcon.classList.toggle('hidden', theme === 'dark');
    localStorage.setItem('ts_theme', theme);
  }

  function applySoundUI() {
    el.soundEmoji.textContent = soundEnabled ? '🔔' : '🔕';
    el.soundLabel.textContent = soundEnabled ? t('soundOn') : t('soundOff');
    localStorage.setItem('ts_sound', String(soundEnabled));
  }

  function updateDynamicStatusText() {
    const regionText = selectedRegion === 'bd' ? t('regionBD') : t('regionGlobal');
    const countryName =
      typeof partnerCountry === 'string'
        ? partnerCountry
        : (partnerCountry && partnerCountry.name) || '';
    const baseSub =
      (chatState === 'connected' || chatState === 'reconnecting') && countryName
        ? countryName
        : regionText;
    el.chatStatusSub.textContent = interests.length
      ? `${baseSub} · ${interests.map((i) => '#' + i).join(' ')}`
      : baseSub;

    if (chatState === 'searching') {
      el.chatStatusTitle.textContent = t('statusSearching');
    } else if (chatState === 'connected') {
      el.chatStatusTitle.textContent = t('statusConnected');
      el.messageInput.placeholder = t('inputPlaceholder');
    } else if (chatState === 'reconnecting') {
      el.chatStatusTitle.textContent = t('statusReconnecting');
    } else if (chatState === 'disconnected') {
      el.chatStatusTitle.textContent = t('statusDisconnected');
      el.messageInput.placeholder = t('inputPlaceholderOff');
    }
    if (!skipConfirmPending) {
      el.nextBtnText.textContent = t('next');
    }
  }

  // --- Interests Tags ---
  function renderTags() {
    el.tagsList.innerHTML = '';
    interests.forEach((tag) => {
      const pill = document.createElement('span');
      pill.className = 'tag-pill';
      pill.textContent = `#${tag} `;
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.textContent = '×';
      rm.setAttribute('aria-label', `Remove ${tag}`);
      rm.addEventListener('click', () => {
        interests = interests.filter((i) => i !== tag);
        renderTags();
      });
      pill.appendChild(rm);
      el.tagsList.appendChild(pill);
    });
  }

  function addInterest(raw) {
    const clean = raw.trim().toLowerCase().replace(/^#+/, '').slice(0, 24);
    if (!clean || interests.includes(clean) || interests.length >= 5) return;
    interests.push(clean);
    renderTags();
  }

  // --- Chat Helpers ---
  function showView(view) {
    const isLobby = view === 'lobby';
    el.landingView.classList.toggle('hidden', !isLobby);
    el.chatView.classList.toggle('hidden', isLobby);
    if (el.chatNativeAdMount) {
      el.chatNativeAdMount.classList.toggle('hidden', isLobby);
    }
    if (el.mobileTopPromo) {
      el.mobileTopPromo.classList.toggle('hidden', isLobby);
    }
    if (el.sharedNativeAd) {
      const targetMount = isLobby ? el.homeNativeAdMount : el.chatNativeAdMount;
      if (targetMount && el.sharedNativeAd.parentElement !== targetMount) {
        targetMount.appendChild(el.sharedNativeAd);
      }
    }
    if (!isLobby) {
      el.prefsPopover.classList.add('hidden');
      el.prefsToggle.setAttribute('aria-expanded', 'false');
    }
  }

  function setChatInputEnabled(enabled) {
    el.messageInput.disabled = !enabled;
    el.sendBtn.disabled = !enabled;
    if (el.icebreakerBtn) el.icebreakerBtn.disabled = !enabled;
    el.reportBtn.disabled = !enabled;
    if (enabled) {
      el.messageInput.placeholder = t('inputPlaceholder');
      el.messageInput.focus();
    } else {
      el.messageInput.placeholder = t('inputPlaceholderOff');
    }
  }

  function clearMessages() {
    el.messagesList.innerHTML = '';
    el.typingIndicator.classList.add('hidden');
  }

  let scrollPending = false;
  function scrollToBottom() {
    if (scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(() => {
      scrollPending = false;
      el.chatBody.scrollTop = el.chatBody.scrollHeight;
    });
  }

  function formatTime(ts) {
    return new Date(ts || Date.now()).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  const MAX_DOM_MESSAGES = 200;
  function pruneOldMessages() {
    while (el.messagesList.children.length > MAX_DOM_MESSAGES) {
      el.messagesList.firstElementChild.remove();
    }
  }

  function appendSystemMessage(text, variant = '') {
    const div = document.createElement('div');
    div.className = `system-msg ${variant}`.trim();
    div.textContent = text;
    el.messagesList.appendChild(div);
    pruneOldMessages();
    scrollToBottom();
  }

  function markLastMyMessageSeen() {
    el.messagesList.querySelectorAll('.msg-seen').forEach((n) => n.remove());
    const myRows = el.messagesList.querySelectorAll('.msg-row.me');
    if (myRows.length > 0) {
      const last = myRows[myRows.length - 1];
      const seen = document.createElement('div');
      seen.className = 'msg-seen';
      seen.textContent = 'Seen';
      last.appendChild(seen);
    }
  }

  const BEST_REACTIONS = ['❤️', '😂', '😮', '👍'];
  let activeReply = null;
  let openPickerRow = null;
  let seenTimer = null;

  function closeAllPickers() {
    if (openPickerRow) {
      openPickerRow.classList.remove('actions-open');
      const old = openPickerRow.querySelector('.msg-picker-bar');
      if (old) old.remove();
      openPickerRow = null;
    }
  }

  document.addEventListener('click', (e) => {
    if (openPickerRow && !openPickerRow.contains(e.target)) {
      closeAllPickers();
    }
  });

  function clearReplyState() {
    activeReply = null;
    if (el.replyPreviewBar) el.replyPreviewBar.classList.add('hidden');
  }

  function startReplyTo(msgId, sender, text) {
    if (chatState !== 'connected') return;
    closeAllPickers();
    activeReply = { id: msgId, sender, text: String(text || '').slice(0, 140) };
    if (el.replyPreviewWho) {
      el.replyPreviewWho.textContent =
        sender === 'me'
          ? (lang === 'bn' ? 'নিজের মেসেজে রিপ্লাই' : 'Replying to You')
          : (lang === 'bn' ? 'অপরিচিতের মেসেজে রিপ্লাই' : 'Replying to Stranger');
    }
    if (el.replyPreviewText) el.replyPreviewText.textContent = activeReply.text;
    if (el.replyPreviewBar) el.replyPreviewBar.classList.remove('hidden');
    el.messageInput.focus();
  }

  if (el.cancelReplyBtn) {
    el.cancelReplyBtn.addEventListener('click', clearReplyState);
  }

  function updateMessageReactionsDOM(row) {
    if (!row) return;
    const bubble = row.querySelector('.msg-bubble');
    if (!bubble) return;
    const oldBadge = bubble.querySelector('.msg-reaction-badge');
    if (oldBadge) oldBadge.remove();

    const myReact = row.dataset.myReact || '';
    const partnerReact = row.dataset.partnerReact || '';
    const emojis = [myReact, partnerReact].filter(Boolean);

    if (emojis.length === 0) {
      row.classList.remove('has-reaction');
      return;
    }

    row.classList.add('has-reaction');
    const badge = document.createElement('button');
    badge.type = 'button';
    badge.className = 'msg-reaction-badge';
    badge.textContent = myReact && partnerReact && myReact === partnerReact ? `${myReact} 2` : emojis.join(' ');
    badge.title = 'Tap to react';
    badge.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePickerForRow(row, row.dataset.msgId, row.classList.contains('me') ? 'me' : 'stranger', row.dataset.msgText || '');
    });
    bubble.appendChild(badge);
  }

  function toggleReactionOnRow(row, msgId, emoji) {
    const current = row.dataset.myReact || '';
    const next = current === emoji ? '' : emoji;
    row.dataset.myReact = next;
    updateMessageReactionsDOM(row);
    closeAllPickers();
    if (chatState === 'connected' && msgId) {
      socket.emit('react_message', { msgId, emoji: next });
    }
  }

  function togglePickerForRow(row, msgId, sender, text) {
    if (chatState !== 'connected') return;
    if (openPickerRow === row) {
      closeAllPickers();
      return;
    }
    closeAllPickers();
    openPickerRow = row;
    row.classList.add('actions-open');

    const wrap = row.querySelector('.msg-bubble-wrap');
    if (!wrap) return;

    const bar = document.createElement('div');
    bar.className = 'msg-picker-bar';
    const currentMyReact = row.dataset.myReact || '';

    BEST_REACTIONS.forEach((emo) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `react-emoji-btn${currentMyReact === emo ? ' active' : ''}`;
      b.textContent = emo;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleReactionOnRow(row, msgId, emo);
      });
      bar.appendChild(b);
    });

    const div = document.createElement('span');
    div.className = 'picker-divider';
    bar.appendChild(div);

    const repBtn = document.createElement('button');
    repBtn.type = 'button';
    repBtn.className = 'picker-reply-btn';
    repBtn.textContent = lang === 'bn' ? '↩ রিপ্লাই' : '↩ Reply';
    repBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      startReplyTo(msgId, sender, text);
    });
    bar.appendChild(repBtn);

    wrap.appendChild(bar);

    if (el.chatBody) {
      const bodyRect = el.chatBody.getBoundingClientRect();
      const barRect = bar.getBoundingClientRect();
      if (barRect.top < bodyRect.top + 6) {
        bar.classList.add('picker-below');
      }
      if (barRect.left < bodyRect.left + 4) {
        bar.style.left = '0px';
        bar.style.right = 'auto';
      } else if (barRect.right > bodyRect.right - 4) {
        bar.style.right = '0px';
        bar.style.left = 'auto';
      }
    }
  }

  function appendMessage(sender, text, timestamp, msgId = null, replyTo = null) {
    const finalId = msgId || `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    sessionLog.push({ sender, text, time: formatTime(timestamp) });

    const row = document.createElement('div');
    row.className = `msg-row ${sender}`;
    row.dataset.msgId = finalId;
    row.dataset.msgText = text;

    const wrap = document.createElement('div');
    wrap.className = 'msg-bubble-wrap';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';

    if (replyTo && replyTo.text) {
      const q = document.createElement('div');
      q.className = 'msg-quote';
      const qWho = document.createElement('div');
      qWho.className = 'msg-quote-who';
      qWho.textContent =
        replyTo.sender === 'me'
          ? (lang === 'bn' ? 'আপনি' : 'You')
          : (lang === 'bn' ? 'অপরিচিত' : 'Stranger');
      const qTxt = document.createElement('div');
      qTxt.className = 'msg-quote-text';
      qTxt.textContent = replyTo.text;
      q.appendChild(qWho);
      q.appendChild(qTxt);
      q.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!replyTo.id) return;
        const target = el.messagesList.querySelector(`[data-msg-id="${CSS.escape(replyTo.id)}"]`);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          target.classList.add('flash-highlight');
          setTimeout(() => target.classList.remove('flash-highlight'), 1100);
        }
      });
      bubble.appendChild(q);
    }

    const txtNode = document.createElement('div');
    txtNode.textContent = text;
    bubble.appendChild(txtNode);

    const hoverActions = document.createElement('div');
    hoverActions.className = 'msg-hover-actions';

    const reactTrigger = document.createElement('button');
    reactTrigger.type = 'button';
    reactTrigger.className = 'msg-mini-btn';
    reactTrigger.title = 'React';
    reactTrigger.textContent = '☺';
    reactTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePickerForRow(row, finalId, sender, text);
    });

    const replyTrigger = document.createElement('button');
    replyTrigger.type = 'button';
    replyTrigger.className = 'msg-mini-btn';
    replyTrigger.title = 'Reply';
    replyTrigger.textContent = '↩';
    replyTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      startReplyTo(finalId, sender, text);
    });

    hoverActions.appendChild(reactTrigger);
    hoverActions.appendChild(replyTrigger);

    let pressTimer = null;
    let touchStartX = 0;
    let touchStartY = 0;
    let swiped = false;

    bubble.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      swiped = false;
      pressTimer = setTimeout(() => {
        togglePickerForRow(row, finalId, sender, text);
      }, 320);
    }, { passive: true });

    bubble.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touchStartX;
      const dy = Math.abs(e.touches[0].clientY - touchStartY);
      if (Math.abs(dx) > 10 || dy > 10) clearTimeout(pressTimer);
      if (dx > 48 && dy < 30 && !swiped) {
        swiped = true;
        startReplyTo(finalId, sender, text);
      }
    }, { passive: true });

    bubble.addEventListener('touchend', () => clearTimeout(pressTimer), { passive: true });
    bubble.addEventListener('touchcancel', () => clearTimeout(pressTimer), { passive: true });
    bubble.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      startReplyTo(finalId, sender, text);
    });

    wrap.appendChild(bubble);
    wrap.appendChild(hoverActions);

    const time = document.createElement('div');
    time.className = 'msg-time';
    time.textContent = formatTime(timestamp);

    row.appendChild(wrap);
    row.appendChild(time);
    el.messagesList.appendChild(row);
    pruneOldMessages();
    if (sender === 'stranger') {
      markLastMyMessageSeen();
    } else if (sender === 'me' && chatState === 'connected') {
      clearTimeout(seenTimer);
      seenTimer = setTimeout(() => {
        if (chatState === 'connected') markLastMyMessageSeen();
      }, 1100);
    }
    scrollToBottom();
    if (typeof maybeUnlockFriends === 'function') maybeUnlockFriends();
    return row;
  }

  function saveChatToDevice() {
    if (!sessionLog.length) return;
    const lines = sessionLog.map((m) => `[${m.time}] ${m.sender === 'me' ? 'You' : 'Stranger'}: ${m.text}`);
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `twostrengers-chat-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  function appendDisconnectedCTA() {
    const card = document.createElement('div');
    card.className = 'chat-over-card';

    const title = document.createElement('h4');
    title.textContent = 'Chat over';
    card.appendChild(title);

    const actions = document.createElement('div');
    actions.className = 'chat-over-actions';

    const homeBtn = document.createElement('button');
    homeBtn.type = 'button';
    homeBtn.className = 'btn-secondary';
    homeBtn.textContent = 'Home';
    homeBtn.addEventListener('click', () => returnToLobby());

    const newBtn = document.createElement('button');
    newBtn.type = 'button';
    newBtn.className = 'btn-primary';
    newBtn.textContent = t('findNewStranger');
    newBtn.addEventListener('click', () => startSearching());

    actions.appendChild(homeBtn);
    actions.appendChild(newBtn);
    card.appendChild(actions);

    if (sessionLog.length > 0) {
      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn-save-wide';
      saveBtn.textContent = 'Save chat on this device';
      saveBtn.addEventListener('click', saveChatToDevice);
      card.appendChild(saveBtn);
    }

    el.messagesList.appendChild(card);
    scrollToBottom();
  }

  function resetSkipConfirm() {
    skipConfirmPending = false;
    clearTimeout(skipConfirmTimeout);
    el.nextBtn.classList.remove('confirm-skip');
    el.nextBtnText.textContent = t('next');
  }

  function startSearching() {
    if (el.interestInput.value.trim()) {
      addInterest(el.interestInput.value);
      el.interestInput.value = '';
    }
    if (!rulesAccepted) {
      pendingStartAfterRules = true;
      el.rulesModal.classList.remove('hidden');
      return;
    }

    resetSkipConfirm();
    clearReconnectSafetyTimer();
    clearReplyState();
    closeAllPickers();
    clearMessages();
    currentRoomId = null;
    partnerCountry = null;
    sessionLog = [];
    if (typeof resetFriendUIForNewChat === 'function') resetFriendUIForNewChat();
    chatState = 'searching';
    showView('chat');

    el.searchingState.classList.remove('hidden');
    el.messagesList.classList.add('hidden');
    el.statusDot.className = 'status-indicator';
    setChatInputEnabled(false);
    updateDynamicStatusText();

    socket.emit('find_stranger', {
      region: selectedRegion,
      interests
    });
  }

  function returnToLobby() {
    resetSkipConfirm();
    clearReconnectSafetyTimer();
    clearReplyState();
    closeAllPickers();
    socket.emit('leave_chat');
    currentRoomId = null;
    partnerCountry = null;
    sessionLog = [];
    if (typeof resetFriendUIForNewChat === 'function') resetFriendUIForNewChat();
    chatState = 'lobby';
    showView('lobby');
  }

  function handleNextClick() {
    if (chatState === 'searching') return;
    if (chatState === 'connected' && !skipConfirmPending) {
      skipConfirmPending = true;
      el.nextBtn.classList.add('confirm-skip');
      el.nextBtnText.textContent = t('confirmNext');
      skipConfirmTimeout = setTimeout(resetSkipConfirm, 3000);
      return;
    }
    startSearching();
  }

  function startQuietZoneCountdown(ms) {
    clearInterval(quietCountdownInterval);
    let endAt = Date.now() + ms;
    el.quietZoneBanner.classList.remove('hidden');

    const tick = () => {
      const left = Math.max(0, endAt - Date.now());
      if (left <= 0) {
        clearInterval(quietCountdownInterval);
        el.quietZoneBanner.classList.add('hidden');
        return;
      }
      const totalSec = Math.ceil(left / 1000);
      const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
      const secs = String(totalSec % 60).padStart(2, '0');
      el.quietZoneTimer.textContent = `${mins}:${secs}`;
    };

    tick();
    quietCountdownInterval = setInterval(tick, 1000);
  }

  // --- Socket Events ---
  function clearReconnectSafetyTimer() {
    if (reconnectSafetyTimer) {
      clearTimeout(reconnectSafetyTimer);
      reconnectSafetyTimer = null;
    }
  }

  function finishAsPartnerDisconnected(reason = 'stranger_left') {
    clearReconnectSafetyTimer();
    chatState = 'disconnected';
    currentRoomId = null;
    partnerCountry = null;
    clearReplyState();
    closeAllPickers();
    resetSkipConfirm();
    el.typingIndicator.classList.add('hidden');
    el.statusDot.className = 'status-indicator disconnected';
    setChatInputEnabled(false);
    if (typeof resetFriendUIForNewChat === 'function') resetFriendUIForNewChat();
    updateDynamicStatusText();

    const msg = reason === 'stranger_removed' ? t('strangerRemoved') : t('strangerLeft');
    appendSystemMessage(msg, 'warn');
    appendDisconnectedCTA();
    playTone(320, 0.14);
  }

  function enterReconnectingState() {
    chatState = 'reconnecting';
    setChatInputEnabled(false);
    el.typingIndicator.classList.add('hidden');
    el.statusDot.className = 'status-indicator';
    el.chatStatusTitle.textContent = t('statusReconnecting');
    clearReconnectSafetyTimer();
    reconnectSafetyTimer = setTimeout(() => {
      if (chatState === 'reconnecting') {
        finishAsPartnerDisconnected('stranger_left');
      }
    }, 13000);
  }

  socket.on('disconnect', () => {
    if (chatState === 'connected' || chatState === 'reconnecting') {
      enterReconnectingState();
    } else if (chatState === 'searching') {
      setChatInputEnabled(false);
      el.statusDot.className = 'status-indicator';
      el.chatStatusTitle.textContent = t('statusReconnecting');
    }
  });

  socket.on('connect', () => {
    if (typeof registerMyClientId === 'function') registerMyClientId();
    if (chatState === 'reconnecting' && currentRoomId) {
      socket.emit('resume_room', { roomId: currentRoomId });
    } else if (chatState === 'searching') {
      socket.emit('find_stranger', { region: selectedRegion, interests });
    }
  });

  socket.on('partner_reconnecting', () => {
    if (chatState !== 'connected') return;
    enterReconnectingState();
  });

  socket.on('room_resumed', (data = {}) => {
    clearReconnectSafetyTimer();
    if (data.roomId) currentRoomId = data.roomId;
    if (data.partnerCountry) partnerCountry = data.partnerCountry;
    chatState = 'connected';
    el.searchingState.classList.add('hidden');
    el.messagesList.classList.remove('hidden');
    el.statusDot.className = 'status-indicator connected';
    setChatInputEnabled(true);
    updateDynamicStatusText();
    appendSystemMessage(lang === 'bn' ? '✓ আবার কানেক্ট হয়েছে' : '✓ Reconnected! You can keep chatting.', 'accent');
  });

  // --- Smooth Counting Animation for Online Number (0ms instant paint, zero "—" wait) ---
  let displayedOnlineVal = null;
  let countAnimFrame = null;

  // Immediately hydrate from last known server value (or instant baseline on first visit)
  const cachedOnline = parseInt(localStorage.getItem('ts_last_online') || '', 10);
  if (cachedOnline >= 9100 && cachedOnline <= 25000) {
    displayedOnlineVal = cachedOnline;
    el.onlineCount.textContent = cachedOnline.toLocaleString();
  } else {
    const initialInstant = 10200 + Math.floor(Math.random() * 900);
    displayedOnlineVal = initialInstant;
    el.onlineCount.textContent = initialInstant.toLocaleString();
  }

  function animateOnlineCount(target) {
    if (typeof target !== 'number' || Number.isNaN(target)) return;
    localStorage.setItem('ts_last_online', String(target));

    if (displayedOnlineVal === null) {
      displayedOnlineVal = target;
      el.onlineCount.textContent = target.toLocaleString();
      return;
    }
    if (displayedOnlineVal === target) return;

    cancelAnimationFrame(countAnimFrame);
    const startVal = displayedOnlineVal;
    const diff = target - startVal;
    const duration = Math.min(1800, Math.max(550, Math.abs(diff) * 5));
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // Ease-out cubic for natural slow-down at the end
      const eased = 1 - Math.pow(1 - progress, 3);
      displayedOnlineVal = Math.round(startVal + diff * eased);
      el.onlineCount.textContent = displayedOnlineVal.toLocaleString();
      if (progress < 1) {
        countAnimFrame = requestAnimationFrame(step);
      } else {
        displayedOnlineVal = target;
        el.onlineCount.textContent = target.toLocaleString();
      }
    };

    countAnimFrame = requestAnimationFrame(step);
  }

  socket.on('stats', (data) => {
    if (data && typeof data.online === 'number') {
      animateOnlineCount(data.online);
    }
  });

  socket.on('searching', () => {
    chatState = 'searching';
    el.searchingState.classList.remove('hidden');
    el.messagesList.classList.add('hidden');
    updateDynamicStatusText();
  });

  socket.on('matched', (data = {}) => {
    clearReconnectSafetyTimer();
    chatState = 'connected';
    currentRoomId = data.roomId || null;
    partnerCountry = data.partnerCountry || null;
    sessionLog = [];
    resetSkipConfirm();
    clearReconnectSafetyTimer();
    clearReplyState();
    closeAllPickers();
    clearMessages();
    if (typeof resetFriendUIForNewChat === 'function') resetFriendUIForNewChat();

    el.searchingState.classList.add('hidden');
    el.messagesList.classList.remove('hidden');
    el.statusDot.className = 'status-indicator connected';
    setChatInputEnabled(true);
    updateDynamicStatusText();

    appendSystemMessage(
      data.directFriend ? 'Connected with your friend!' : t('matchedNotice'),
      'accent'
    );
    if (data && Array.isArray(data.sharedInterests) && data.sharedInterests.length > 0) {
      appendSystemMessage(`${t('matchedShared')} ${data.sharedInterests.map((s) => '#' + s).join(', ')}`, 'accent');
    }
    playTone(740, 0.12);
  });

  socket.on('receive_message', (data) => {
    if (chatState !== 'connected') return;
    el.typingIndicator.classList.add('hidden');
    appendMessage('stranger', data.text, data.timestamp, data.id || null, data.replyTo || null);
    playTone(540, 0.08);
  });

  socket.on('message_reaction', (data = {}) => {
    if (chatState !== 'connected' || !data.msgId) return;
    const row = el.messagesList.querySelector(`[data-msg-id="${CSS.escape(data.msgId)}"]`);
    if (!row) return;
    row.dataset.partnerReact = data.emoji || '';
    updateMessageReactionsDOM(row);
    if (data.emoji) playTone(680, 0.06);
  });

  socket.on('message_ack', () => {
    // Message already rendered optimistically at 0ms latency
  });

  socket.on('partner_typing', (isTyping) => {
    if (chatState !== 'connected') return;
    el.typingIndicator.classList.toggle('hidden', !isTyping);
    if (isTyping) scrollToBottom();
  });

  socket.on('partner_disconnected', (data = {}) => {
    if (chatState !== 'connected' && chatState !== 'reconnecting') return;
    finishAsPartnerDisconnected(data.reason);
  });

  socket.on('admin_announcement', (data = {}) => {
    if (!data || !data.message) return;
    if (chatState === 'connected' || chatState === 'reconnecting' || chatState === 'disconnected') {
      appendSystemMessage(`📢 Notice: ${data.message}`, 'accent');
    }
  });

  socket.on('system_warning', (data = {}) => {
    if (data.clientMsgId) {
      const blockedEl = el.messagesList.querySelector(`[data-msg-id="${data.clientMsgId}"]`);
      if (blockedEl) blockedEl.remove();
    }
    if (data.code === 'rate_limit') {
      appendSystemMessage(t('warnRateLimit'), 'warn');
    } else if (data.code === 'profanity') {
      appendSystemMessage(t('warnProfanity'), 'warn');
    }
  });

  socket.on('report_confirmed', () => {
    chatState = 'disconnected';
    el.typingIndicator.classList.add('hidden');
    el.statusDot.className = 'status-indicator disconnected';
    setChatInputEnabled(false);
    updateDynamicStatusText();
    appendSystemMessage(t('reportSent'), 'warn');
    appendDisconnectedCTA();
  });

  socket.on('quiet_zone', (data = {}) => {
    const remaining = data.remainingMs || 300000;
    startQuietZoneCountdown(remaining);
    if (chatState !== 'lobby') {
      chatState = 'lobby';
      showView('lobby');
    }
  });

  // --- UI Event Listeners ---
  el.prefsToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = el.prefsPopover.classList.toggle('hidden');
    el.prefsToggle.setAttribute('aria-expanded', String(!isHidden));
  });

  document.addEventListener('click', (e) => {
    if (!el.prefsPopover.contains(e.target) && !el.prefsToggle.contains(e.target)) {
      el.prefsPopover.classList.add('hidden');
      el.prefsToggle.setAttribute('aria-expanded', 'false');
    }
  });

  el.langToggle.addEventListener('click', () => {
    lang = lang === 'en' ? 'bn' : 'en';
    applyLanguage();
  });

  el.themeToggle.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();
  });

  el.soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    applySoundUI();
    if (soundEnabled) playTone(660, 0.08);
  });

  el.regionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      el.regionBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedRegion = btn.getAttribute('data-region');
      updateDynamicStatusText();
    });
  });

  el.interestInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addInterest(el.interestInput.value);
      el.interestInput.value = '';
    } else if (e.key === 'Backspace' && !el.interestInput.value && interests.length) {
      interests.pop();
      renderTags();
    }
  });

  el.quickTags.forEach((chip) => {
    chip.addEventListener('click', () => {
      addInterest(chip.getAttribute('data-tag'));
    });
  });

  el.startChatBtn.addEventListener('click', startSearching);

  el.cancelSearchBtn.addEventListener('click', () => {
    socket.emit('cancel_search');
    chatState = 'lobby';
    showView('lobby');
  });

  el.nextBtn.addEventListener('click', handleNextClick);
  el.leaveBtn.addEventListener('click', returnToLobby);

  let msgSeq = 0;
  function resizeComposer() {
    el.messageInput.style.height = 'auto';
    const nextH = Math.min(el.messageInput.scrollHeight, 120);
    el.messageInput.style.height = nextH + 'px';
    el.messageInput.classList.toggle('has-scroll', el.messageInput.scrollHeight > 120);
  }

  el.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (chatState !== 'connected') return;
    const text = el.messageInput.value.trim();
    if (!text) return;

    // 0ms optimistic render for instant feel
    const clientMsgId = `m_${Date.now()}_${++msgSeq}`;
    const replyPayload = activeReply ? { ...activeReply } : null;
    appendMessage('me', text, Date.now(), clientMsgId, replyPayload);

    socket.emit('send_message', { text, clientMsgId, replyTo: replyPayload });
    clearReplyState();
    el.messageInput.value = '';
    resizeComposer();

    if (isCurrentlyTyping) {
      isCurrentlyTyping = false;
      socket.emit('typing', false);
    }
  });

  el.messageInput.addEventListener('input', () => {
    resizeComposer();

    if (chatState !== 'connected') return;
    if (!isCurrentlyTyping) {
      isCurrentlyTyping = true;
      socket.emit('typing', true);
    }
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      isCurrentlyTyping = false;
      socket.emit('typing', false);
    }, 1400);
  });

  el.messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      el.chatForm.requestSubmit();
    }
  });

  if (el.icebreakerBtn) {
    el.icebreakerBtn.addEventListener('click', () => {
      if (chatState !== 'connected') return;
      const pool = ICEBREAKERS[lang] || ICEBREAKERS.en;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      el.messageInput.value = pick;
      el.messageInput.focus();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (activeReply) {
        clearReplyState();
        return;
      }
      if (el.friendsModal && !el.friendsModal.classList.contains('hidden')) {
        el.friendsModal.classList.add('hidden');
        return;
      }
      if (!el.rulesModal.classList.contains('hidden')) {
        el.rulesModal.classList.add('hidden');
        return;
      }
      if (!el.reportModal.classList.contains('hidden')) {
        el.reportModal.classList.add('hidden');
        return;
      }
      if (!el.prefsPopover.classList.contains('hidden')) {
        el.prefsPopover.classList.add('hidden');
        return;
      }
      if (chatState === 'connected' || chatState === 'disconnected') {
        handleNextClick();
      }
    }
  });

  el.openRulesBtn.addEventListener('click', () => {
    pendingStartAfterRules = false;
    el.rulesModal.classList.remove('hidden');
  });

  el.closeRulesBtn.addEventListener('click', () => {
    pendingStartAfterRules = false;
    el.rulesModal.classList.add('hidden');
  });

  el.acceptRulesBtn.addEventListener('click', () => {
    rulesAccepted = true;
    localStorage.setItem('ts_rules_v1', 'true');
    el.rulesModal.classList.add('hidden');
    if (pendingStartAfterRules) {
      pendingStartAfterRules = false;
      startSearching();
    }
  });

  el.reportBtn.addEventListener('click', () => {
    if (chatState !== 'connected') return;
    el.reportModal.classList.remove('hidden');
  });

  const closeReport = () => el.reportModal.classList.add('hidden');
  el.closeReportBtn.addEventListener('click', closeReport);
  el.cancelReportBtn.addEventListener('click', closeReport);

  el.submitReportBtn.addEventListener('click', () => {
    const selected = document.querySelector('input[name="reportReason"]:checked');
    const reason = selected ? selected.value : 'other';
    socket.emit('report_stranger', { reason });
    closeReport();
  });

  // =========================================================================
  // REAL-TIME FRIENDS SYSTEM (1-message unlock + Backup Code + Direct Invite)
  // =========================================================================
  function generateBackupCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const part = () =>
      Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `${part()}-${part()}-${part()}-${part()}`;
  }

  let myClientId = localStorage.getItem('ts_online_backup_code');
  if (!myClientId || myClientId.length < 10) {
    myClientId = generateBackupCode();
    localStorage.setItem('ts_online_backup_code', myClientId);
  }

  let friendsList = [];
  try {
    friendsList = JSON.parse(localStorage.getItem('ts_online_friends') || '[]');
    if (!Array.isArray(friendsList)) friendsList = [];
  } catch {
    friendsList = [];
  }

  let onlineFriendsMap = {};
  let friendRequestSentInRoom = false;
  let friendUnlockedInRoom = false;
  let pendingDirectInviteFrom = null;

  function saveFriendsList() {
    localStorage.setItem('ts_online_friends', JSON.stringify(friendsList));
  }

  function registerMyClientId() {
    socket.emit('register_client', { clientId: myClientId });
  }

  function resetFriendUIForNewChat() {
    friendRequestSentInRoom = false;
    friendUnlockedInRoom = false;
    if (el.addFriendWrap) el.addFriendWrap.classList.add('hidden');
    if (el.friendTooltip) el.friendTooltip.classList.add('hidden');
    if (el.addFriendBtn) el.addFriendBtn.disabled = false;
  }

  function maybeUnlockFriends() {
    if (chatState !== 'connected' || friendUnlockedInRoom) return;
    if (sessionLog.length >= 3) {
      friendUnlockedInRoom = true;
      if (el.addFriendWrap) el.addFriendWrap.classList.remove('hidden');
      if (el.friendTooltip) {
        el.friendTooltip.classList.remove('hidden');
        setTimeout(() => {
          if (el.friendTooltip) el.friendTooltip.classList.add('hidden');
        }, 6500);
      }
    }
  }

  function renderFriendsModal() {
    if (!el.myBackupCode) return;
    el.myBackupCode.textContent = myClientId;
    if (el.friendsCountText) {
      el.friendsCountText.textContent = `${friendsList.length} ${friendsList.length === 1 ? 'friend' : 'friends'}`;
    }
    if (!el.friendsListWrap || !el.friendsEmptyState) return;

    if (friendsList.length === 0) {
      el.friendsListWrap.innerHTML = '';
      el.friendsEmptyState.classList.remove('hidden');
      return;
    }

    el.friendsEmptyState.classList.add('hidden');
    el.friendsListWrap.innerHTML = '';
    friendsList.forEach((f) => {
      const isOnline = Boolean(onlineFriendsMap[f.id]);
      const item = document.createElement('div');
      item.className = 'friend-item';

      const left = document.createElement('div');
      left.className = 'friend-item-left';
      const dot = document.createElement('span');
      dot.className = `friend-online-dot ${isOnline ? 'online' : ''}`;
      const info = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'friend-name';
      name.textContent = f.name || 'Friend';
      const sub = document.createElement('div');
      sub.className = 'friend-sub';
      sub.textContent = isOnline ? 'Online now' : 'Offline';
      info.appendChild(name);
      info.appendChild(sub);
      left.appendChild(dot);
      left.appendChild(info);

      const actions = document.createElement('div');
      actions.className = 'friend-item-actions';

      const chatBtn = document.createElement('button');
      chatBtn.type = 'button';
      chatBtn.className = 'btn-friend-chat';
      chatBtn.textContent = 'Chat';
      chatBtn.disabled = !isOnline;
      chatBtn.addEventListener('click', () => {
        socket.emit('friend_direct_invite', { targetClientId: f.id });
        chatBtn.textContent = 'Invited...';
        chatBtn.disabled = true;
        setTimeout(() => {
          chatBtn.textContent = 'Chat';
          chatBtn.disabled = !onlineFriendsMap[f.id];
        }, 4000);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-friend-remove';
      delBtn.textContent = '✕';
      delBtn.title = 'Remove friend';
      delBtn.addEventListener('click', () => {
        friendsList = friendsList.filter((x) => x.id !== f.id);
        saveFriendsList();
        renderFriendsModal();
      });

      actions.appendChild(chatBtn);
      actions.appendChild(delBtn);
      item.appendChild(left);
      item.appendChild(actions);
      el.friendsListWrap.appendChild(item);
    });
  }

  function openFriendsModal() {
    if (!el.friendsModal) return;
    el.friendsModal.classList.remove('hidden');
    renderFriendsModal();
    if (friendsList.length > 0) {
      socket.emit('check_friends_online', { ids: friendsList.map((f) => f.id) });
    }
  }

  if (el.topFriendsBtn) el.topFriendsBtn.addEventListener('click', openFriendsModal);
  if (el.chatFriendsBtn) el.chatFriendsBtn.addEventListener('click', openFriendsModal);

  if (el.closeFriendsBtn) {
    el.closeFriendsBtn.addEventListener('click', () => {
      el.friendsModal.classList.add('hidden');
    });
  }

  if (el.friendsModal) {
    el.friendsModal.addEventListener('click', (e) => {
      if (e.target === el.friendsModal) el.friendsModal.classList.add('hidden');
    });
  }

  if (el.addFriendBtn) {
    el.addFriendBtn.addEventListener('click', () => {
      if (chatState !== 'connected' || friendRequestSentInRoom) return;
      friendRequestSentInRoom = true;
      el.addFriendBtn.disabled = true;
      if (el.friendTooltip) el.friendTooltip.classList.add('hidden');
      socket.emit('friend_request');
      appendSystemMessage('Friend request sent! Waiting for stranger to accept...', 'accent');
    });
  }

  if (el.copyBackupCodeBtn) {
    el.copyBackupCodeBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(myClientId);
        el.copyBackupCodeBtn.textContent = 'Copied!';
        setTimeout(() => {
          el.copyBackupCodeBtn.textContent = 'Copy code';
        }, 2000);
      } catch {
        // Ignore clipboard errors
      }
    });
  }

  if (el.useBackupCodeBtn && el.restoreCodeInput) {
    el.useBackupCodeBtn.addEventListener('click', () => {
      const code = el.restoreCodeInput.value.trim().toUpperCase();
      if (code.length < 8) return;
      myClientId = code;
      localStorage.setItem('ts_online_backup_code', myClientId);
      registerMyClientId();
      el.restoreCodeInput.value = '';
      renderFriendsModal();
      el.useBackupCodeBtn.textContent = 'Saved!';
      setTimeout(() => {
        el.useBackupCodeBtn.textContent = 'Use code';
      }, 2000);
    });
  }

  socket.on('friends_online_status', (statusMap = {}) => {
    onlineFriendsMap = statusMap || {};
    if (el.friendsModal && !el.friendsModal.classList.contains('hidden')) {
      renderFriendsModal();
    }
  });

  socket.on('friend_request_received', () => {
    if (chatState !== 'connected') return;
    const card = document.createElement('div');
    card.className = 'friend-req-card';
    card.innerHTML = `
      <div class="frc-title">👤+ Stranger wants to add you as a friend</div>
      <div class="frc-desc">Accept to save each other in your Friends list and chat again anytime.</div>
      <div class="frc-actions">
        <button type="button" class="btn-secondary frc-decline">Decline</button>
        <button type="button" class="btn-primary frc-accept">Accept</button>
      </div>
    `;
    const acceptBtn = card.querySelector('.frc-accept');
    const declineBtn = card.querySelector('.frc-decline');
    acceptBtn.addEventListener('click', () => {
      socket.emit('friend_request_accept');
      card.remove();
    });
    declineBtn.addEventListener('click', () => {
      socket.emit('friend_request_decline');
      card.remove();
    });
    el.messagesList.appendChild(card);
    scrollToBottom();
    playTone(720, 0.1);
  });

  socket.on('friend_added', (data = {}) => {
    if (!data.friendId) return;
    if (!friendsList.some((f) => f.id === data.friendId)) {
      const label = data.country && data.country.name
        ? `Friend (${data.country.name})`
        : `Friend #${friendsList.length + 1}`;
      friendsList.unshift({ id: data.friendId, name: label, addedAt: Date.now() });
      saveFriendsList();
    }
    friendRequestSentInRoom = true;
    if (el.addFriendBtn) el.addFriendBtn.disabled = true;
    appendSystemMessage('You are now friends! Open Friends anytime to chat again.', 'accent');
    playTone(820, 0.12);
  });

  socket.on('friend_request_declined', () => {
    friendRequestSentInRoom = false;
    if (el.addFriendBtn) el.addFriendBtn.disabled = false;
    appendSystemMessage('Stranger declined the friend request.', 'warn');
  });

  socket.on('friend_direct_invite_received', (data = {}) => {
    if (!data.fromClientId || !el.friendInviteToast) return;
    pendingDirectInviteFrom = data.fromClientId;
    const f = friendsList.find((x) => x.id === data.fromClientId);
    if (el.friendInviteText) {
      el.friendInviteText.textContent = `${f ? f.name : 'Your friend'} wants to chat!`;
    }
    el.friendInviteToast.classList.remove('hidden');
    playTone(760, 0.12);
  });

  if (el.declineFriendInviteBtn) {
    el.declineFriendInviteBtn.addEventListener('click', () => {
      pendingDirectInviteFrom = null;
      if (el.friendInviteToast) el.friendInviteToast.classList.add('hidden');
    });
  }

  if (el.acceptFriendInviteBtn) {
    el.acceptFriendInviteBtn.addEventListener('click', () => {
      if (!pendingDirectInviteFrom) return;
      const fromId = pendingDirectInviteFrom;
      pendingDirectInviteFrom = null;
      if (el.friendInviteToast) el.friendInviteToast.classList.add('hidden');
      if (el.friendsModal) el.friendsModal.classList.add('hidden');
      showView('chat');
      socket.emit('friend_direct_accept', { fromClientId: fromId });
    });
  }

  // Keep chat room sized cleanly on mobile (keyboard open/close + old Android 100vh fallback)
  function syncChatViewport() {
    const vv = window.visualViewport;
    const h = vv ? Math.round(vv.height) : window.innerHeight;
    document.documentElement.style.setProperty('--chat-vh', h + 'px');
    if (el.chatBody && !el.chatView.classList.contains('hidden')) {
      el.chatBody.scrollTop = el.chatBody.scrollHeight;
    }
  }
  syncChatViewport();
  window.addEventListener('resize', syncChatViewport);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncChatViewport);
  }

  window.addEventListener('beforeunload', () => {
    if (
      (chatState === 'connected' || chatState === 'reconnecting' || chatState === 'searching') &&
      socket.connected
    ) {
      socket.emit('leave_chat');
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !socket.connected) {
      socket.connect();
    }
  });

  // --- Init ---
  registerMyClientId();
  applyTheme();
  applyLanguage();
})();
