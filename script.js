// --- Auth Logic ---
const authOverlay = document.getElementById("auth-overlay");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
document.getElementById("show-signup").onclick = () => {
  loginForm.style.display = "none";
  signupForm.style.display = "flex";
};
signupForm.onsubmit = (e) => {
  e.preventDefault();
  authOverlay.classList.remove("active");
  document.body.classList.add("show-chatbot");
};
loginForm.onsubmit = (e) => {
  e.preventDefault();
  authOverlay.classList.remove("active");
  document.body.classList.add("show-chatbot");
};

// --- Multilingual Support ---
const languageSelect = document.getElementById("language-select");
const activeLangDiv = document.getElementById("active-language");
const greetingTextEl = document.getElementById("greeting-text");
const disclaimerTextEl = document.getElementById("disclaimer-text");
let currentLang = "en";
const langOptions = {
  en: "English",
  hi: "हिन्दी",
  ta: "தமிழ்",
  bn: "বাংলা",
};

// UI translations for static texts
const uiTexts = {
  greeting: {
    en: "Hello! 👋<br />Ask your health questions below",
    hi: "नमस्ते! 👋<br />अपना स्वास्थ्य सवाल यहाँ पूछें",
    ta: "வணக்கம்! 👋<br />உங்கள் உடல்நலக் கேள்விகளை இங்கே கேளுங்கள்",
    bn: "নমস্কার! 👋<br />আপনার স্বাস্থ্য প্রশ্ন এখানে করুন",
  },
  disclaimer: {
    en: "Disclaimer: I provide general health information, not a medical diagnosis. For emergencies (e.g., severe chest pain, trouble breathing, stroke symptoms, severe bleeding), seek immediate medical care.",
    hi: "घोषणा: मैं सामान्य स्वास्थ्य जानकारी देता हूँ, यह चिकित्सीय निदान नहीं है। आपात स्थिति (जैसे तेज सीने में दर्द, साँस लेने में तकलीफ़, स्ट्रोक के लक्षण, अधिक रक्तस्राव) में तुरंत चिकित्सा सहायता लें।",
    ta: "குறிப்பு: நான் பொது உடல்நலத் தகவலை வழங்குகிறேன்; இது மருத்துவ நிர்ணயம் அல்ல. அவசர நிலை (எ.கா., கடுமையான மார்வலி, சுவாசக்குறைவு, பக்கவாத அறிகுறிகள், அதிக இரத்தப்போக்கு) ஏற்பட்டால் உடனடியாக மருத்துவ உதவி பெறவும்.",
    bn: "অস্বীকৃতি: আমি সাধারণ স্বাস্থ্য তথ্য প্রদান করি, এটি চিকিৎসা নির্ণয় নয়। জরুরি অবস্থা (যেমন তীব্র বুকে ব্যথা, শ্বাসকষ্ট, স্ট্রোকের লক্ষণ, অতিরিক্ত রক্তপাত) হলে দ্রুত চিকিৎসা নিন।",
  },
  badgePrefix: {
    en: "Language: ",
    hi: "भाषा: ",
    ta: "மொழி: ",
    bn: "ভাষা: ",
  }
};

function applyLanguageToUI(lang) {
  const safeLang = uiTexts.greeting[lang] ? lang : 'en';
  if (greetingTextEl) greetingTextEl.innerHTML = uiTexts.greeting[safeLang];
  if (disclaimerTextEl) disclaimerTextEl.textContent = uiTexts.disclaimer[safeLang];
  if (activeLangDiv) activeLangDiv.textContent = (uiTexts.badgePrefix[safeLang] || 'Language: ') + (langOptions[safeLang] || 'English');
}
languageSelect.onchange = () => {
  currentLang = languageSelect.value;
  applyLanguageToUI(currentLang);
};

// initialize UI
applyLanguageToUI(currentLang);

