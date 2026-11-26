import React, { useState, useEffect } from "react";
import { generateOutreach } from "./generator.js";

const CHANNELS = [
  { id: "email", label: "Email", api: "email", subject: true, limit: 0 },
  { id: "connect", label: "Connection request", api: "LinkedIn connection request", subject: false, limit: 300 },
  { id: "dm", label: "LinkedIn DM", api: "LinkedIn direct message", subject: false, limit: 0 },
  { id: "inmail", label: "InMail", api: "LinkedIn InMail", subject: true, limit: 0 },
];

const PURPOSES = [
  "Job inquiry",
  "Referral request",
  "Networking",
  "Follow-up",
  "Thank-you",
  "Sales pitch",
  "Collaboration",
];

const TONES = ["Professional", "Friendly", "Confident", "Humble", "Formal", "Warm"];
const LENGTHS = ["Under 60 words", "Under 100 words", "Under 150 words"];
const LANGS = ["English", "Hinglish", "Hindi", "Telugu"];

const PRESETS = [
  {
    name: "Razorpay Referral (Student -> Eng Manager)",
    channel: CHANNELS[0],
    f: {
      me: "Rahul, final-year CS student at JNTU Hyderabad",
      recipient: "Priya Sharma, Eng Manager at Razorpay, wrote a post on scaling payments",
      purpose: "Referral request",
      keyPoints: "Built a distributed payments simulation in Go. Scored in top 2% in LeetCode. Passionate about high-throughput backend services.",
      action: "Review my resume or refer me for the Backend Intern role",
      tone: "Confident",
      length: "Under 100 words",
      language: "English",
    }
  },
  {
    name: "LinkedIn Connection (300 Char Limit Test)",
    channel: CHANNELS[1],
    f: {
      me: "Arjun, Senior React & Node Developer",
      recipient: "Vikram Mehta, VP of Engineering at PhonePe, spoke at JSConf",
      purpose: "Networking",
      keyPoints: "Followed your talk on micro-frontends architecture.",
      action: "Connect and follow your updates here",
      tone: "Friendly",
      length: "Under 60 words",
      language: "English",
    }
  },
  {
    name: "Follow-up After No Reply (5 Days)",
    channel: CHANNELS[0],
    f: {
      me: "Sneha Patel, Product Designer",
      recipient: "Alex Chen, Design Director at Figma",
      purpose: "Follow-up",
      keyPoints: "Sent portfolio review request last Tuesday. Just launched a case study on accessible design systems with 15k views.",
      action: "A quick 10-minute feedback call whenever convenient",
      tone: "Warm",
      length: "Under 100 words",
      language: "English",
    }
  },
  {
    name: "Hinglish Tech Networking",
    channel: CHANNELS[2],
    f: {
      me: "Karan, 3rd year B.Tech student building full-stack apps",
      recipient: "Amit Verma, Founder at DevStack, posted about hiring early engineers",
      purpose: "Job inquiry",
      keyPoints: "Built an open-source AI resume parser with 400+ GitHub stars. Ready to contribute full-time.",
      action: "10-minute chat or look at my GitHub projects",
      tone: "Friendly",
      length: "Under 100 words",
      language: "Hinglish",
    }
  }
];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bangers&family=Fredoka:wght@400;500;600;700&display=swap');
.toon { --ink:#111; --yellow:#ffd23f; --pink:#ff5c8a; --blue:#3ec1ff; --green:#5be37d; --purple:#8a5cff;
  min-height:100vh; padding:28px 16px 60px; color:var(--ink); font-family:'Fredoka',system-ui,sans-serif; font-size:16px;
  background-color:var(--yellow); background-image:radial-gradient(rgba(0,0,0,.14) 2px, transparent 2.5px); background-size:22px 22px; }
