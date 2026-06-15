# BigQuery Release Notes Dashboard & Tweet Studio

This design document outlines the architecture, features, and UI/UX design for the BigQuery Release Notes web application. The application is built using a Python Flask backend and a modern, premium vanilla HTML/CSS/JS frontend.

## 🛠️ Architecture Overview

The system consists of two main parts:
1. **Flask Backend (`app.py`)**:
   - Serves the frontend application.
   - Exposes an API endpoint `/api/releases` that fetches, parses, and returns the BigQuery release notes feed.
   - Implements a cache (in-memory, e.g., 10-minute expiry) to prevent rate limits and ensure fast load times.
   - Supports a `force=true` query parameter to bypass the cache when the user clicks the "Refresh" button.
2. **Vanilla Frontend (`index.html`, `style.css`, `app.js`)**:
   - A modern, responsive dashboard styled with a premium dark mode, subtle glassmorphism, and smooth animations.
   - A list of release notes grouped by date and categorized by release type (e.g., Feature, Changed, Deprecated, Resolved).
   - An interactive "Tweet Studio" panel that opens when a release note is selected. It extracts text, generates automated draft templates (Technical, Excited, Minimalist), displays a character count warning, and opens Twitter/X Web Intent to post.

---

## 🎨 UI/UX Design System

To ensure a "WOW" effect, the frontend uses a premium tech-themed design system:

### Color Palette (GCP-inspired dark mode)
* **Background**: `#0b0f19` (Deep space blue)
* **Surface/Cards**: `#171e30` (Slate-blue container background)
* **Primary/Accent**: `#38bdf8` / `#818cf8` (Glowing cyan/indigo gradient)
* **Success/Feature**: `#34d399` (Emerald green)
* **Warning/Change**: `#fbbf24` (Amber yellow)
* **Text Primary**: `#f8fafc` (Off-white)
* **Text Secondary**: `#94a3b8` (Slate gray)

---

## 📂 Project Structure

```text
bq-releases-notes/
├── app.py                      # Flask Application Server
├── requirements.txt            # Python Dependencies
├── templates/
│   └── index.html              # Main Single-Page HTML Layout
├── static/
│   ├── css/
│   │   └── style.css           # Premium Vanilla CSS Styling
│   └── js/
│       └── app.js              # Interactive Frontend JS & Tweet Generator
└── output/
    └── design_plan.md          # This Design Document (Copied here for git context)
```
