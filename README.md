# BigQuery Release Notes Dashboard & Tweet Studio

A modern, high-performance web application built with Python Flask and vanilla HTML, CSS, and JavaScript. This tool tracks live Google Cloud BigQuery release notes, parses and splits them into individual updates, and provides an interactive **Tweet Studio** to draft, optimize, and share updates on X (Twitter) using official Web Intents.

---

## ✨ Features

- **🚀 Live Feed Integration**: Fetches release notes directly from the official Google Cloud BigQuery feed.
- **⚡ Smart Caching**: Backend-level caching (10-minute expiry) prevents API rate limits and ensures sub-second page loads.
- **🔄 Force Refresh**: A glowing refresh button with a CSS-spinner animation that requests a cache-bypass fetch.
- **🔍 Advanced Filtering & Search**: Instant client-side search across title text, dates, and types, with dedicated filter pills (Features, Changes, Deprecated, Resolved).
- **🔧 Interactive Tweet Studio**:
  - **Auto-drafting Tone Presets**: Technical, Excited (hype), and Minimalist presets that automatically format the tweet and intelligently truncate description text to fit Twitter's limit.
  - **Live Character Counter**: Dynamic circular progress meter and numeric character tracker showing proximity to the 280-character limit.
  - **Realistic Post Mockup**: Live-synced dark-mode X (Twitter) post preview with highlighted hashtags, handles, and URLs.
  - **Official X Share**: Direct routing to Twitter Web Intent with URL-encoded draft text.
- **🎨 Premium Dark Theme**: Built with CSS variables, featuring glowing indicators, card scale transitions, glassmorphism containers, and shimmer loading skeletons.

---

## 📁 Directory Structure

```text
bq-releases-notes/
├── app.py                      # Flask Backend Server (caches & parses Atom feed)
├── requirements.txt            # Python Dependencies
├── README.md                   # Project Documentation
├── templates/
│   └── index.html              # Modern, single-page responsive interface
├── static/
│   ├── css/
│   │   └── style.css           # Custom design system with variables & animations
│   └── js/
│       └── app.js              # State management, draft generators, & UI controllers
└── output/
    └── design_plan.md          # Project Design Plan
```

---

## 🛠️ Installation & Setup

### Prerequisites
- Python 3.8 or higher installed on your system.

### 1. Clone or Copy the Workspace
Navigate to the root directory `C:\agy\bq-releases-notes` in your terminal.

### 2. Create a Virtual Environment (Optional but recommended)
```bash
python -m venv venv
venv\Scripts\activate
```

### 3. Install Dependencies
```bash
python -m pip install -r requirements.txt
```

### 4. Start the Application
Run the Flask server:
```bash
python app.py
```
By default, the server will bind to all interfaces at `http://localhost:5000`.

---

## 📖 How to Use

1. **Browse updates**: Check the left sidebar for a scrollable feed of release notes. A pulsing green dot indicates active connection status.
2. **Filter & Search**: Type keywords in the search bar or click the category pills (e.g. *Features*, *Changes*) to narrow down updates.
3. **Select Note**: Click any release note card. The center pane will display the official release details, links, and code snippets.
4. **Draft Tweet**: In the **Tweet Studio** (right panel), choose a preset style (*Technical*, *Excited*, or *Minimal*). Customize the generated text in the editor.
5. **Verify Limit**: Observe the circular progress ring. It turns yellow when close to the limit and red if the tweet exceeds 280 characters.
6. **Share on X**: Click the **Post to X** button to open a pre-populated composition window on Twitter/X.
