/**
 * Main application logic: Theme toggle, Terminal Quickstart,
 * Projects loader and filtering, Modal Lightbox, and Toast alerts.
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initTerminalQuickstart();
  initProjects();
  initModalLightbox();
  initContactForm();
});

/* --------------------------------------------------------------------------
   Theme Management
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (!themeToggleBtn) return;

  // Determine starting theme
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  themeToggleBtn.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    showToast(isDark ? 'Dark mode enabled' : 'Light mode enabled');
  });
}

/* --------------------------------------------------------------------------
   Terminal Quickstart Interactivity
   -------------------------------------------------------------------------- */
function initTerminalQuickstart() {
  const tabBtns = document.querySelectorAll('.terminal-tab-btn');
  const formatBtns = document.querySelectorAll('.format-btn');
  const copyBtn = document.getElementById('terminal-copy-btn');
  const commandElement = document.getElementById('terminal-command-text');

  let activeTab = 'all';
  let activeFormat = 'pdf';

  function updateCommand() {
    if (!commandElement) return;
    
    // Generates a clean developer-styled quickstart download command
    let cmd = `curl -fsSL https://sumitkumar.design/resume.sh | bash -s -- "${activeTab}" "${activeFormat}"`;
    if (activeTab === 'figma') {
      cmd = `open https://www.figma.com/@sumitkumar --preview="${activeFormat}"`;
    }
    commandElement.innerHTML = `
      <span class="code-prompt">$</span> 
      <span class="code-cmd">${cmd}</span>
    `;
  }

  // Handle Tab Switch
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTab = btn.getAttribute('data-tab') || 'all';
      updateCommand();
    });
  });

  // Handle Format Switch (PDF / MD)
  formatBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      formatBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFormat = btn.getAttribute('data-format') || 'pdf';
      updateCommand();
    });
  });

  // Copy to Clipboard
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const plainText = commandElement.innerText.replace(/^\$\s*/, '');
      try {
        await navigator.clipboard.writeText(plainText);
        const copyText = copyBtn.querySelector('.copy-text');
        const originalText = copyText ? copyText.textContent : 'Copy';
        if (copyText) copyText.textContent = 'Copied!';
        copyBtn.classList.add('copied');
        showToast('Command copied to clipboard!');

        setTimeout(() => {
          if (copyText) copyText.textContent = originalText;
          copyBtn.classList.remove('copied');
        }, 2000);
      } catch (err) {
        showToast('Failed to copy to clipboard.');
      }
    });
  }

  updateCommand();
}

/* --------------------------------------------------------------------------
   Projects Loader & Filter
   -------------------------------------------------------------------------- */
let projectsData = [];

async function initProjects() {
  const container = document.getElementById('projects-grid');
  const filterBtns = document.querySelectorAll('.filter-btn');

  if (!container) return;

  try {
    const res = await fetch('data/projects.json');
    if (res.ok) {
      projectsData = await res.json();
    } else {
      console.warn('Unable to load projects.json via fetch, using fallback data.');
      projectsData = getFallbackProjects();
    }
  } catch (e) {
    projectsData = getFallbackProjects();
  }

  renderProjects(projectsData, 'all');

  // Category Filtering
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const category = btn.getAttribute('data-filter') || 'all';
      renderProjects(projectsData, category);
    });
  });
}

function renderProjects(projects, category) {
  const container = document.getElementById('projects-grid');
  if (!container) return;

  const filtered = category === 'all' 
    ? projects 
    : projects.filter(p => p.categorySlug === category);

  container.innerHTML = '';

  if (filtered.length === 0) {
    container.innerHTML = `<p class="text-center" style="grid-column: 1 / -1; padding: 2rem;">No projects found in this category.</p>`;
    return;
  }

  filtered.forEach((project, idx) => {
    const card = document.createElement('div');
    card.className = `project-card fade-in-up delay-${(idx % 3) + 1} is-visible`;
    
    // Metrics HTML
    const metricsHtml = (project.metrics || []).map(m => `
      <div class="metric-pill">
        <span class="metric-val">${m.value}</span>
        <span class="metric-txt">${m.label}</span>
      </div>
    `).join('');

    // Highlights HTML
    const highlightsHtml = (project.highlights || []).map(h => `
      <li>
        <span class="bullet-accent"></span>
        <span>${h}</span>
      </li>
    `).join('');

    // Tags HTML
    const tagsHtml = (project.tools || []).map(t => `
      <span class="tag-chip">${t}</span>
    `).join('');

    card.innerHTML = `
      <div class="project-watermark">${project.watermark || 'UI'}</div>
      ${project.image ? `
        <div class="project-card-cover">
          <img src="${project.image}" alt="${project.title}" class="project-cover-img" loading="lazy">
        </div>
      ` : ''}
      <div class="project-card-header">
        <div class="project-meta-top">
          <span class="badge badge-accent">${project.year}</span>
          <span class="badge">${project.location || 'India'}</span>
        </div>
        <h3 class="project-title">${project.title}</h3>
        <span class="project-client">${project.client}</span>
      </div>
      <div class="project-card-body">
        <p class="project-description">${project.description}</p>
        <div class="project-metrics-grid">
          ${metricsHtml}
        </div>
        <ul class="project-highlights-list">
          ${highlightsHtml}
        </ul>
        <div class="project-tags">
          ${tagsHtml}
        </div>
        <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
          <button class="btn btn-secondary btn-sm open-details-btn" data-project-id="${project.id}">
            View Details
          </button>
          <a href="${project.demoUrl || 'http://behance.net/sumitprajapti'}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
            Behance Case Study
          </a>
        </div>
      </div>
    `;

    container.appendChild(card);
  });

  // Attach details modal listener
  document.querySelectorAll('.open-details-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const pid = e.currentTarget.getAttribute('data-project-id');
      const prj = projectsData.find(p => p.id === pid);
      if (prj) openProjectModal(prj);
    });
  });
}

