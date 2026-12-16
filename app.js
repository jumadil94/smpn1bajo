class SchoolPortalApp {
  constructor(data) {
    this.data = data;
    this.currentPillar = 0;
    this.deferredInstallPrompt = null;
    this.detailModal = new bootstrap.Modal(document.getElementById('detailModal'));

    this.initHero();
    this.renderStaff('all');
    this.renderAnnouncements();
    this.renderNews();
    this.initThemeSwitcher();
    this.initNavbarBehavior();
    this.initScrollReveal();
    this.initPWA();
  }

  /* 1. HERO SHOWCASE */
  initHero() {
    const dotsContainer = document.getElementById('heroDots');
    dotsContainer.innerHTML = this.data.pillars
      .map((_, idx) => `<button class="hero-dot-btn ${idx === 0 ? 'active' : ''}" data-pillar="${idx}" aria-label="Slide ${idx + 1}"></button>`)
      .join('');

    dotsContainer.querySelectorAll('.hero-dot-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        this.setPillar(Number(e.currentTarget.dataset.pillar));
      });
    });

    document.getElementById('prevBtn').addEventListener('click', () => this.setPillar(this.currentPillar - 1));
    document.getElementById('nextBtn').addEventListener('click', () => this.setPillar(this.currentPillar + 1));

    this.setPillar(0, false);
  }

  setPillar(index, animate = true) {
    const total = this.data.pillars.length;
    this.currentPillar = (index + total) % total;
    const item = this.data.pillars[this.currentPillar];

    const bgLayer = document.getElementById('bgLayer');
    const charLayer = document.getElementById('characterLayer');
    const charImg = document.getElementById('characterImg');

    if (animate) bgLayer.classList.add('is-switching');
    setTimeout(() => {
      bgLayer.style.backgroundImage = `url('${item.bgImage}')`;
      bgLayer.classList.remove('is-switching');
    }, animate ? 160 : 0);

    document.getElementById('watermarkText').textContent = item.watermark;
    document.getElementById('pillarCategory').textContent = item.category;
    document.getElementById('pillarTitle').textContent = item.title;
    document.getElementById('pillarDesc').textContent = item.description;
    document.getElementById('statMetric').textContent = item.statMetric;
    document.getElementById('statYear').textContent = item.statYear;
    document.getElementById('statNote').textContent = item.statNote;

    charLayer.classList.remove('animate-forward');
    void charLayer.offsetWidth;
    charImg.src = item.characterImage;
    charLayer.classList.add('animate-forward');

    document.querySelectorAll('.hero-dot-btn').forEach((dot, idx) => {
      dot.classList.toggle('active', idx === this.currentPillar);
    });
  }

  /* 2. PERANGKAT SEKOLAH (DENGAN FILTER & ONERROR FALLBACK) */
  renderStaff(filterGroup) {
    const grid = document.getElementById('staffGrid');
    const filtered = filterGroup === 'all'
      ? this.data.staff
      : this.data.staff.filter((person) => person.group === filterGroup);

    grid.innerHTML = filtered
      .map((person, idx) => {
        const initials = person.name.replace(/[^A-Z]/g, '').slice(0, 2) || 'SN';
        const fallbackSvg = `data:image/svg+xml;utf8,${encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#1e293b"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="#d4af37" font-family="sans-serif" font-size="48" font-weight="bold">${initials}</text></svg>`
        )}`;

        return `
        <div class="col-sm-6 col-lg-4">
          <article class="staff-card rounded-4 overflow-hidden h-100 d-flex flex-column">
            <div class="staff-photo-wrap">
              <img src="${person.photo}" alt="${person.name}" loading="lazy" onerror="this.onerror=null;this.src='${fallbackSvg}';" />
            </div>
            <div class="p-4 flex-grow-1 d-flex flex-column">
              <div class="staff-role-pill text-uppercase mb-1">${person.role}</div>
              <h3 class="h5 fw-bold mb-1">${person.name}</h3>
              <div class="small section-text mb-3">${person.subject}</div>
              <button class="btn btn-sm btn-outline-accent rounded-pill mt-auto align-self-start px-3" data-staff-idx="${idx}" data-group="${filterGroup}">
                Lihat Profil
              </button>
            </div>
          </article>
        </div>`;
      })
      .join('');

    // Bind filter buttons once
    if (!this.staffFilterBound) {
      this.staffFilterBound = true;
      document.querySelectorAll('[data-staff-filter]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          document.querySelectorAll('[data-staff-filter]').forEach((b) => b.classList.remove('active'));
          e.currentTarget.classList.add('active');
          this.renderStaff(e.currentTarget.dataset.staffFilter);
        });
      });
    }

    // Bind detail modal
    grid.querySelectorAll('[data-staff-idx]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const person = filtered[Number(e.currentTarget.dataset.staffIdx)];
        document.getElementById('modalTitle').textContent = person.name;
        document.getElementById('modalSubtitle').textContent = `${person.role} • NIP: ${person.nip}`;
        document.getElementById('modalContent').textContent = person.bio;
        this.detailModal.show();
      });
    });
  }

  /* 3. PENGUMUMAN */
  renderAnnouncements() {
    const list = document.getElementById('announcementList');
    list.innerHTML = this.data.announcements
      .map(
        (item) => `
        <article class="announcement-card p-4 rounded-4">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge rounded-pill badge-urgent">${item.tag}</span>
            <small class="section-text">${item.date}</small>
          </div>
          <h3 class="h6 fw-bold mb-2">${item.title}</h3>
          <p class="small section-text mb-0">${item.summary}</p>
        </article>`
      )
      .join('');
  }

  /* 4. BERITA */
  renderNews() {
    const grid = document.getElementById('newsGrid');
    grid.innerHTML = this.data.news
      .map(
        (item, idx) => `
        <div class="col-md-6">
          <article class="news-card rounded-4 overflow-hidden h-100 d-flex flex-column">
            <img src="${item.image}" alt="${item.title}" class="news-thumb" loading="lazy" />
            <div class="p-4 d-flex flex-column flex-grow-1">
              <div class="d-flex justify-content-between small section-text mb-2">
                <span class="fw-semibold" style="color: var(--accent-color);">${item.category}</span>
                <span>${item.date}</span>
              </div>
              <h3 class="h6 fw-bold mb-2">${item.title}</h3>
              <p class="small section-text mb-3">${item.excerpt}</p>
              <button class="btn btn-sm btn-outline-accent rounded-pill mt-auto align-self-start px-3" data-news-idx="${idx}">
                Baca Selengkapnya
              </button>
            </div>
          </article>
        </div>`
      )
      .join('');

    grid.querySelectorAll('[data-news-idx]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const news = this.data.news[Number(e.currentTarget.dataset.newsIdx)];
        document.getElementById('modalTitle').textContent = news.title;
        document.getElementById('modalSubtitle').textContent = `${news.category} • ${news.date}`;
        document.getElementById('modalContent').textContent = news.excerpt;
        this.detailModal.show();
      });
    });
  }

  /* 5. THEME SWITCHER & NAVBAR */
  initThemeSwitcher() {
    const buttons = document.querySelectorAll('[data-theme-value]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const theme = btn.dataset.themeValue;
        document.documentElement.setAttribute('data-school-theme', theme);
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  }

  initNavbarBehavior() {
    const navbar = document.getElementById('mainNavbar');
    const navCollapse = document.getElementById('navbarMenu');

    window.addEventListener('scroll', () => {
      navbar.classList.toggle('is-scrolled', window.scrollY > 30);
    }, { passive: true });

    // Tutup otomatis menu hamburger mobile saat item diklik
    navCollapse.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
        if (bsCollapse) bsCollapse.hide();
      });
    });
  }

  /* 6. RESPONSIVE SCROLL REVEAL */
  initScrollReveal() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.dataset.revealDelay || 0;
            setTimeout(() => entry.target.classList.add('is-visible'), Number(delay));
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el));
  }

  /* 7. PWA SERVICE WORKER & INSTALL PROMPT */
  initPWA() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('Service Worker gagal didaftarkan:', err);
      });
    }

    const installBtn = document.getElementById('installPwaBtn');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      installBtn.classList.remove('d-none');
      installBtn.classList.add('d-inline-flex');
    });

    installBtn.addEventListener('click', async () => {
      if (!this.deferredInstallPrompt) return;
      this.deferredInstallPrompt.prompt();
      await this.deferredInstallPrompt.userChoice;
      this.deferredInstallPrompt = null;
      installBtn.classList.add('d-none');
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new SchoolPortalApp(SCHOOL_DATA);
});
