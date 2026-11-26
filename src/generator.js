// AI Outreach Writer Engine
// Implements expert copywriting rules:
// 1. Personalized hook (never "I hope this email finds you well")
// 2. Specific, zero generic buzzwords ("synergy", "passionate", "leverage")
// 3. One clear CTA at the end
// 4. Short paragraphs, mobile-friendly
// 5. Sound like a real person, not an AI template
// 6. Strict 300-char limit enforcement for LinkedIn connection requests

export async function generateOutreach({
  me = "",
  recipient = "",
  purpose = "",
  keyPoints = "",
  action = "",
  tone = "Professional",
  length = "Under 100 words",
  language = "English",
  type = "email",
  apiKey = ""
}) {
  // If user provided a Gemini API Key, try live Gemini generation
  if (apiKey && apiKey.trim().length > 10) {
    try {
      const liveResult = await callGeminiAPI({
        apiKey: apiKey.trim(),
        me,
        recipient,
        purpose,
        keyPoints,
        action,
        tone,
        length,
        language,
        type
      });
      if (liveResult && liveResult.versionA && liveResult.versionB) {
        return liveResult;
      }
    } catch (err) {
      console.warn("Live Gemini API call failed, falling back to built-in expert engine:", err);
    }
  }

  // Use Built-in Intelligent Copywriting Engine
  return generateLocalCopy({
    me,
    recipient,
    purpose,
    keyPoints,
    action,
    tone,
    length,
    language,
    type
  });
}