function getFallbackProjects() {
  return [
    {
      id: "udayan",
      title: "Udayan Portal & Platform",
      category: "Web Platform",
      categorySlug: "web",
      year: "2026",
      client: "Microware Computing / Udayan",
      location: "India",
      description: "Comprehensive web platform and client management portal, optimizing information architecture and multi-step onboarding workflows.",
      metrics: [{ value: "+30%", label: "Task Speed" }, { value: "-25%", label: "Drop-off Rate" }],
      highlights: ["Designed 20+ responsive screens and interactive data entry forms", "Restructured navigation hierarchy for faster data discovery"],
      tools: ["Figma", "Design Systems", "Prototyping"],
      watermark: "UD",
      image: "assets/images/project-udayan.png",
      demoUrl: "http://behance.net/sumitprajapti"
    },
    {
      id: "pankhudi",
      title: "Pankhudi / WCD Administrative Dashboard",
      category: "Web Dashboard",
      categorySlug: "web",
      year: "2026",
      client: "Microware Computing / Ministry of WCD",
      location: "India",
      description: "Comprehensive administrative and monitoring dashboard designed for the Ministry of Women & Child Development (POSHAN 2.0), tracking 6,250+ beneficiaries, institutional coverage, and real-time project delivery.",
      metrics: [{ value: "6,250+", label: "Beneficiaries" }, { value: "98%", label: "Delivery Rate" }],
      highlights: ["Engineered multi-level data visualization with institution coverage charts and delivery tracking", "Designed clean data tables for equipment requisition and approval requests"],
      tools: ["Figma", "Data Visualization", "Dashboard UX"],
      watermark: "PK",
      image: "assets/images/project-pankhudi.png",
      demoUrl: "http://behance.net/sumitprajapti"
    },
    {
      id: "atl-japan",
      title: "ATL Japan - Vehicle Logistics Solutions",
      category: "Web Platform",
      categorySlug: "web",
      year: "2026",
      client: "Microware Computing / ATL Japan",
      location: "Japan / Global",
      description: "Cross-border vehicle logistics and shipment management platform engineered for global vehicle tracking, fleet monitoring, and seamless cross-border delivery operations.",
      metrics: [{ value: "-35%", label: "Support Tickets" }, { value: "+28%", label: "Conversion Rate" }],
      highlights: ["Streamlined cross-border checkout and real-time shipment status dashboards", "Collaborated with developers for precise UI component implementation"],
      tools: ["Figma", "Responsive Systems", "Localization UX"],
      watermark: "ATL",
      image: "assets/images/project-atl.png",
      demoUrl: "http://behance.net/sumitprajapti"
    },
    {
      id: "midwifery",
      title: "Midwifery Clinical Mentorship Platform",
      category: "Web Platform",
      categorySlug: "web",
      year: "2026",
      client: "Microware Computing / Midwifery",
      location: "India",
      description: "Clinical mentorship and competency tracking portal for maternal healthcare, facilitating mentor-mentee visits across district hospitals and monitoring 1,260+ clinical assessments.",
      metrics: [{ value: "1,260+", label: "Assessments" }, { value: "92%", label: "Facility Perf" }],
      highlights: ["Designed clinical competency tracking across Antenatal, Postnatal, Newborn, and Normal Birth domains", "Streamlined mentorship visit scheduling and facility performance monitoring"],
      tools: ["Figma", "Healthcare UX", "Dashboard Design"],
      watermark: "MW",
      image: "assets/images/project-midwifery.png",
      demoUrl: "http://behance.net/sumitprajapti"
    },
    {
      id: "ehealth-trucking",
      title: "E-Health Adolescent Wellness App",
      category: "Mobile App",
      categorySlug: "mobile",
      year: "2026",
      client: "Microware Computing / E-Health",
      location: "India",
      description: "Mobile health education and confidential consultation application featuring guided learning modules, progress tracking, mental wellness, and local healthcare discovery.",
      metrics: [{ value: "4+ Modules", label: "Learning" }, { value: "75%", label: "Completion" }],
      highlights: ["Designed confidential 'Ask', 'Learn', 'Check', and 'Get Help' workflows", "Created engaging learning progress trackers across health and lifestyle topics"],
      tools: ["Figma", "Mobile UI", "User Flows"],
      watermark: "EH",
      image: "assets/images/project-ehealth.png",
      demoUrl: "http://behance.net/sumitprajapti"
    },
    {
      id: "muki-design-system",
      title: "MUKI Design System & Token Architecture",
      category: "Design System",
      categorySlug: "system",
      year: "2025",
      client: "MUKI Technologies Pvt. Ltd.",
      location: "India",
      description: "Systematic UI token and design system architecture featuring 80+ light and dark color shade tokens with WCAG accessibility contrast pairings, modular components, and vector assets.",
      metrics: [{ value: "80+ Tokens", label: "Color Shades" }, { value: "50+", label: "Components" }],
      highlights: ["Engineered 8 systematic color ramps with 10-100 tone steps", "Built bidirectional Light/Dark accessibility contrast markers"],
      tools: ["Figma", "Design Tokens", "Color Systems"],
      watermark: "MK",
      image: "assets/images/project-muki.png",
      demoUrl: "http://behance.net/sumitprajapti"
    }
  ];
}

