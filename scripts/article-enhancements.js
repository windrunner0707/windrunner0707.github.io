/**
 * Flavor Theme — article navigation & reading enhancements.
 * - Accessible table of contents with active-section scroll spy
 * - Reading progress bar
 * - One-click code block copy button
 * - Lightweight back-to-top button
 */
; (function () {
  'use strict';

  var article = document.querySelector('.article-container');
  var content = document.querySelector('.article-content');
  var toc = document.getElementById('articleToc');
  var tocList = document.getElementById('articleTocList');
  var progressBar = document.getElementById('readingProgressBar');

  if (!article || !content) return;

  // ── 1. Table of Contents + Scroll Spy ──
  var headings = content.querySelectorAll('h2, h3');
  var tocLinks = [];

  if (toc && tocList && headings.length >= 3) {
    var usedIds = {};

    for (var i = 0; i < headings.length; i++) {
      var heading = headings[i];
      var baseId = heading.id || ('section-' + (i + 1));
      var id = baseId;
      var suffix = 2;

      while (usedIds[id]) {
        id = baseId + '-' + suffix;
        suffix++;
      }

      usedIds[id] = true;
      heading.id = id;

      var item = document.createElement('li');
      item.className = 'article-toc__item article-toc__item--' + heading.tagName.toLowerCase();

      var link = document.createElement('a');
      link.className = 'article-toc__link';
      link.href = '#' + encodeURIComponent(id);
      link.textContent = heading.textContent;
      link.dataset.targetId = id;

      item.appendChild(link);
      tocList.appendChild(item);
      tocLinks.push(link);
    }

    toc.hidden = false;
    article.classList.add('has-toc');

    var details = toc.querySelector('details');
    if (details && window.matchMedia && window.matchMedia('(min-width: 769px)').matches) {
      details.open = true;
    }

    var setActiveLink = function (activeId) {
      for (var j = 0; j < tocLinks.length; j++) {
        var isMatch = tocLinks[j].dataset.targetId === activeId;
        tocLinks[j].classList.toggle('is-active', isMatch);
        if (isMatch) {
          tocLinks[j].setAttribute('aria-current', 'location');
        } else {
          tocLinks[j].removeAttribute('aria-current');
        }
      }
    };

    var updateActiveHeading = function () {
      var scrollPos = window.pageYOffset + 120;
      var currentId = headings[0].id;
      for (var k = 0; k < headings.length; k++) {
        if (headings[k].offsetTop <= scrollPos) {
          currentId = headings[k].id;
        } else {
          break;
        }
      }
      setActiveLink(currentId);
    };

    var tocTicking = false;
    window.addEventListener('scroll', function () {
      if (tocTicking) return;
      tocTicking = true;
      window.requestAnimationFrame(function () {
        updateActiveHeading();
        tocTicking = false;
      });
    }, { passive: true });
    updateActiveHeading();
  }

  // ── 2. Code Block One-Click Copy ──
  var preBlocks = content.querySelectorAll('pre');
  for (var p = 0; p < preBlocks.length; p++) {
    var pre = preBlocks[p];
    if (pre.parentNode && pre.parentNode.classList && pre.parentNode.classList.contains('code-block')) {
      continue;
    }

    var wrapper = document.createElement('div');
    wrapper.className = 'code-block';
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'code-copy-btn';
    copyBtn.textContent = '复制';
    copyBtn.setAttribute('aria-label', '复制代码');

    (function (targetPre, btn) {
      var resetTimer = null;
      btn.addEventListener('click', function () {
        var codeEl = targetPre.querySelector('code');
        var text = codeEl ? codeEl.textContent : targetPre.textContent;

        var onCopied = function () {
          btn.textContent = '已复制';
          btn.classList.add('is-copied');
          clearTimeout(resetTimer);
          resetTimer = setTimeout(function () {
            btn.textContent = '复制';
            btn.classList.remove('is-copied');
          }, 1800);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(onCopied).catch(function () {});
        } else {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand('copy');
            onCopied();
          } catch (e) {}
          document.body.removeChild(ta);
        }
      });
    })(pre, copyBtn);

    wrapper.appendChild(copyBtn);
  }

  // ── 3. Reading Progress Bar & Back to Top ──
  var backToTop = document.createElement('button');
  backToTop.type = 'button';
  backToTop.className = 'back-to-top';
  backToTop.setAttribute('aria-label', '返回顶部');
  backToTop.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>';
  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.body.appendChild(backToTop);

  var ticking = false;
  var updateScrollUI = function () {
    if (progressBar) {
      var start = article.offsetTop;
      var end = start + article.offsetHeight - window.innerHeight;
      var distance = Math.max(end - start, 1);
      var value = ((window.pageYOffset - start) / distance) * 100;
      value = Math.max(0, Math.min(100, value));
      progressBar.style.width = value + '%';
    }
    backToTop.classList.toggle('is-visible', window.pageYOffset > 480);
    ticking = false;
  };

  var requestUpdate = function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateScrollUI);
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  updateScrollUI();
})();