// Call live Gemini 2.5 Flash / 1.5 Flash API
async function callGeminiAPI(params) {
  const isConnect = params.type.toLowerCase().includes("connection");
  const isEmailOrInmail = params.type.toLowerCase().includes("email") || params.type.toLowerCase().includes("inmail");

  const systemPrompt = `You are an expert professional communication writer with 15+ years of experience in corporate communications, recruiting, sales outreach, and personal branding. You write clear, concise, human-sounding messages that get replies.

RULES:
1. Open with a personalized hook, NEVER use "I hope this email finds you well" or generic pleasantries.
2. Be specific. ZERO generic flattery or buzzwords like "passionate", "synergy", "leverage", "delighted", "streamline".
3. Exactly ONE clear call-to-action at the end.
4. Short paragraphs, 1-2 sentences each, easy to skim on mobile.
5. Sound like a real human writing to another human, never a marketer or AI template.
6. ${isConnect ? "CRITICAL: This is a LinkedIn connection request. BOTH Version A and Version B MUST be STRICTLY UNDER 290 CHARACTERS including spaces. Count carefully!" : "Keep to the requested length."}
7. ${isEmailOrInmail ? "Provide exactly 3 punchy, distinct subject line options (under 7 words each, no spam words)." : "Return an empty array for subjects."}
8. Language: Write in ${params.language}. (If Hinglish: write in natural conversational Indian English mixed with tasteful Hindi words like 'sometime', 'pakka', 'aapka', friendly yet respectful).
9. Output JSON strictly matching this schema:
{
  "subjects": ["Subject 1", "Subject 2", "Subject 3"],
  "versionA": "Concise, punchy draft",
  "versionB": "Warmer, more relational draft",
  "tip": "One-line tactical tip on when to send and how to follow up if no reply"
}`;

  const userPrompt = `CHANNEL: ${params.type}
MY DETAILS: ${params.me}
RECIPIENT: ${params.recipient}
PURPOSE: ${params.purpose}
POINTS TO INCLUDE: ${params.keyPoints || "None specified"}
DESIRED NEXT ACTION: ${params.action || "A short reply or quick chat"}
TONE: ${params.tone}
TARGET LENGTH: ${params.length}
LANGUAGE: ${params.language}

Generate Version A (concise), Version B (warmer), ${isEmailOrInmail ? "3 subject lines, " : ""}and a one-line tactical follow-up tip. Output raw JSON only.`;

  const models = ["gemini-2.5-flash", "gemini-1.5-flash"];
  let lastError = null;

  for (const model of models) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${params.apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: systemPrompt + "\n\n" + userPrompt }]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: "application/json"
          }
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Gemini API HTTP ${response.status}: ${errText}`);
      }

      const json = await response.json();
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error("Empty response from Gemini API");

      const parsed = JSON.parse(rawText.replace(/```json/g, "").replace(/```/g, "").trim());
      return {
        subjects: Array.isArray(parsed.subjects) ? parsed.subjects : [],
        versionA: parsed.versionA || "",
        versionB: parsed.versionB || "",
        tip: parsed.tip || "Send Tuesday or Thursday morning; follow up once after 4 business days."
      };
    } catch (e) {
      lastError = e;
    }
  }

  throw lastError || new Error("Failed to call Gemini API");
}

// Built-in Intelligent Copywriting Engine
function generateLocalCopy(params) {
  const { me, recipient, purpose, keyPoints, action, tone, length, language, type } = params;

  // Extract recipient name
  const rNameMatch = recipient.match(/^([A-Z][a-z]+)/);
  const rFirstName = rNameMatch ? rNameMatch[1] : (recipient.split(/[\s,]+/)[0] || "there");

  // Extract user's first name
  const myNameMatch = me.match(/^([A-Z][a-z]+)/);
  const myFirstName = myNameMatch ? myNameMatch[1] : (me.split(/[\s,]+/)[0] || "");

  // Extract hook context from recipient field (e.g. "wrote a post on scaling payments" or "Eng Manager at Razorpay")
  let hookContext = "";
  if (recipient.toLowerCase().includes("post") || recipient.toLowerCase().includes("talk") || recipient.toLowerCase().includes("article")) {
    const afterVerb = recipient.match(/(?:post|talk|article|shared|wrote)\s+(?:on|about)?\s*([^,\.]+)/i);
    if (afterVerb) hookContext = afterVerb[1].trim();
  }
  const companyMatch = recipient.match(/(?:at|@)\s+([A-Za-z0-9&]+)/i);
  const companyName = companyMatch ? companyMatch[1] : "";

  // Desired action
  const cta = action.trim()
    ? action.trim().replace(/^to\s+/i, "")
    : "open to a quick 10-minute chat sometime next week?";

  const isConnect = type.toLowerCase().includes("connection");
  const isEmail = type.toLowerCase().includes("email");
  const isDM = type.toLowerCase().includes("dm") || type.toLowerCase().includes("message");
  const isFollowUp = purpose.toLowerCase().includes("follow") || recipient.toLowerCase().includes("follow");

  // Subject lines for Email / InMail
  const subjects = [];
  if (isEmail || type.toLowerCase().includes("inmail")) {
    if (hookContext) {
      subjects.push(`Quick thought on your note regarding ${hookContext}`);
      subjects.push(`${myFirstName || "Quick question"} / ${hookContext}`);
    } else if (companyName) {
      subjects.push(`Question regarding ${companyName}'s engineering team`);
      subjects.push(`${purpose} — ${myFirstName || "Quick intro"}`);
    } else {
      subjects.push(`Quick question regarding ${purpose}`);
      subjects.push(`${purpose} — ${myFirstName || "Intro"}`);
    }
    subjects.push(`${rFirstName}, quick note from ${myFirstName || "a fellow engineer"}`);
  }

  // Generate for specific language
  if (language === "Hinglish") {
    return generateHinglish({ rFirstName, myFirstName, me, recipient, purpose, keyPoints, cta, tone, isConnect, isEmail, subjects, hookContext, companyName });
  } else if (language === "Hindi") {
    return generateHindi({ rFirstName, myFirstName, me, recipient, purpose, keyPoints, cta, isConnect, subjects });
  } else if (language === "Telugu") {
    return generateTelugu({ rFirstName, myFirstName, me, recipient, purpose, keyPoints, cta, isConnect, subjects });
  }

  // Standard English generation
  if (isConnect) {
    // STRICT LinkedIn Connection limit (under 300 characters, target 220-270)
    let hookA = hookContext
      ? `Hi ${rFirstName}, loved your insights on ${hookContext}.`
      : companyName
      ? `Hi ${rFirstName}, following your team's work at ${companyName}.`
      : `Hi ${rFirstName}, came across your work in tech.`;

    let mySnippetA = me ? `I'm ${me.split(",")[0]}.` : "";
    let ctaA = action ? `Would love to connect & ${action.toLowerCase().replace(/^(to\s+)/, "")}.` : `Would love to connect here on LinkedIn!`;

    let versionA = `${hookA} ${mySnippetA} ${ctaA}`.trim();
    if (versionA.length > 290) {
      versionA = `${hookA} ${ctaA}`.trim();
    }

    let hookB = hookContext
      ? `Hi ${rFirstName}, your post on ${hookContext} was super insightful.`
      : `Hi ${rFirstName}, really respect what you're building${companyName ? ` at ${companyName}` : ""}.`;

    let mySnippetB = keyPoints ? `${keyPoints.split(".")[0]}.` : (me ? `I'm ${me.split(",")[0]}.` : "");
    let ctaB = `Would value staying in touch here!`;
    let versionB = `${hookB} ${mySnippetB} ${ctaB}`.trim();
    if (versionB.length > 290) {
      versionB = `${hookB} ${ctaB}`.trim();
    }

    return {
      subjects: [],
      versionA,
      versionB,
      tip: "Send between Tuesday–Thursday 8:30 AM–10:00 AM local time. If pending after 10 days, withdraw and try a personalized InMail or direct email."
    };
  }

  // Standard Email / DM / InMail
  // Version A: Crisp, direct, high-respect, high-efficiency
  const hookA = hookContext
    ? `I came across your thoughts on ${hookContext} and appreciated how practical your takeaway was.`
    : companyName
    ? `I've been closely tracking what ${companyName} has been shipping recently.`
    : `I came across your profile while researching standout leaders in your space.`;

  const backgroundA = keyPoints
    ? `A quick bit of context: ${keyPoints.replace(/\n+/g, " ")}`
    : `For brief context: ${me}.`;

  const callToActionA = action.trim()
    ? (action.toLowerCase().startsWith("reply") || action.toLowerCase().startsWith("open") || action.toLowerCase().startsWith("would")
        ? action.trim()
        : `Would you be open to ${action.trim().replace(/^to\s+/i, "")}?`)
    : `Would you be open to a 10-minute chat sometime next week?`;

  const signoffA = `Best regards,\n${myFirstName || me.split(/[\s,]+/)[0] || "Regards"}`;

  const versionA = `Hi ${rFirstName},

${hookA}

${backgroundA}

${callToActionA} Either way, thank you for your time.

${signoffA}`;

  // Version B: Warmer, more relational, story-driven
  const hookB = hookContext
    ? `Your breakdown on ${hookContext} really resonated with me—especially the hands-on perspective you shared.`
    : companyName
    ? `Really admire the engineering culture and momentum your team has built at ${companyName}.`
    : `I've been following your career journey and wanted to reach out directly.`;

  const backgroundB = me && keyPoints
    ? `I'm currently ${me}. Recently, ${keyPoints.replace(/\n+/g, " ")}`
    : me
    ? `By way of introduction, I'm ${me}.`
    : `Over the past few months, I've been focusing on ${keyPoints || "hands-on engineering challenges"}.`;

  const callToActionB = action.trim()
    ? `If you have 10–15 minutes over the next couple of weeks, I would genuinely appreciate the chance to ${action.trim().replace(/^to\s+/i, "")}. Completely understand if your plate is full!`
    : `If you have 10 minutes for a quick virtual coffee, I'd love to ask a couple of targeted questions. Completely understand if your schedule is packed right now!`;

  const signoffB = `Warmly,\n${myFirstName || me.split(/[\s,]+/)[0] || ""}`;

  const versionB = `Hi ${rFirstName},

${hookB}

${backgroundB}

${callToActionB}

${signoffB}`;

  // Tactical Tip
  const tip = isEmail
    ? "Send on Tuesday or Wednesday between 9:00 AM – 10:30 AM in their timezone. If no reply in 4 business days, follow up on the same email thread with a polite 2-sentence bump."
    : "Best sent midweek during morning work hours. If no response after 5 days, send a low-pressure 1-line check-in.";

  return {
    subjects,
    versionA: versionA.trim(),
    versionB: versionB.trim(),
    tip
  };
}