// --- Chatbot toggler logic ---
const chatbotToggler = document.getElementById("chatbot-toggler");
const closeChatbot = document.getElementById("close-chatbot");
chatbotToggler.onclick = () => document.body.classList.toggle("show-chatbot");
closeChatbot.onclick = () => document.body.classList.remove("show-chatbot");

// --- Chatbot message logic (enhanced) ---
const chatBody = document.querySelector(".chat-body");
const messageInput = document.querySelector(".message-input");
const sendMessageButton = document.getElementById("send-message");
const fileInput = document.getElementById("file-input");
const fileUploadWrapper = document.querySelector(".file-upload-wrapper");
const fileCancelButton = document.getElementById("file-cancel");
const openChatCta = document.getElementById("open-chat-cta");
// Attach CTA handler after element is defined; show sign-in first
if (openChatCta) {
  openChatCta.onclick = () => {
    if (authOverlay) authOverlay.classList.add("active");
  };
}

// Helper to append message
function appendMessage(text, type="user") {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add("message", `${type}-message`);
  msgDiv.innerHTML = (type === "bot" ?
    `<svg class="bot-avatar" xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 1024 1024">
      <path d="M738.3 ..."></path>
     </svg>` : "") + `<div class="message-text">${text}</div>`;
  chatBody.appendChild(msgDiv);
  chatBody.scrollTop = chatBody.scrollHeight;
}

// Basic knowledge base and red flags
const RED_FLAG_SIGNS = [
  "chest pain", "severe chest pain", "shortness of breath", "difficulty breathing",
  "passed out", "fainting", "unconscious", "blue lips", "seizure",
  "severe bleeding", "uncontrolled bleeding", "stroke", "facial droop",
  "slurred speech", "one side weak", "suicidal", "suicide", "overdose",
  "allergic reaction", "anaphylaxis", "pregnancy heavy bleeding"
];

const HEALTH_KB = [
  {
    title: "Fever",
    keywords: ["fever", "temperature", "pyrexia"],
    response: "Fever is commonly due to infections. Measure temperature, rest, hydrate, and consider paracetamol/acetaminophen as per label. See a clinician if fever lasts >3 days, is >39.4°C, or with severe symptoms (rash, stiff neck, confusion)."
  },
  {
    title: "Common Cold",
    keywords: ["cold", "runny nose", "sneezing", "sore throat", "viral"],
    response: "A viral cold improves in 7–10 days. Supportive care: fluids, rest, saline nasal rinse, honey for cough (age >1), and OTC meds as directed. Seek care if breathing trouble, chest pain, dehydration, or symptoms worsen after day 5–7."
  },
  {
    title: "Cough",
    keywords: ["cough", "dry cough", "productive cough"],
    response: "Cough can follow infections or allergies. Try warm fluids, steam inhalation, and avoid smoke. See a clinician if cough >3 weeks, with fever >3 days, blood in sputum, weight loss, or shortness of breath."
  },
  {
    title: "Diarrhea",
    keywords: ["diarrhea", "loose stool", "loose motion"],
    response: "Most acute diarrhea is viral/food-borne. Focus on oral rehydration salts (ORS), small frequent sips, and bland foods. Seek urgent care if signs of dehydration, blood in stool, high fever, or severe abdominal pain."
  },
  {
    title: "Headache",
    keywords: ["headache", "migraine"],
    response: "Headaches are often tension-type or migraine. Hydrate, rest, manage stress, and consider OTC analgesics as per label. Red flags: sudden worst headache, new neurological symptoms, fever with stiff neck, head injury—seek urgent care."
  },
  {
    title: "Diabetes",
    keywords: ["diabetes", "high sugar", "blood sugar"],
    response: "For diabetes, monitor fasting and post-meal sugars, follow a balanced diet, regular exercise, and take medicines as prescribed. Watch for symptoms of hypo- or hyperglycemia and follow your sick-day plan; consult your clinician regularly."
  },
  {
    title: "Hypertension",
    keywords: ["blood pressure", "hypertension", "bp high"],
    response: "High BP management: low-salt diet, regular activity, weight control, limit alcohol, avoid tobacco, take medicines consistently, and monitor BP at home. Seek urgent care for severe headache, chest pain, or neuro deficits."
  }
];

