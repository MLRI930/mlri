/* ML研討會 MLRI — 互動腳本（無外部依賴） */
(function () {
  'use strict';

  var doc = document;
  var header = doc.querySelector('.site-header');
  var progress = doc.getElementById('progress');
  var toggle = doc.getElementById('navToggle');
  var mobileMenu = doc.getElementById('mobileMenu');
  var toast = doc.getElementById('toast');
  var toastTimer = null;

  /* ---------- 行動版選單 ---------- */
  function setMenu(open) {
    if (!toggle || !mobileMenu) return;
    if (open) {
      mobileMenu.removeAttribute('hidden');
    } else {
      mobileMenu.setAttribute('hidden', '');
    }
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
  }

  if (toggle && mobileMenu) {
    toggle.addEventListener('click', function () {
      setMenu(mobileMenu.hasAttribute('hidden'));
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) setMenu(false);
    });
  }

  /* ---------- 頁首陰影 + 閱讀進度 ---------- */
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || doc.documentElement.scrollTop;
    if (header) header.classList.toggle('is-scrolled', y > 8);

    if (progress) {
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(y / max, 1) : 0;
      progress.style.transform = 'scaleX(' + ratio + ')';
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  onScroll();

  /* ---------- 入場動畫 ---------- */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 4, 3) * 70) + 'ms';
      revealObserver.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 導覽高亮 ---------- */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('[data-nav]'));
  var sections = ['about', 'rules', 'join']
    .map(function (id) { return doc.getElementById(id); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('data-nav') === entry.target.id);
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    sections.forEach(function (section) { spy.observe(section); });
  }

  /* 回到最上方時清掉導覽高亮 */
  var aboutSection = doc.getElementById('about');
  if (aboutSection && navLinks.length) {
    window.addEventListener('scroll', function () {
      var y = window.scrollY || doc.documentElement.scrollTop;
      if (y < aboutSection.offsetTop - window.innerHeight * 0.5) {
        navLinks.forEach(function (link) { link.classList.remove('is-active'); });
      }
    }, { passive: true });
  }

  /* ---------- Toast ---------- */
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('show');
    }, 2600);
  }

  /* ---------- 複製邀請連結 ---------- */
  doc.querySelectorAll('.js-copy').forEach(function (button) {
    button.addEventListener('click', function () {
      var invite = button.getAttribute('data-invite') || '';
      if (!invite) {
        showToast('邀請連結尚未設定');
        return;
      }

      function done() { showToast('邀請連結已複製，快去 Discord 報到'); }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(invite).then(done).catch(fallback);
      } else {
        fallback();
      }

      function fallback() {
        var input = doc.createElement('textarea');
        input.value = invite;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.top = '-9999px';
        doc.body.appendChild(input);
        input.select();
        try {
          doc.execCommand('copy');
          done();
        } catch (err) {
          showToast('複製失敗，請手動複製：' + invite);
        }
        doc.body.removeChild(input);
      }
    });
  });

  /* ---------- 入群審核流程 ---------- */
  var reviewModal = doc.getElementById('reviewModal');
  var lastFocused = null;

  function openReview(event) {
    if (!reviewModal) return;
    if (event) event.preventDefault();
    lastFocused = doc.activeElement;
    reviewModal.removeAttribute('hidden');
    doc.body.classList.add('modal-open');
    var closeBtn = reviewModal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeReview() {
    if (!reviewModal || reviewModal.hasAttribute('hidden')) return;
    reviewModal.setAttribute('hidden', '');
    doc.body.classList.remove('modal-open');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  if (reviewModal) {
    doc.querySelectorAll('.js-join').forEach(function (link) {
      link.addEventListener('click', openReview);
    });

    reviewModal.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () { closeReview(); });
    });

    reviewModal.addEventListener('click', function (e) {
      if (e.target === reviewModal) closeReview();
    });

    doc.addEventListener('keydown', function (e) {
      if (reviewModal.hasAttribute('hidden')) return;

      if (e.key === 'Escape') {
        closeReview();
        return;
      }

      if (e.key !== 'Tab') return;

      var focusables = reviewModal.querySelectorAll('a[href], button:not([disabled])');
      if (!focusables.length) return;

      var first = focusables[0];
      var last = focusables[focusables.length - 1];

      if (e.shiftKey && doc.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && doc.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------- 頁尾年份 ---------- */
  var yearEl = doc.getElementById('year');
  if (yearEl) {
    var year = new Date().getFullYear();
    yearEl.textContent = year > 2025 ? '2025–' + year : '2025';
  }
})();