// Hinglish generation
function generateHinglish(p) {
  const { rFirstName, myFirstName, me, hookContext, companyName, keyPoints, cta, isConnect, subjects } = p;

  if (isConnect) {
    const vA = `Hi ${rFirstName}, loved your post on ${hookContext || "tech"}. I'm ${me ? me.split(",")[0] : "an engineer"}. Would love to connect and follow your journey here!`;
    const vB = `Hi ${rFirstName}, aapka work at ${companyName || "your team"} is really inspiring! Would be great to connect and stay in touch here on LinkedIn.`;
    return {
      subjects: [],
      versionA: vA.slice(0, 290),
      versionB: vB.slice(0, 290),
      tip: "Subah 9-10 AM ke beech send karo. If no reply in 5 days, ek polite 1-line follow-up bhejo."
    };
  }

  const vA = `Hi ${rFirstName},

Saw your recent thoughts on ${hookContext || (companyName ? companyName + " team" : "your updates")}—really insightful breakdown.

Quick background: ${me || "I am a developer"}.${keyPoints ? ` ${keyPoints}` : ""}

Would you be open to ${cta}? Agar time ho toh let me know what works best for you.

Thanks a lot,
${myFirstName || "Best"}`;

  const vB = `Hi ${rFirstName},

Hope you're having a productive week! I've been following your journey${companyName ? ` at ${companyName}` : ""}, and your insights on ${hookContext || "the industry"} were super relatable.

Brief context from my side: ${me}. ${keyPoints || ""}

Agar aapke paas sometime next week 10-15 mins ho, I'd really love to ${cta}. No worries at all agar schedule packed ho toh!

Warm regards,
${myFirstName || "Cheers"}`;

  return {
    subjects: subjects.length ? subjects : [`Quick note from ${myFirstName || "an admirer"} / ${hookContext || "Quick question"}`],
    versionA: vA.trim(),
    versionB: vB.trim(),
    tip: "Tuesday ya Thursday morning 9:30 AM par send karo. Agar 4 din me reply na aaye, toh same thread par ek soft 1-line bump bhejo."
  };
}

