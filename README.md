# 📬 Outreach Desk — AI Professional Outreach Writer

A high-converting, human-sounding AI outreach message writer crafted with a vibrant retro-comic ("toon") aesthetic. 

Built to eliminate corporate fluff, buzzwords, and robotic AI templates. Generates concise and warm drafts for emails, LinkedIn connection requests (strictly respecting the 300-character limit), direct messages, and InMails.

---

## ✨ Features

- **Cartoon / Neo-Brutalist Aesthetic**: Styled with bold comic typography (`Bangers` & `Fredoka`), halftone dot background, animated smiling envelope mascot, and speech bubbles with tails.
- **Strict Copywriting Rules**:
  - Personalized hooks (never *"I hope this email finds you well"*).
  - Zero generic jargon (*"synergy"*, *"passionate"*, *"leverage"*).
  - Single crisp call-to-action (CTA).
  - 300-character limit enforcement for LinkedIn connection requests with live char tracker.
- **Multiple Draft Variations**:
  - **Version A**: Short & sweet (concise, high-impact).
  - **Version B**: Warm & chatty (story-driven, relational).
  - **Subject Line Picker**: 3 tailored subject options for emails and InMails.
  - **Tactical Strategy Tip**: Recommended day, time, and follow-up cadence.
- **Multi-Language**: Native English, natural Hinglish, Hindi, and Telugu.
- **Dual Engine**:
  - ⚡ **Instant Built-in AI Engine**: Works 100% out of the box with zero setup or API keys required.
  - 🔑 **Live Gemini Integration**: Optional popover to connect your Google AI Studio API key.
- **Quick Example Presets**: 1-click test scenarios (Referral Request, 300-char LinkedIn Connection, 5-day Follow-up, Hinglish networking).
- **Inline Editing & 1-Click Copy**: Edit drafts directly inside the speech bubble before copying.

---

## 🛠️ Tech Stack

- **React 19**
- **Vite 5**
- **CSS3** (Custom neo-brutalist variables & keyframe animations)
- **GitHub Actions & GitHub Pages** for automated CI/CD deployment

---

## 🚀 Getting Started Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Dev Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Production Build
```bash
npm run build
```

---

## 🌐 Deployment to GitHub Pages

This repository comes pre-configured with a GitHub Actions workflow (`.github/workflows/deploy.yml`).

1. Create a repository on [GitHub](https://github.com/new).
2. Push your code:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of Outreach Desk"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
   git push -u origin main
   ```
3. In your GitHub repository:
   - Go to **Settings** > **Pages**.
   - Under **Build and deployment > Source**, select **GitHub Actions**.
4. The site will be built and published automatically at `https://<YOUR_USERNAME>.github.io/<YOUR_REPO_NAME>/`!

Alternatively, deploy manually via:
```bash
npm run deploy
```