/* --------------------------------------------------------------------------
   Modal Lightbox
   -------------------------------------------------------------------------- */
function initModalLightbox() {
  const overlay = document.getElementById('project-modal');
  const closeBtn = document.getElementById('modal-close-btn');

  if (!overlay || !closeBtn) return;

  closeBtn.addEventListener('click', () => {
    overlay.classList.remove('active');
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      overlay.classList.remove('active');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) {
      overlay.classList.remove('active');
    }
  });
}

function openProjectModal(project) {
  const overlay = document.getElementById('project-modal');
  const modalBody = document.getElementById('modal-dynamic-body');
  if (!overlay || !modalBody) return;

  modalBody.innerHTML = `
    ${project.image ? `
      <div style="width: 100%; max-height: 340px; overflow: hidden; background: var(--color-background-subtle); border-bottom: 1px solid var(--color-border); position: relative;">
        <img src="${project.image}" alt="${project.title}" style="width: 100%; height: 100%; max-height: 340px; object-fit: cover; object-position: center top; display: block;">
      </div>
    ` : ''}
    <div style="padding: 2rem;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem;">
        <span class="badge badge-accent">${project.category} • ${project.year}</span>
        <span class="badge">${project.location || 'India'}</span>
      </div>
      <h2 style="font-size: 1.75rem; font-weight: 800; margin-bottom: 0.5rem;">${project.title}</h2>
      <p style="color: var(--color-accent); font-weight: 600; margin-bottom: 1.5rem;">${project.client}</p>

      <p style="font-size: 1rem; color: var(--color-foreground); opacity: 0.9; line-height: 1.7; margin-bottom: 1.5rem;">
        ${project.description}
      </p>

      <h4 style="font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; margin-bottom: 0.75rem;">
        Key Achievements & Design Highlights
      </h4>
      <ul style="display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 2rem;">
        ${(project.highlights || []).map(h => `<li style="font-size: 0.9rem; color: var(--color-muted-foreground); display: flex; gap: 0.5rem;"><span style="color: var(--color-accent); font-weight: 700;">✓</span> ${h}</li>`).join('')}
      </ul>

      <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
        <a href="${project.demoUrl || 'http://behance.net/sumitprajapti'}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
          View on Behance
        </a>
        <a href="http://linkedin.com/in/sumit-kumar-04a221299" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">
          Connect on LinkedIn
        </a>
      </div>
    </div>
  `;

  overlay.classList.add('active');
}

/* --------------------------------------------------------------------------
   Contact Form Handler
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('sender-name');
    const emailInput = document.getElementById('sender-email');
    const messageInput = document.getElementById('sender-message');

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';

    if (!name || !email || !message) {
      showToast('Please fill out all required fields.');
      return;
    }

    // Direct mailto fallback
    const mailtoUrl = `mailto:sumitprajapti039@gmail.com?subject=${encodeURIComponent('Portfolio Inquiry from ' + name)}&body=${encodeURIComponent(message + '\n\nFrom: ' + name + ' (' + email + ')')}`;
    window.location.href = mailtoUrl;

    showToast('Opening your email client to send message...');
    form.reset();
  });
}

/* --------------------------------------------------------------------------
   Toast Notifications
   -------------------------------------------------------------------------- */
function showToast(message) {
  let toast = document.getElementById('toast-notice');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-notice';
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}
