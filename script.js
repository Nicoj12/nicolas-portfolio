/**
 * Nicolas Jacome Portfolio — Interactions
 * Dark mode, smooth scroll, experience tabs, reveal animations, skill tags
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'nj-portfolio-theme';
  const THEME_TRANSITION_MS = 320;
  const html = document.documentElement;

  // ——— Theme (Dark / Light) ———
  function getPreferredTheme() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function enableThemeTransition() {
    html.classList.add('theme-transition');
    window.setTimeout(() => {
      html.classList.remove('theme-transition');
    }, THEME_TRANSITION_MS);
  }

  function applyTheme(theme, animate = false) {
    if (animate) enableThemeTransition();

    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEY, theme);
    refreshIcons();
  }

  function initTheme() {
    applyTheme(getPreferredTheme(), false);

    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.addEventListener('click', () => {
        const next = html.classList.contains('dark') ? 'light' : 'dark';
        applyTheme(next, true);
      });
    }

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem(STORAGE_KEY)) {
        applyTheme(e.matches ? 'dark' : 'light', true);
      }
    });
  }

  // ——— Lucide Icons ———
  function refreshIcons() {
    if (typeof lucide !== 'undefined' && lucide.createIcons) {
      lucide.createIcons();
    }
  }

  // ——— Smooth Scroll (all in-page nav links) ———
  function getNavOffset() {
    return document.getElementById('navbar')?.offsetHeight ?? 64;
  }

  function scrollToSection(target, updateHash = true) {
    const navHeight = getNavOffset();
    const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 8;

    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });

    if (updateHash && target.id) {
      history.pushState(null, '', `#${target.id}`);
    }
  }

  function initSmoothScroll() {
    const scrollLinks = document.querySelectorAll(
      'a.nav-link[href^="#"], a.mobile-nav-link[href^="#"], a[href^="#"]:not(#download-resume)'
    );

    scrollLinks.forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;

        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        scrollToSection(target);
        closeMobileMenu();
        setActiveNavLink(href);
      });
    });

    // Restore position / highlight on load when hash present
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        window.setTimeout(() => {
          scrollToSection(target, false);
          setActiveNavLink(window.location.hash);
        }, 100);
      }
    }
  }

  function setActiveNavLink(hash) {
    document.querySelectorAll('.nav-link[href^="#"]').forEach((link) => {
      const isActive = link.getAttribute('href') === hash;
      link.classList.toggle('nav-link-active', isActive);
      link.classList.toggle('font-semibold', isActive);
    });
  }

  function initScrollSpy() {
    const sections = ['#education', '#experience', '#projects', '#skills', '#contact'];
    const navHeight = getNavOffset();

    const onScroll = () => {
      let current = '#hero';
      sections.forEach((id) => {
        const el = document.querySelector(id);
        if (!el) return;
        if (el.getBoundingClientRect().top <= navHeight + 120) {
          current = id;
        }
      });
      if (current !== '#hero') setActiveNavLink(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ——— Mobile Menu ———
  function closeMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const btn = document.getElementById('mobile-menu-btn');
    if (menu) menu.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');

    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
      const isOpen = !menu.classList.contains('hidden');
      menu.classList.toggle('hidden');
      btn.setAttribute('aria-expanded', String(!isOpen));
    });

    document.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  // ——— Navbar scroll state ———
  function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    const onScroll = () => {
      if (window.scrollY > 20) {
        navbar.classList.add('shadow-sm', 'dark:shadow-slate-900/50');
      } else {
        navbar.classList.remove('shadow-sm', 'dark:shadow-slate-900/50');
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ——— Experience Tabs ———
  function initExperienceTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const panels = document.querySelectorAll('.experience-panel');

    if (!tabButtons.length || !panels.length) return;

    const panelMap = {
      'drw-ag': 'panel-drw-ag',
      'drw-ed': 'panel-drw-ed',
      bam: 'panel-bam',
      jv: 'panel-jv',
    };

    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab');
        const panelId = panelMap[tabId];
        if (!panelId) return;

        tabButtons.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        panels.forEach((panel) => {
          panel.classList.remove('active');
          if (panel.id === panelId) {
            panel.classList.add('active');
          }
        });

        refreshIcons();
      });
    });
  }

  // ——— Scroll Reveal ———
  function initReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 0.05, 0.3)}s`;
      observer.observe(el);
    });
  }

  // ——— Interactive Skill Tags ———
  const skillDetails = {
    python: 'Python — Pandas, NumPy, exploratory data analysis for compensation and markets research.',
    excel: 'Excel / VBA — Advanced macros and automation; built production trade card systems at DRW.',
    sql: 'SQL — JOINs, subqueries, and aggregations for structured compensation and ops datasets.',
    analysis: 'Data Analysis — YoY anomaly detection, trend reporting, and executive-ready insights.',
    finance: 'Financial Modeling — DCF, comps, and stock pitch valuation for IPO competitions.',
    ops: 'Trade Operations — Booking, reconciliation, settlement workflows across futures and options.',
  };

  function initSkillTags() {
    const tags = document.querySelectorAll('.skill-tag');
    const detailEl = document.getElementById('skill-detail');
    if (!tags.length || !detailEl) return;

    tags.forEach((tag) => {
      tag.addEventListener('click', () => {
        const key = tag.getAttribute('data-skill');
        const text = skillDetails[key] || '';

        tags.forEach((t) => {
          t.classList.remove('ring-2', 'ring-indigo-accent/50', 'dark:ring-emerald-metric/50', 'border-indigo-accent', 'dark:border-emerald-metric');
        });
        tag.classList.add('ring-2', 'ring-indigo-accent/50', 'dark:ring-emerald-metric/50', 'border-indigo-accent', 'dark:border-emerald-metric');

        detailEl.style.opacity = '0';
        setTimeout(() => {
          detailEl.textContent = text;
          detailEl.style.opacity = '1';
        }, 150);
      });
    });
  }

  // ——— Interest cards subtle hover ———
  function initInterestCards() {
    document.querySelectorAll('.interest-card').forEach((card) => {
      card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-2px)';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ——— Contact Form (mailto builder) ———
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name')?.value?.trim() || '';
      const email = document.getElementById('email')?.value?.trim() || '';
      const message = document.getElementById('message')?.value?.trim() || '';

      const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\n${message}`
      );
      window.location.href = `mailto:njaco@illinois.edu?subject=${subject}&body=${body}`;
    });
  }

  // ——— Footer year ———
  function initFooterYear() {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  // ——— Boot ———
  function init() {
    initTheme();
    initSmoothScroll();
    initScrollSpy();
    initMobileMenu();
    initNavbarScroll();
    initExperienceTabs();
    initReveal();
    initSkillTags();
    initInterestCards();
    initContactForm();
    initFooterYear();
    refreshIcons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