// Hindi generation
function generateHindi(p) {
  const { rFirstName, myFirstName, me, keyPoints, isConnect } = p;
  if (isConnect) {
    return {
      subjects: [],
      versionA: `नमस्ते ${rFirstName} जी, आपका कार्य अत्यंत प्रेरणादायक है। मैं ${me ? me.split(",")[0] : ""} हूँ। लिंक्डइन पर आपसे जुड़ना मेरे लिए सम्मान की बात होगी।`,
      versionB: `नमस्ते ${rFirstName} जी, तकनीक और आपके क्षेत्र में आपके अनुभव से बहुत कुछ सीखने को मिलता है। आपसे नेटवर्क में जुड़ने की आशा रखता हूँ।`,
      tip: "मंगलवार या बुधवार सुबह 9-10 बजे भेजें। 5 दिनों तक उत्तर न मिलने पर संक्षिप्त फॉलो-अप करें।"
    };
  }

  return {
    subjects: [`${rFirstName} जी, एक संक्षिप्त निवेदन`, `संक्षिप्त परिचय एवं मार्गदर्शन हेतु`],
    versionA: `नमस्ते ${rFirstName} जी,\n\nआशा है आप सकुशल हैं। मैंने आपके कार्य और अनुभव के बारे में पढ़ा, जो अत्यंत प्रेरणादायक है।\n\nसंक्षिप्त परिचय: मैं ${me} हूँ। ${keyPoints}\n\nयदि आपके पास कुछ मिनट का समय हो, तो क्या हम संक्षिप्त चर्चा कर सकते हैं?\n\nसादर,\n${myFirstName || ""}`,
    versionB: `नमस्ते ${rFirstName} जी,\n\nआपके क्षेत्र में आपके द्वारा किए गए उत्कृष्ट कार्य को देखकर मैं आपसे संपर्क कर रहा हूँ।\n\nमेरा परिचय: ${me}। हाल ही में ${keyPoints || ""}\n\nयदि आपकी व्यस्त दिनचर्या में से 10-15 मिनट का समय संभव हो, तो आपका मार्गदर्शन मेरे लिए अत्यंत मूल्यवान होगा।\n\nसस्नेह,\n${myFirstName || ""}`,
    tip: "सप्ताह के मध्य में सुबह के समय भेजें। 4 व्यावसायिक दिनों के बाद ही विनम्रतापूर्वक फॉलो-अप करें।"
  };
}