.toon * { box-sizing:border-box; }
.toon .wrap { max-width:1120px; margin:0 auto; }
.toon h1 { font-family:'Bangers',cursive; font-weight:400; letter-spacing:2px; font-size:clamp(2.4rem,7vw,4rem); line-height:1; margin:0;
  color:#fff; -webkit-text-stroke:3px var(--ink); paint-order:stroke fill; text-shadow:5px 5px 0 var(--ink); }
.toon .head { display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap; margin-bottom:20px; }
.toon .head-left { display:flex; align-items:center; gap:16px; flex-wrap:wrap; }
.toon .head-actions { display:flex; gap:10px; align-items:center; flex-wrap:wrap; }
.toon .sub { margin:6px 0 0; font-weight:500; max-width:48ch; font-size:1.05rem; }
.toon .presets-bar { display:flex; align-items:center; gap:8px; flex-wrap:wrap; background:#fff; border:3px solid var(--ink);
  border-radius:18px; padding:8px 14px; margin-bottom:24px; box-shadow:5px 5px 0 var(--ink); transform:rotate(-.4deg); }
.toon .presets-label { font-family:'Bangers',cursive; font-size:1.15rem; letter-spacing:1px; color:var(--purple); margin-right:4px; }
.toon .layout { display:grid; grid-template-columns:minmax(0,440px) minmax(0,1fr); gap:30px; align-items:start; }
@media (max-width:890px){ .toon .layout{ grid-template-columns:minmax(0,1fr);} }
.toon .card { background:#fff; border:4px solid var(--ink); border-radius:24px; box-shadow:8px 8px 0 var(--ink); padding:20px; }
.toon .form { display:flex; flex-direction:column; gap:14px; transform:rotate(-.4deg); }
.toon label.l, .toon .l { font-family:'Bangers',cursive; letter-spacing:1.5px; font-size:1.15rem; display:block; margin-bottom:4px; }
.toon input[type=text], .toon textarea, .toon select { width:100%; font:inherit; font-weight:500; color:var(--ink); background:#fff;
  border:3px solid var(--ink); border-radius:14px; padding:9px 12px; outline:none; }
.toon textarea { resize:vertical; }
.toon input:focus, .toon textarea:focus, .toon select:focus { box-shadow:4px 4px 0 var(--blue); }
.toon .row3 { display:grid; grid-template-columns:repeat(auto-fit,minmax(115px,1fr)); gap:10px; }
.toon .pills { display:flex; flex-wrap:wrap; gap:8px; }
.toon .pill { font:inherit; font-weight:600; font-size:.88rem; background:#fff; color:var(--ink); border:3px solid var(--ink); border-radius:999px;
  padding:4px 12px; cursor:pointer; box-shadow:3px 3px 0 var(--ink); transition:transform .08s, box-shadow .08s; }
.toon .pill:active { transform:translate(3px,3px); box-shadow:0 0 0 var(--ink); }
.toon .pill.on { background:var(--pink); color:#fff; }
.toon .chip { background:var(--green); }
.toon .chip:hover { filter:brightness(.95); }
.toon .btn { font-family:'Bangers',cursive; letter-spacing:2px; font-size:1.5rem; color:#fff; background:var(--purple); border:4px solid var(--ink);
  border-radius:999px; padding:10px 18px; cursor:pointer; width:100%; box-shadow:5px 5px 0 var(--ink); transition:transform .08s, box-shadow .08s; }
.toon .btn:hover:not(:disabled) { background:var(--pink); }
.toon .btn:active:not(:disabled) { transform:translate(5px,5px); box-shadow:0 0 0 var(--ink); }
.toon .btn:disabled { opacity:.6; cursor:not-allowed; }
.toon .small { font-family:'Bangers',cursive; letter-spacing:1.5px; font-size:1rem; background:var(--blue); color:var(--ink); border:3px solid var(--ink);
  border-radius:999px; padding:4px 14px; cursor:pointer; box-shadow:3px 3px 0 var(--ink); transition:transform .08s, box-shadow .08s; }
.toon .small:active { transform:translate(3px,3px); box-shadow:0 0 0 var(--ink); }
.toon .small.sec { background:var(--yellow); }
.toon .small.clear { background:#fff; }
.toon .err { background:#fff; border:3px solid var(--ink); border-radius:14px; padding:10px 14px; box-shadow:4px 4px 0 var(--pink); font-weight:600; color:#b00020; }
.toon .out { display:flex; flex-direction:column; gap:34px; min-width:0; }
.toon .bubble { position:relative; background:#fff; border:4px solid var(--ink); border-radius:26px; box-shadow:8px 8px 0 var(--ink); padding:20px; min-width:0; }
.toon .bubble::before { content:""; position:absolute; left:38px; bottom:-28px; border-style:solid; border-width:28px 16px 0 16px; border-color:var(--ink) transparent transparent transparent; }
.toon .bubble::after { content:""; position:absolute; left:43px; bottom:-18px; border-style:solid; border-width:20px 11px 0 11px; border-color:#fff transparent transparent transparent; }
.toon .bubble.b { background:#e8f7ff; }
.toon .bubble.b::after { border-top-color:#e8f7ff; }
.toon .bhead { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:12px; }
.toon .tag { font-family:'Bangers',cursive; letter-spacing:1.5px; font-size:1.15rem; background:var(--yellow); border:3px solid var(--ink); border-radius:10px; padding:2px 10px; transform:rotate(-2deg); display:inline-block; }
.toon .count { font-weight:600; font-size:.85rem; background:#f0f0f0; border:2px solid var(--ink); border-radius:8px; padding:2px 8px; }
.toon .count.over { background:#ffcdd2; color:#d6002f; border-color:#d6002f; }
.toon .body { white-space:pre-wrap; overflow-wrap:anywhere; max-width:66ch; line-height:1.55; }
.toon .body-edit { width:100%; min-height:160px; font:inherit; border:3px dashed var(--ink); border-radius:14px; padding:10px; }
.toon .subj { font-weight:600; border-bottom:3px dashed var(--ink); padding-bottom:8px; margin-bottom:12px; font-size:1.05rem; }
.toon .subjects { transform:rotate(.4deg); }
.toon .subjects label { display:flex; gap:10px; align-items:flex-start; cursor:pointer; font-weight:500; margin-top:8px; background:#fff8e7; padding:8px 12px; border-radius:12px; border:2px solid var(--ink); }
.toon .subjects input { width:20px; height:20px; accent-color:var(--pink); margin-top:2px; flex:none; }
.toon .tip { background:var(--green); border:4px solid var(--ink); border-radius:18px; box-shadow:6px 6px 0 var(--ink); padding:14px 18px; font-weight:600; line-height:1.45; }
.toon .empty { text-align:center; padding:36px 20px; font-weight:500; font-size:1.1rem; line-height:1.5; }
.toon .api-modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,.6); display:flex; align-items:center; justify-content:center; z-index:100; padding:16px; }
.toon .api-modal { background:#fff; border:4px solid var(--ink); border-radius:24px; box-shadow:10px 10px 0 var(--ink); max-width:480px; width:100%; padding:22px; }
@keyframes toonBounce { from { transform:translateY(0) rotate(-4deg);} to { transform:translateY(-14px) rotate(4deg);} }
.toon .bounce { animation:toonBounce .5s ease-in-out infinite alternate; }
@media (prefers-reduced-motion:reduce){ .toon .bounce{ animation:none; } .toon *{ transition:none !important; } }
`;

function Mascot({ busy }) {
  return (
    <svg viewBox="0 0 120 108" width="100" height="90" className={busy ? "bounce" : ""} aria-hidden="true">
      <rect x="10" y="22" width="100" height="78" rx="12" fill="#fff" stroke="#111" strokeWidth="5" />
      <path d="M12 28 L60 64 L108 28 Z" fill="#3ec1ff" stroke="#111" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="44" cy="80" r="8" fill="#fff" stroke="#111" strokeWidth="4" />
      <circle cx="76" cy="80" r="8" fill="#fff" stroke="#111" strokeWidth="4" />
      <circle cx="46" cy="81" r="3.5" fill="#111" />
      <circle cx="78" cy="81" r="3.5" fill="#111" />
      <circle cx="31" cy="90" r="4" fill="#ff5c8a" />
      <circle cx="89" cy="90" r="4" fill="#ff5c8a" />
      <path d="M52 91 Q60 98 68 91" fill="none" stroke="#111" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function Bubble({ title, text, subject, limit, variant, onUpdateText }) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(text);

  useEffect(() => {
    setContent(text);
  }, [text]);

  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const chars = content.length;
  const over = limit > 0 && chars > limit;

  async function copy() {
    const full = subject ? "Subject: " + subject + "\n\n" + content : content;
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      alert("Copy failed. Select the text and copy it by hand.");
    }
  }

  function handleBlur() {
    setIsEditing(false);
    if (onUpdateText) onUpdateText(content);
  }

  return (
    <div className={"bubble " + (variant || "")}>
      <div className="bhead">
        <span className="tag">{title}</span>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span className={"count" + (over ? " over" : "")}>
            {limit > 0 ? `${chars} / ${limit} chars` : `${words} words`}
          </span>
          {over && <span style={{ color: "#d6002f", fontWeight: 700, fontSize: "0.8rem" }}>⚠️ Exceeds limit</span>}
        </div>
      </div>
      {subject && <div className="subj">Subject: {subject}</div>}

      {isEditing ? (
        <textarea
          className="body-edit"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onBlur={handleBlur}
          autoFocus
        />
      ) : (
        <div className="body">{content}</div>
      )}

      <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <button className="small" onClick={copy}>
          {copied ? "Copied! ✨" : subject ? "Copy with subject" : "Copy"}
        </button>
        <button
          className="small sec"
          onClick={() => {
            if (isEditing) handleBlur();
            else setIsEditing(true);
          }}
        >
          {isEditing ? "Done Editing" : "Tweak / Edit"}
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const [channel, setChannel] = useState(CHANNELS[0]);
  const [f, setF] = useState({
    me: "Rahul, final-year CS student at JNTU Hyderabad",
    recipient: "Priya Sharma, Eng Manager at Razorpay, wrote a post on scaling payments",
    purpose: "Ask for a 15-minute career chat & referral",
    keyPoints: "Built a distributed payments simulation. Targeting backend internships at Razorpay.",
    action: "Reply with a time for a quick 10-minute call",
    tone: TONES[0],
    length: LENGTHS[1],
    language: LANGS[0],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [subjIdx, setSubjIdx] = useState(0);

  // Optional API key storage
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("outreach_gemini_key") || "");
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ready = f.me.trim() && f.recipient.trim() && f.purpose.trim();

  function loadPreset(preset) {
    setChannel(preset.channel);
    setF({ ...preset.f });
    setResult(null);
  }

  function handleSaveKey() {
    setApiKey(tempKey.trim());
    localStorage.setItem("outreach_gemini_key", tempKey.trim());
    setShowKeyModal(false);
  }

  async function generate() {
    setLoading(true);
    setError("");
    setResult(null);
    setSubjIdx(0);

    try {
      const length = channel.limit ? `Under ${channel.limit} characters` : f.length;

      // First try local expert generator (or Gemini if key provided)
      const data = await generateOutreach({
        ...f,
        length,
        type: channel.api,
        apiKey: apiKey
      });

      if (!data || !data.versionA) {
        throw new Error("Could not generate drafts. Please try again.");
      }

      setResult(data);
    } catch (e) {
      setError(e.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const subject = channel.subject && result?.subjects?.length ? result.subjects[subjIdx] : undefined;

  return (
    <main className="toon">
      <style>{CSS}</style>
      <div className="wrap">
        {/* Header */}
        <div className="head">
          <div className="head-left">
            <Mascot busy={loading} />
            <div>
              <h1>Outreach Desk</h1>
              <p className="sub">
                Tell me who you are writing to and why. I will scribble two high-converting, human drafts you can send.
              </p>
            </div>
          </div>
          <div className="head-actions">
            <button
              className="small sec"
              onClick={() => {
                setTempKey(apiKey);
                setShowKeyModal(true);
              }}
              title="Configure Gemini API Key (Optional)"
            >
              {apiKey ? "🔑 Gemini Connected" : "⚡ Built-in Engine (Click for Gemini)"}
            </button>
            <button
              className="small clear"
              onClick={() => {
                setF({
                  me: "",
                  recipient: "",
                  purpose: "",
                  keyPoints: "",
                  action: "",
                  tone: TONES[0],
                  length: LENGTHS[1],
                  language: LANGS[0],
                });
                setResult(null);
              }}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Quick Presets Bar */}
        <div className="presets-bar">
          <span className="presets-label">⚡ Quick Examples:</span>
          {PRESETS.map((p, i) => (
            <button key={i} type="button" className="pill chip" onClick={() => loadPreset(p)}>
              {p.name}
            </button>
          ))}
        </div>

        {/* Main Grid */}
        <div className="layout">
          {/* Form Side */}
          <section className="card form" aria-label="Brief">
            <div>
              <span className="l">Where is it going?</span>
              <div className="pills">
                {CHANNELS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={"pill" + (c.id === channel.id ? " on" : "")}
                    onClick={() => setChannel(c)}
                  >
                    {c.label} {c.limit ? `(${c.limit} chars max)` : ""}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="l" htmlFor="me">About you</label>
              <textarea
                id="me"
                rows={2}
                placeholder="Rahul, final-year CS student at JNTU Hyderabad"
                value={f.me}
                onChange={set("me")}
              />
            </div>

            <div>
              <label className="l" htmlFor="recipient">Who you are writing to</label>
              <textarea
                id="recipient"
                rows={2}
                placeholder="Priya Sharma, Eng Manager at Razorpay, wrote a post on scaling payments"
                value={f.recipient}
                onChange={set("recipient")}
              />
            </div>

            <div>
              <label className="l" htmlFor="purpose">Purpose</label>
              <input
                id="purpose"
                type="text"
                placeholder="Ask for a 15-minute career chat"
                value={f.purpose}
                onChange={set("purpose")}
              />
              <div className="pills" style={{ marginTop: 8 }}>
                {PURPOSES.map((p) => (
                  <button key={p} type="button" className="pill chip" onClick={() => setF({ ...f, purpose: p })}>
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="l" htmlFor="points">Points to include</label>
              <textarea
                id="points"
                rows={3}
                placeholder="Built a full-stack marketplace. Targeting backend internships."
                value={f.keyPoints}
                onChange={set("keyPoints")}
              />
            </div>

            <div>
              <label className="l" htmlFor="action">What should they do next?</label>
              <input
                id="action"
                type="text"
                placeholder="Reply with a time for a quick call"
                value={f.action}
                onChange={set("action")}
              />
            </div>

            <div className="row3">
              <div>
                <label className="l" htmlFor="tone">Tone</label>
                <select id="tone" value={f.tone} onChange={set("tone")}>
                  {TONES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="l" htmlFor="length">Length</label>
                <select id="length" value={f.length} onChange={set("length")} disabled={channel.limit > 0}>
                  {LENGTHS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="l" htmlFor="language">Language</label>
                <select id="language" value={f.language} onChange={set("language")}>
                  {LANGS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <button className="btn" onClick={generate} disabled={loading || !ready}>
              {loading ? "Scribbling drafts..." : "Write my drafts!"}
            </button>

            {error && <div className="err">{error}</div>}
          </section>

          {/* Output Side */}
          <section className="out" aria-label="Drafts">
            {!result && !loading && (
              <div className="card empty">
                Fill in the brief and hit the big purple button. Your drafts pop up here in speech bubbles!
                <div style={{ marginTop: 12, fontSize: "0.95rem", color: "#666" }}>
                  💡 Tip: Try clicking one of the <strong>Quick Examples</strong> above to see it in action immediately.
                </div>
              </div>
            )}

            {loading && (
              <div className="card empty" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <Mascot busy={true} />
                <div>Hold tight, crafting human-sounding drafts with zero corporate fluff...</div>
              </div>
            )}

            {result && (
              <>
                {channel.subject && result.subjects?.length > 0 && (
                  <div className="card subjects">
                    <span className="l">Pick a subject line</span>
                    {result.subjects.map((s, i) => (
                      <label key={i}>
                        <input
                          type="radio"
                          name="subj"
                          checked={i === subjIdx}
                          onChange={() => setSubjIdx(i)}
                        />
                        <span>{s}</span>
                      </label>
                    ))}
                  </div>
                )}

                <Bubble
                  title="Version A: short and sweet"
                  text={result.versionA}
                  subject={subject}
                  limit={channel.limit}
                  onUpdateText={(newText) => setResult({ ...result, versionA: newText })}
                />

                <Bubble
                  title="Version B: warm and chatty"
                  text={result.versionB}
                  subject={subject}
                  limit={channel.limit}
                  variant="b"
                  onUpdateText={(newText) => setResult({ ...result, versionB: newText })}
                />

                {result.tip && <div className="tip">💡 <strong>Strategy Tip:</strong> {result.tip}</div>}
              </>
            )}
          </section>
        </div>
      </div>

      {/* Optional Gemini API Key Modal */}
      {showKeyModal && (
        <div className="api-modal-overlay" onClick={() => setShowKeyModal(false)}>
          <div className="api-modal" onClick={(e) => e.stopPropagation()}>
            <span className="l" style={{ fontSize: "1.4rem", color: "var(--purple)" }}>
              🔑 Gemini API Key (Optional)
            </span>
            <p style={{ margin: "8px 0 14px", fontSize: "0.95rem", lineHeight: 1.4 }}>
              The site works 100% out of the box with our built-in copywriting engine! If you want to connect live frontier Gemini models, paste your Google AI Studio API key below:
            </p>
            <input
              type="text"
              placeholder="AIzaSy..."
              value={tempKey}
              onChange={(e) => setTempKey(e.target.value)}
              style={{ marginBottom: 14 }}
            />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              {apiKey && (
                <button
                  className="small clear"
                  onClick={() => {
                    setTempKey("");
                    setApiKey("");
                    localStorage.removeItem("outreach_gemini_key");
                    setShowKeyModal(false);
                  }}
                >
                  Remove Key
                </button>
              )}
              <button className="small" onClick={handleSaveKey}>
                Save Key
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
