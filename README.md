# Sumit Kumar - UI/UX & Product Designer Portfolio

A modern, high-performance portfolio website for **Sumit Kumar** (UI/UX Designer & Product Designer), inspired by the layout, micro-interactions, and aesthetics of [rammehta.netlify.app](https://rammehta.netlify.app/).

---

## 🚀 Live Features

- **Theme Mode Switcher**: Seamless Dark and Light theme toggle with `localStorage` persistence and OS color scheme auto-detection.
- **Interactive Terminal Snippet**: Developer-styled quickstart box with tabs (`All`, `Mobile Apps`, `Web Platforms`, `Design Systems`, `Figma`), format toggle (`PDF` / `MD`), and one-click copy to clipboard.
- **Dynamic Project Showcase**: Sourced directly from `data/projects.json` with instant category filtering and animated card transitions.
- **Modal Lightbox**: Clean overlay modal providing comprehensive case study details, key metrics, and Behance links.
- **Expertise Matrix**: Categorized skill pills (UX/UI Design, User Research & Strategy, Vector Software, AI & Smart Workflows).
- **Smooth Animations & ScrollSpy**: IntersectionObserver-driven scroll reveal effects, animated numerical stat counters, and automatic navbar link highlighting.
- **Resume Integration**: Direct download button linked to `assets/Sumit_Kumar_Resume.pdf`.
- **Contact Form & Social Connectivity**: Direct integration for Email, Phone (+91 8819903815), LinkedIn, and Behance.

---

## 📁 Project Directory Structure

```
sumit-portfolio/
├── index.html                  # Semantic HTML5 master document
├── css/
│   ├── reset.css              # Modern CSS reset
│   ├── variables.css          # Design tokens, theme variables (Dark/Light)
│   ├── base.css               # Typography, global utilities & scrollbar
│   ├── components.css         # Buttons, badges, terminal box, cards, modal
│   └── sections.css           # Header, hero, about, projects, timeline, footer
├── js/
│   ├── main.js                # Theme toggle, terminal copy, project rendering & modal
│   ├── nav.js                 # Mobile drawer, scrollspy, header sticky blur
│   └── animations.js          # IntersectionObserver reveals & stat counters
├── assets/
│   ├── icons/                 # SVG vector icons (Figma, Behance, LinkedIn, etc.)
│   ├── images/                # SVG interface previews and avatar
│   └── Sumit_Kumar_Resume.pdf # Official resume PDF
├── data/
│   └── projects.json          # Structured project data
└── README.md
```

---

## 🛠️ How to Customize

### 1. Adding or Editing Projects
All projects are stored in `data/projects.json`. To add or modify a project:
```json
{
  "id": "my-project",
  "title": "Project Title",
  "category": "Web Platform",
  "categorySlug": "web",
  "year": "2026",
  "client": "Client Name",
  "location": "India",
  "description": "Short project summary...",
  "metrics": [
    { "value": "+30%", "label": "Conversion" }
  ],
  "highlights": [
    "Key achievement 1",
    "Key achievement 2"
  ],
  "tools": ["Figma", "User Research"],
  "watermark": "PR",
  "demoUrl": "http://behance.net/sumitprajapti"
}
```

### 2. Changing Theme Colors
Edit `css/variables.css` to customize the accent color (`--color-accent`), backgrounds, and typography.

---

## 🌐 Deployment to Netlify / GitHub Pages

### Netlify Deployment
1. Connect this folder or Git repository to [Netlify](https://netlify.com).
2. Set the publish directory to `/` (root).
3. Click **Deploy Site**.

### Local Preview
You can run any local static server:
```bash
# Python
python -m http.server 8080

# Node.js
npx serve .
```
Then visit `http://localhost:8080`.