// Telugu generation
function generateTelugu(p) {
  const { rFirstName, myFirstName, me, keyPoints, isConnect } = p;
  if (isConnect) {
    return {
      subjects: [],
      versionA: `నమస్కారం ${rFirstName} గారు, మీ ప్రొఫైల్ మరియు అనుభవం చాలా స్ఫూర్తిదాయకంగా ఉన్నాయి. లింక్డ్‌ఇన్‌లో మీతో కనెక్ట్ అవ్వడం సంతోషంగా ఉంటుంది.`,
      versionB: `నమస్కారం ${rFirstName} గారు, సాంకేతిక రంగంలో మీ అనుభవం నుండి ఎంతో నేర్చుకోవచ్చు. మీ నెట్‌వర్క్‌లో చేరడానికి ఆసక్తిగా ఉన్నాను.`,
      tip: "మంగళవారం లేదా బుధవారం ఉదయం పంపించండి. స్పందన లేకపోతే 5 రోజుల తర్వాత వినయంగా గుర్తుచేయండి."
    };
  }

  return {
    subjects: [`${rFirstName} గారికి, ఒక చిన్న అభ్యర్థన`, `పరిచయం మరియు మార్గదర్శకత్వం కొరకు`],
    versionA: `నమస్కారం ${rFirstName} గారు,\n\nమీ పని మరియు సాధించిన విజయాలు ఎంతో ప్రేరణనిచ్చాయి.\n\nనా వివరాలు: నేను ${me}. ${keyPoints}\n\nమీ అమూల్యమైన సమయంలో ఒక 10 నిమిషాలు మాట్లాడే అవకాశం ఉంటే ఎంతో సహాయకరంగా ఉంటుంది.\n\nధన్యవాదాలు,\n${myFirstName || ""}`,
    versionB: `నమస్కారం ${rFirstName} గారు,\n\nమీ రంగానికి సంబంధించిన మీ అనుభవాన్ని పరిశీలించిన తర్వాత మీకు ఈ సందేశం పంపుతున్నాను.\n\nనేను ప్రస్తుతం ${me}. ${keyPoints || ""}\n\nమీ సమయానికి అనుగుణంగా ఎప్పుడైనా చిన్న కెరీర్ సంభాషణకు అవకాశం ఉంటుందా?\n\nభవదీయుడు,\n${myFirstName || ""}`,
    tip: "వారంలో మంగళ లేదా బుధవారాల్లో ఉదయం 9:30 గంటలకు పంపండి. 4 రోజుల తర్వాత మాత్రమే ఒక చిన్న ఫాలో-అప్ మెసేజ్ చేయండి."
  };
}