function includesAny(text, keywords) {
  const t = text.toLowerCase();
  return keywords.some(k => t.includes(k));
}

function findKbMatch(query) {
  for (const item of HEALTH_KB) {
    if (includesAny(query, item.keywords)) return item;
  }
  return null;
}

function generateHealthResponse(query) {
  const q = query.trim().toLowerCase();

  if (!q) {
    return "Could you share more about your symptoms, duration, and any medicines taken?";
  }

  // Emergency screening
  if (includesAny(q, RED_FLAG_SIGNS)) {
    return "This could be serious. If you have severe symptoms like chest pain, difficulty breathing, one-sided weakness, severe bleeding, or fainting, seek emergency care immediately (local ER/ambulance).";
  }

  // Greetings
  if (includesAny(q, ["hello", "hi", "hey", "namaste", "help", "what can you do"])) {
    return "Hi! I’m a health information assistant. Share your symptoms (e.g., ‘fever for 2 days with cough’), and I’ll provide general guidance, self-care steps, and when to see a clinician. This is not a medical diagnosis.";
  }

  // KB match
  const kb = findKbMatch(q);
  if (kb) {
    return `Topic: ${kb.title}<br>${kb.response}<br><br><b>Note</b>: This is general information. For tailored advice, consult a qualified clinician.`;
  }

  // Symptom structure hints
  if (includesAny(q, ["fever", "cough", "cold", "diarrhea", "vomit", "pain", "headache"])) {
    return "Thanks for the details. Please include: duration, severity, associated symptoms (fever/rash/breathing issues), current medicines, and medical conditions. I can then suggest self-care and when to seek care.";
  }

  // Default fallback
  return "I may not have enough context. Please describe your symptoms, how long they’ve been present, any triggers, and medicines tried. I’ll share possible causes, self-care, and red flags.";
}

// Suggestion chips handlers
const chipsContainer = document.getElementById("suggestion-chips");
if (chipsContainer) {
  const chatFormEl = document.querySelector(".chat-form");
  chipsContainer.addEventListener("click", (e) => {
    const target = e.target;
    if (target && target.classList.contains("chip")) {
      const text = target.getAttribute("data-text") || target.textContent;
      messageInput.value = text;
      // Submit the form directly for reliability
      if (chatFormEl && typeof chatFormEl.requestSubmit === 'function') {
        chatFormEl.requestSubmit();
      } else if (chatFormEl) {
        const evt = new Event('submit', { bubbles: true, cancelable: true });
        chatFormEl.dispatchEvent(evt);
      }
    }
  });
}

// Send message
document.querySelector(".chat-form").onsubmit = (e) => {
  e.preventDefault();
  const userMsg = messageInput.value.trim();
  if (!userMsg) return;
  appendMessage(userMsg, "user");
  messageInput.value = "";
  // Simulate typing delay, then respond
  setTimeout(() => {
    const reply = generateHealthResponse(userMsg);
    appendMessage(reply, "bot");
  }, 500);
};

// Allow enter key to send
messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessageButton.click();
  }
});

// --- File upload logic ---
fileInput.addEventListener("change", () => {
  const file = fileInput.files && fileInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    // Show preview (extend for real UI)
    fileUploadWrapper.classList.add("file-uploaded");
  };
  reader.readAsDataURL(file);
});
fileCancelButton.addEventListener("click", () => {
  fileInput.value = "";
  fileUploadWrapper.classList.remove("file-uploaded");
});

// --- Emoji picker demo ---
const emojiPickerBtn = document.getElementById("emoji-picker");
emojiPickerBtn.onclick = () => {
  alert("Emoji picker can be integrated here.");
};

// --- Marquee updates
function updateMarquee(alertsArray) {
  document.getElementById("news-marquee").textContent = alertsArray.join(" | ");
}
