// Custom Coded by Garrett Lee, Style Adjustments By Claude (Garrett coded this before he knew what styling code meant)
/* =============================================================
   shared.js — consolidated JavaScript for all pages
   Replaces: cursor.js, jv.js, jv2.js, jvLG.js, jvmomath.js
   ============================================================= */


/* ─────────────────────────────────────────────────────────────
   PROJECT VIEW TOGGLE — list (scrolling strips) ⇄ 3-column grid
   No HTML changes needed. On any page with .projectcard elements,
   this script:
     1. wraps all sibling .projectcard divs in <div class="projects">
     2. adds a toggle button to the right of the <h5> bar just above them
   In grid view each card shows only the FIRST image/video in its
   .portfolio-image-flex, so reorder those to change the thumbnail.
   The choice is remembered between visits.
   (Kept above the cursor code so the button exists before the
   cursor's hover listeners are attached.)
   ───────────────────────────────────────────────────────────── */
(function () {
  const STORAGE_KEY = 'projectView';

  const GRID_ICON =
    '<svg viewBox="0 0 34.5 22" aria-hidden="true">' +
      '<rect x="0.75" y="0.75" width="8" height="8"/><rect x="13.25" y="0.75" width="8" height="8"/><rect x="25.75" y="0.75" width="8" height="8"/>' +
      '<rect x="0.75" y="13.25" width="8" height="8"/><rect x="13.25" y="13.25" width="8" height="8"/><rect x="25.75" y="13.25" width="8" height="8"/>' +
    '</svg>';
  const LIST_ICON =
    '<svg viewBox="0 0 34.5 22" aria-hidden="true">' +
      '<rect x="0.75" y="0.75" width="33" height="4.5"/><rect x="0.75" y="8.75" width="33" height="4.5"/><rect x="0.75" y="16.75" width="33" height="4.5"/>' +
    '</svg>';

  function init() {
    const firstCard = document.querySelector('.projectcard');
    if (!firstCard) return;
    const parent = firstCard.parentElement;

    // 1. Wrap every .projectcard that shares this parent
    const wrap = document.createElement('div');
    wrap.className = 'projects';
    parent.insertBefore(wrap, firstCard);
    parent.querySelectorAll(':scope > .projectcard').forEach(card => wrap.appendChild(card));

    // 2. Find the <h5> bar directly above the cards
    let bar = wrap.previousElementSibling;
    while (bar && bar.tagName !== 'H5') bar = bar.previousElementSibling;
    if (!bar) return;
    bar.classList.add('projects-bar');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'view-toggle linkhover';
    bar.appendChild(btn);

    function setView(view) {
      const isGrid = view === 'grid';
      wrap.classList.toggle('grid-view', isGrid);
      // icon shows the view you'll switch TO
      btn.innerHTML = '<span class="view-toggle-label">' + (isGrid ? 'LIST' : 'GRID') + '</span>' +
                      (isGrid ? LIST_ICON : GRID_ICON);
      btn.setAttribute('aria-label', isGrid ? 'Show projects as list' : 'Show projects as grid');
      btn.setAttribute('aria-pressed', String(isGrid));

      wrap.querySelectorAll('.portfolio-image-flex').forEach(strip => {
        strip.scrollLeft = 0;
        // pause videos that are hidden in grid view; resume them in list view
        strip.querySelectorAll(':scope > video:not(:first-child)').forEach(v => {
          if (isGrid) v.pause(); else v.play().catch(() => {});
        });
      });

      try { localStorage.setItem(STORAGE_KEY, view); } catch (e) {}
    }

    btn.addEventListener('click', () => {
      setView(wrap.classList.contains('grid-view') ? 'list' : 'grid');
    });

    let saved = 'list';
    try { saved = localStorage.getItem(STORAGE_KEY) || 'list'; } catch (e) {}
    setView(saved);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();


/* ─────────────────────────────────────────────────────────────
   CUSTOM CURSOR
   ───────────────────────────────────────────────────────────── */
(function () {
  const cursor = document.getElementById('cursor-site-wide');
  if (!cursor) return;

  let mouseX = parseFloat(sessionStorage.getItem('cursorX')) || 0;
  let mouseY = parseFloat(sessionStorage.getItem('cursorY')) || 0;
  let hasMouseMoved = sessionStorage.getItem('hasMouseMoved') === 'true';
  let isHoveringLink = false;

  function isSmallScreen() { return window.innerWidth < 539; }

  function showCursor() {
    if (!isSmallScreen() && !isHoveringLink) {
      cursor.style.display = 'block';
      document.body.style.cursor = 'none';
    }
  }

  function hideCursor() {
    cursor.style.display = 'none';
    document.body.style.cursor = 'auto';
  }

  function updatePosition() {
    const w = cursor.clientWidth;
    const h = cursor.clientHeight;
    cursor.style.transform = `translate(${mouseX - w / 3}px, ${mouseY - h / 1.4}px)`;
  }

  document.addEventListener('mouseenter', () => {
    if (!hasMouseMoved) return;
    isSmallScreen() ? hideCursor() : (showCursor(), updatePosition());
  });

  document.addEventListener('mouseleave', () => { cursor.style.display = 'none'; });

  document.addEventListener('mousemove', (e) => {
    hasMouseMoved = true;
    mouseX = e.clientX;
    mouseY = e.clientY;
    sessionStorage.setItem('cursorX', mouseX);
    sessionStorage.setItem('cursorY', mouseY);
    sessionStorage.setItem('hasMouseMoved', 'true');
    isSmallScreen() ? hideCursor() : (showCursor(), updatePosition());
  });

  window.addEventListener('resize', () => {
    isSmallScreen() ? hideCursor() : hasMouseMoved && !isHoveringLink && showCursor();
  });

  function setupHoverListeners() {
    const els = document.querySelectorAll('.linkhover, .miscimages, .button, nav img, nav video.gif, .next, .prev, video:not(.gif), iframe');
    els.forEach(el => {
      el.addEventListener('mouseenter', () => {
        isHoveringLink = true;
        cursor.style.display = 'none';
        if (!isSmallScreen()) document.body.style.cursor = 'auto';
      });
      el.addEventListener('mouseleave', () => {
        isHoveringLink = false;
        isSmallScreen() ? hideCursor() : showCursor();
      });
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (hasMouseMoved) {
      isSmallScreen() ? hideCursor() : (showCursor(), updatePosition());
    }
    setupHoverListeners();
    initLightbox();
  });
})();


/* ─────────────────────────────────────────────────────────────
   LIGHTBOX — clickable images / videos in .photosflex / .photosflex2
   ───────────────────────────────────────────────────────────── */
function initLightbox() {
  const overlay = document.createElement('div');
  overlay.id = 'media-overlay';
  Object.assign(overlay.style, {
    display: 'none', position: 'fixed', top: '0', left: '0',
    width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.7)',
    zIndex: '9999', cursor: 'pointer', justifyContent: 'center', alignItems: 'center'
  });

  const lbImg = document.createElement('img');
  Object.assign(lbImg.style, { maxWidth: '90%', maxHeight: '90%', objectFit: 'contain', cursor: 'default', display: 'none' });

  const lbVid = document.createElement('video');
  lbVid.setAttribute('autoplay', '');
  lbVid.setAttribute('loop', '');
  Object.assign(lbVid.style, { maxWidth: '90%', maxHeight: '90%', objectFit: 'contain', cursor: 'default', display: 'none' });

  overlay.append(lbImg, lbVid);
  document.body.appendChild(overlay);

  function closeOverlay() {
    overlay.style.display = 'none';
    lbVid.pause();
    lbVid.src = '';
  }

  document.querySelectorAll('.photosflex, .photosflex2').forEach(container => {
    container.querySelectorAll('img').forEach(img => {
      img.style.cursor = 'pointer';
      img.addEventListener('click', (e) => {
        e.stopPropagation();
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lbImg.style.display = 'block';
        lbVid.style.display = 'none';
        lbVid.pause(); lbVid.src = '';
        overlay.style.display = 'flex';
      });
    });
    container.querySelectorAll('video').forEach(vid => {
      vid.style.cursor = 'pointer';
      vid.addEventListener('click', (e) => {
        e.stopPropagation();
        const src = vid.querySelector('source');
        lbVid.src = src ? src.src : vid.src;
        lbVid.style.display = 'block';
        lbImg.style.display = 'none';
        overlay.style.display = 'flex';
      });
    });
  });

  overlay.addEventListener('click', closeOverlay);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.style.display === 'flex') closeOverlay();
  });
}


/* ─────────────────────────────────────────────────────────────
   NAVIGATION — logo gif swap, mobile menu, back-to-top
   These are called via inline onpointerenter/leave / onclick in HTML.
   ───────────────────────────────────────────────────────────── */
function gbnav1() {
  document.getElementById('animation').style.display = 'block';
  document.getElementById('bear').style.display = 'none';
}
function gbnav2() {
  document.getElementById('animation').style.display = 'none';
  document.getElementById('bear').style.display = 'block';
}

function showMenu() {
  document.getElementById('navLinks').style.right = '0';
  document.getElementById('wholepage').classList.add('fixed-position');
}
function hideMenu() {
  document.getElementById('navLinks').style.right = '-100vw';
  document.getElementById('wholepage').classList.remove('fixed-position');
}

function totop() {
  window.scroll({ top: 0, left: 0, behavior: 'smooth' });
}


/* ─────────────────────────────────────────────────────────────
   HOVER SWAP — generic still/moving image pair
   Usage: <div onpointerenter="hoverSwap('ID')" onpointerleave="hoverSwapOut('ID')">
     <img id="still-ID" ...>  <img id="moving-ID" ...>
   ───────────────────────────────────────────────────────────── */
function hoverSwap(id) {
  document.getElementById('moving-' + id).style.display = 'block';
  document.getElementById('still-' + id).style.display = 'none';
}
function hoverSwapOut(id) {
  document.getElementById('moving-' + id).style.display = 'none';
  document.getElementById('still-' + id).style.display = 'block';
}


/* ─────────────────────────────────────────────────────────────
   SCROLL-BASED DARK MODE
   Each page that wants dark mode sets data attributes on <body>:
     data-dark-start="0.05"   (scroll ratio to go dark)
     data-dark-end="0.9"      (scroll ratio to return to light; omit for one-way)
   ───────────────────────────────────────────────────────────── */
(function () {
  function getScrollRatio() {
    return window.pageYOffset / (document.body.offsetHeight - window.innerHeight);
  }

  function checkScroll() {
    const body = document.body;
    const start = parseFloat(body.dataset.darkStart);
    if (isNaN(start)) return; // page opted out

    const end   = parseFloat(body.dataset.darkEnd);
    const ratio = getScrollRatio();
    const page  = document.getElementById('wholepage');
    const isDark = getComputedStyle(body).getPropertyValue('--reg').trim() === '#141414';
    const isLight = !isDark;

    const shouldBeDark = ratio > start && (isNaN(end) || ratio < end);

    if (shouldBeDark && isDark) {
      page.classList.remove('wholepagelight');
      page.classList.add('wholepagedark');
    } else if (!shouldBeDark && isLight) {
      page.classList.remove('wholepagedark');
      page.classList.add('wholepagelight');
    }
  }

  window.addEventListener('scroll', checkScroll);
})();


/* ─────────────────────────────────────────────────────────────
   DRAGGABLE ELEMENTS (index3 misc section)
   Usage: dragElement(document.getElementById('image1'))
   Only initialised on desktop (> 840px) by the HTML.
   ───────────────────────────────────────────────────────────── */
function dragElement(elmnt) {
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

  const handle = document.getElementById(elmnt.id + 'header') || elmnt;
  handle.onmousedown = dragMouseDown;

  function dragMouseDown(e) {
    e = e || window.event;
    e.preventDefault();
    pos3 = e.clientX;
    pos4 = e.clientY;
    document.onmouseup = stopDrag;
    document.onmousemove = onDrag;
  }

  function onDrag(e) {
    e = e || window.event;
    e.preventDefault();
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;
    elmnt.style.top  = (elmnt.offsetTop  - pos2) + 'px';
    elmnt.style.left = (elmnt.offsetLeft - pos1) + 'px';
  }

  function stopDrag() {
    document.onmouseup = null;
    document.onmousemove = null;
  }
}


/* ─────────────────────────────────────────────────────────────
   GENERIC SLIDESHOW
   Each slideshow uses a unique suffix, e.g. "9" → class "mySlides9",
   index var slideIndex9, buttons call plusSlides('9', ±1).
   ───────────────────────────────────────────────────────────── */
const _slideIndexes = {};

function initSlideshow(suffix, startIndex) {
  _slideIndexes[suffix] = startIndex || 1;
  _showSlides(suffix, _slideIndexes[suffix]);
}

function plusSlides(suffix, n) {
  _showSlides(suffix, _slideIndexes[suffix] += n);
}

function currentSlide(suffix, n) {
  _showSlides(suffix, _slideIndexes[suffix] = n);
}

function _showSlides(suffix, n) {
  const slides = document.getElementsByClassName('mySlides' + suffix);
  if (!slides.length) return;
  if (n > slides.length) _slideIndexes[suffix] = 1;
  if (n < 1) _slideIndexes[suffix] = slides.length;
  for (let i = 0; i < slides.length; i++) slides[i].style.display = 'none';
  slides[_slideIndexes[suffix] - 1].style.display = 'block';
}


/* ─────────────────────────────────────────────────────────────
   ELYSIUM — section scroll-to anchors
   Called from inline onclick in elysium.html
   ───────────────────────────────────────────────────────────── */
function scrollTo(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'instant', block: 'start', inline: 'nearest' });
}

/* ─────────────────────────────────────────────────────────────
   AUTO-SCROLL — slowly scrolls .portfolio-image-flex on hover
   Pauses automatically if the user manually scrolls/swipes it.
   ───────────────────────────────────────────────────────────── */
(function () {
  const SPEED = 0.75;              // pixels per frame — lower = slower
  const RESUME_DELAY = 1200;      // ms to wait after manual scroll before resuming

  function initAutoScroll() {
    document.querySelectorAll('.portfolio-image-flex').forEach((strip) => {
      let rafId = null;
      let direction = 1;
      let isHovering = false;
      let userScrolling = false;
      let resumeTimeout = null;

      function step() {
        if (userScrolling) { rafId = null; return; }

        const maxScroll = strip.scrollWidth - strip.clientWidth;
        if (maxScroll <= 0) return;

        if (strip.scrollLeft >= maxScroll) direction = -1;
        if (strip.scrollLeft <= 0) direction = 1;

        strip.scrollLeft += SPEED * direction;
        rafId = requestAnimationFrame(step);
      }

      function startAutoScroll() {
        if (!rafId && !userScrolling) rafId = requestAnimationFrame(step);
      }

      function stopAutoScroll() {
        cancelAnimationFrame(rafId);
        rafId = null;
      }

      strip.addEventListener('mouseenter', () => {
        isHovering = true;
        startAutoScroll();
      });

      strip.addEventListener('mouseleave', () => {
        isHovering = false;
        stopAutoScroll();
      });

      // Detect manual scrolling (wheel/trackpad/touch) and yield to it
      function onManualScroll() {
        userScrolling = true;
        stopAutoScroll();

        clearTimeout(resumeTimeout);
        resumeTimeout = setTimeout(() => {
          userScrolling = false;
          if (isHovering) startAutoScroll();
        }, RESUME_DELAY);
      }

      strip.addEventListener('wheel', onManualScroll, { passive: true });
      strip.addEventListener('touchstart', onManualScroll, { passive: true });
      strip.addEventListener('pointerdown', onManualScroll);
    });
  }

  window.addEventListener('DOMContentLoaded', initAutoScroll);
})();


// /* ==========================================================
// coded by claude, inspired by https://codepen.io/Andrea-Catanzaro/pen/bNgyqbp
// Home hover: groups of letters within a target phrase swap to
// images on hover. Only the configured phrases react; everything
// else in the h2 is left completely alone. A phrase may itself be
// split across a <br> (e.g. "...motion <br>designer...") and still
// works as a single hoverable unit.
//    Paste this at the bottom of shared.js.
//    Targets: <h2 class="home-hover">
//    ========================================================== */
// (function () {
//   // ---- SETTINGS ------------------------------------------
//   const IMAGE_SIZE_PX = 100;         // <-- width of each image (square)
//   const OVERLAP_PX    = 40;          // how much neighboring images may overlap (0 = none)
//   const RIPPLE_MS_PER_100PX = 75;    // ripple speed away from the cursor (lower = faster)
//   const PUSH_DOWN     = 0.5;         // how much images push following lines down:
//                                      // 0 = not at all (images overlap the lines below),
//                                      // 1 = lines below move down to fully make room
//   const PLACEHOLDER_COLOR = "#d9d9d9"; // gray box shown if an image hasn't loaded yet
//   const MIN_GROUP     = 4;           // fewest letters replaced by one image
//   const MAX_GROUP     = 6;           // most letters replaced by one image
//   const HOLD_MS       = 800;         // how long a group shows its image
//   const SNAP_MS       = 100;         // speed of the pop-in / line-widening
//   // One entry per target phrase, found anywhere in the h2's text (can span a <br>).
//   // Everything in the h2 that isn't one of these phrases is left as plain text.
//   // Files are loaded as `${folder}/${prefix}-${LETTER}.png`
//   const PHRASES = [
//     { folder: "images/about/homehover/gd", prefix: "gd", lastLetter: "R", match: "brand & motion designer" },
//     { folder: "images/about/homehover/f",  prefix: "f",  lastLetter: "I", match: "good friends" },
//     { folder: "images/about/homehover/c",  prefix: "c",  lastLetter: "I", match: "chocolate chip cookie" }
//   ];
//   // --------------------------------------------------------

//   function init() {
//     const h2 = document.querySelector("h2.home-hover");
//     if (!h2) return;
//     if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

//     // Minimal CSS (does not touch the h2's type styling)
//     const style = document.createElement("style");
//     style.textContent = `
//       .hh-phrase { cursor: pointer; }
//       .hh-group {
//         position: relative; display: inline-block; text-align: center;
//         vertical-align: baseline; white-space: pre;
//         transition: width ${SNAP_MS}ms ease-out, height ${SNAP_MS}ms ease-out;
//       }
//       .hh-group.is-img { color: transparent; }
//       .hh-img {
//         position: absolute; left: 50%; top: 50%;
//         width: var(--hh-img-size, 30px); height: auto; aspect-ratio: 1 / 1; max-width: none; margin: 0;
//         transform: translate(-50%, -50%) scale(0.85);
//         opacity: 0; pointer-events: none;
//         transition: opacity ${SNAP_MS}ms ease-out, transform ${SNAP_MS}ms ease-out;
//       }
//       .hh-img.is-loading { background-color: var(--hh-ph, #d9d9d9); }
//       .hh-group.is-img .hh-img { opacity: 1; transform: translate(-50%, -50%) scale(1); }
//     `;
//     document.head.appendChild(style);
//     h2.style.setProperty("--hh-img-size", IMAGE_SIZE_PX + "px");
//     h2.style.setProperty("--hh-ph", PLACEHOLDER_COLOR);

//     // Build image pools + preload (remember which URLs have finished loading)
//     const loadedUrls = new Set();
//     const pools = PHRASES.map(({ folder, prefix, lastLetter }) => {
//       const urls = [];
//       for (let c = 65; c <= lastLetter.charCodeAt(0); c++) {
//         urls.push(`${folder}/${prefix}-${String.fromCharCode(c)}.png`);
//       }
//       urls.forEach((u) => {
//         const im = new Image();
//         im.onload = () => loadedUrls.add(u);
//         im.src = u;
//       });
//       return urls;
//     });

//     // Split a word into groups of MIN_GROUP–MAX_GROUP letters, spread evenly.
//     // Words shorter than MIN_GROUP stay as one group.
//     function chunk(word) {
//       const n = word.length;
//       if (n <= MAX_GROUP) return [word];
//       let k = Math.ceil(n / MAX_GROUP);                        // fewest groups that fit MAX
//       k = Math.max(1, Math.min(k, Math.floor(n / MIN_GROUP))); // but keep each >= MIN
//       const base = Math.floor(n / k), extra = n % k;
//       const out = []; let i = 0;
//       for (let j = 0; j < k; j++) {
//         const size = base + (j < extra ? 1 : 0);
//         out.push(word.slice(i, i + size)); i += size;
//       }
//       return out;
//     }

//     const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, "");

//     // ---- Flatten the h2 into a single token stream ----------
//     // Each token is { type: 'word'|'space'|'br', text? }.
//     // This lets a target phrase span across a <br> element.
//     const originalNodes = Array.from(h2.childNodes);
//     const tokens = [];
//     originalNodes.forEach((node) => {
//       if (node.nodeType === Node.TEXT_NODE) {
//         node.textContent.split(/(\s+)/).forEach((piece) => {
//           if (!piece) return;
//           tokens.push({ type: /^\s+$/.test(piece) ? "space" : "word", text: piece });
//         });
//       } else if (node.nodeName === "BR") {
//         tokens.push({ type: "br" });
//       }
//       // other element types are not expected inside this h2; ignored if present
//     });

//     // Find the contiguous token range (inclusive, start/end indices into
//     // `tokens`) whose word-tokens match matchWords in order. Non-word
//     // tokens (spaces, <br>) inside that span are irrelevant to matching
//     // but ARE included in the returned range.
//     function findPhraseRange(matchWords, usedRanges) {
//       const wordPositions = [];
//       tokens.forEach((t, i) => { if (t.type === "word") wordPositions.push(i); });
//       const overlaps = (s, e) => usedRanges.some(([us, ue]) => s <= ue && e >= us);

//       for (let start = 0; start <= wordPositions.length - matchWords.length; start++) {
//         let ok = true;
//         for (let j = 0; j < matchWords.length; j++) {
//           if (norm(tokens[wordPositions[start + j]].text) !== norm(matchWords[j])) { ok = false; break; }
//         }
//         if (ok) {
//           const range = [wordPositions[start], wordPositions[start + matchWords.length - 1]];
//           if (!overlaps(range[0], range[1])) return range;
//         }
//       }
//       return null;
//     }

//     // Figure out which phrase (if any) owns each token.
//     const phraseForToken = new Array(tokens.length).fill(null);
//     const usedRanges = [];
//     const phraseRanges = PHRASES.map((p) => {
//       const words = p.match.split(/\s+/);
//       const range = findPhraseRange(words, usedRanges);
//       if (range) {
//         usedRanges.push(range);
//         for (let i = range[0]; i <= range[1]; i++) phraseForToken[i] = PHRASES.indexOf(p);
//       }
//       return range;
//     });

//     // ---- Rebuild the h2 content from the token stream --------
//     h2.setAttribute("aria-label", h2.textContent.replace(/\s+/g, " ").trim());
//     h2.textContent = "";
//     const content = document.createElement("span");
//     content.setAttribute("aria-hidden", "true");

//     const phraseData = PHRASES.map(() => ({ el: null, groups: [] }));
//     let openPhraseIdx = null;

//     function closeOpenPhrase() {
//       if (openPhraseIdx !== null) {
//         content.appendChild(phraseData[openPhraseIdx].el);
//         openPhraseIdx = null;
//       }
//     }

//     tokens.forEach((tok, i) => {
//       const phraseIdx = phraseForToken[i];

//       if (phraseIdx !== openPhraseIdx) {
//         closeOpenPhrase();
//         if (phraseIdx !== null) {
//           const el = document.createElement("span");
//           el.className = "hh-phrase";
//           phraseData[phraseIdx].el = el;
//           openPhraseIdx = phraseIdx;
//         }
//       }

//       const target = openPhraseIdx !== null ? phraseData[openPhraseIdx].el : content;

//       if (tok.type === "br") {
//         target.appendChild(document.createElement("br"));
//       } else if (tok.type === "space") {
//         target.appendChild(document.createTextNode(tok.text));
//       } else if (phraseIdx !== null) {
//         chunk(tok.text).forEach((piece) => {
//           const g = document.createElement("span");
//           g.className = "hh-group";
//           g.textContent = piece;
//           const img = document.createElement("img");
//           img.className = "hh-img";
//           img.alt = "";
//           img.addEventListener("load", () => {
//             loadedUrls.add(img.dataset.url);
//             img.classList.remove("is-loading");
//           });
//           g.appendChild(img);
//           target.appendChild(g);
//           phraseData[phraseIdx].groups.push(g);
//         });
//       } else {
//         target.appendChild(document.createTextNode(tok.text));
//       }
//     });
//     closeOpenPhrase();

//     h2.appendChild(content);

//     // Pick just enough images to cover the groups (no repeats until pool runs out)
//     function pickImages(pool, count) {
//       const picks = [];
//       let bag = [];
//       while (picks.length < count) {
//         if (!bag.length) {
//           bag = pool.slice().sort(() => Math.random() - 0.5);
//           if (bag[bag.length - 1] === picks[picks.length - 1] && bag.length > 1) bag.reverse();
//         }
//         picks.push(bag.pop());
//       }
//       return picks;
//     }

//     PHRASES.forEach((config, idx) => {
//       const range = phraseRanges[idx];
//       const data = phraseData[idx];
//       const pool = pools[idx];
//       if (!range || !data.el || !pool || !data.groups.length) return;

//       const state = { busy: false };
//       data.el.addEventListener("mouseenter", (e) => {
//         if (state.busy) return;
//         state.busy = true;

//         const groups = data.groups;
//         const total = groups.length;
//         const imgs = pickImages(pool, total);
//         let finished = 0;

//         // Measure natural widths + centers (page coordinates, so this works
//         // correctly even if the phrase's groups sit on two different lines).
//         const rects = groups.map((g) => g.getBoundingClientRect());
//         const natural = rects.map((r) => r.width);
//         const naturalH = rects.map((r) => r.height);
//         const push = Math.min(1, Math.max(0, PUSH_DOWN));
//         const centers = rects.map((r) => r.left + r.width / 2);
//         const minBox = Math.max(0, IMAGE_SIZE_PX - Math.max(0, OVERLAP_PX));
//         groups.forEach((g, i) => {
//           g.style.width = natural[i] + "px";
//           g.style.height = naturalH[i] + "px";
//         });

//         groups.forEach((g, i) => {
//           // ripple outward from where the cursor entered
//           const delay = (Math.abs(centers[i] - e.clientX) / 100) * RIPPLE_MS_PER_100PX;
//           const img = g.querySelector(".hh-img");
//           const url = imgs[i];
//           img.dataset.url = url;
//           if (loadedUrls.has(url)) {
//             img.classList.remove("is-loading");
//             img.src = url;
//           } else {
//             // not loaded yet: show a gray box, swap in the image when it arrives
//             img.classList.add("is-loading");
//             img.removeAttribute("src"); // drop the previous image so it can't linger
//             img.src = url;
//           }
//           // extra height so following lines get pushed down (0 to 1 of the image overhang)
//           const extra = Math.max(0, IMAGE_SIZE_PX - naturalH[i]) * push;
//           setTimeout(() => {
//             g.style.width = Math.max(natural[i], minBox) + "px";
//             g.style.height = (naturalH[i] + extra) + "px";
//             g.classList.add("is-img");
//           }, delay);
//           setTimeout(() => {
//             g.style.width = natural[i] + "px";
//             g.style.height = naturalH[i] + "px";
//             g.classList.remove("is-img");
//             if (++finished === total) {
//               // release the locked widths once the last group has shrunk back
//               setTimeout(() => {
//                 groups.forEach((gr) => { gr.style.width = ""; gr.style.height = ""; });
//                 state.busy = false;
//               }, SNAP_MS);
//             }
//           }, delay + HOLD_MS);
//         });
//       });
//     });
//   }

//   if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
//   else init();
// })();

/* ─────────────────────────────────────────────────────────────
   RAG — responsive, InDesign-style rag for ragged-right text
   Coded by Claude for Garrett.

   For every paragraph and heading it:
     1. measures each word in the real font, at the real column width
     2. chooses all the line breaks for the paragraph together, scoring
        an even right edge, no orphans, and no awkward breaks
     3. nudges each line's tracking by up to ±20 (1/1000 em, as in
        InDesign) to even the edge further
     4. hyphenates long words only as a last resort, never in the first
        two or last two lines
     5. re-sets a paragraph whenever its width changes

   Opt out:   class="no-rag" or data-rag="off" on an element or a parent
   Opt in:    data-rag="on" on any other block of text
   Debug:     add ?rag=debug to the URL to tint lines by tracking
              (blue = tightened, red = loosened); ?rag=off to compare
   From the console: rag.refresh(), rag.off(), rag.on()

   The words themselves are never changed. Breaks are <rag-br>, tracking
   is <rag-l> (tags no stylesheet targets), and the line breaks and added
   hyphens are drawn by CSS, so copied text reads exactly as written.
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  // ---- SETTINGS ------------------------------------------------
  const RAG = {
    selector: 'p, h1, h2, h3, h4, li, blockquote, figcaption, dd, [data-rag="on"]',
    exclude: '.no-rag, [data-rag="off"], nav, button, .nav-links, #media-overlay',
    headings: 'h1, h2, h3, h4',

    tracking: 20,          // most a line's tracking may change, ± in 1/1000 em
    maxPullback: 2,        // most words a line may send down vs. a full line
    minLastLine: 0.25,     // last line: at least this share of the column
    minLastLineHeading: 0.4,
    orphanWordHeading: 7,  // headings may end on one word this long (letters)

    hyphenMinWord: 8,      // only words of 8+ letters are hyphenated...
    hyphenLeft: 3,         // ...past the third letter...
    hyphenRight: 3,        // ...leaving 3+ letters for the next line
    hyphenFile: 'rag-hyphenation-en.js', // next to shared.js; loaded only if needed

    safety: 1,             // px left free at the edge so the browser never re-wraps
  };

  // Cost weights (higher = more avoided)
  const W = {
    // choosing breaks
    short: 6000,      // a line falling short of the column (squared share)
    firstLine: 1.25,   // first line should be one of the longer ones
    step: 8000,       // neighbouring lines differing in length (squared share)
    squeeze: 40,      // tightening a line so it fits (squared share of the limit)
    pullback: 4000,   // each word beyond maxPullback
    orphan: 1e6,      // one-word last line (body text)
    orphanHeading: 1500, // one long word ending a heading: allowed, but only if nothing else works
    shortLast: 500,   // last line under minLastLine
    lastThird: 100,   // last line under a third of the column
    overflow: 1e7,    // a word wider than the column
    softHyphen: 450,  // added hyphen: last resort
    hardHyphen: 60,   // breaking after a hyphen already in the word
    dash: 8,          // breaking after an attached en/em dash or slash
    // smoothing the edge with tracking, once breaks are chosen
    smoothStep: 1,    // neighbouring lines differing in length
    smoothFill: 0.4,  // lines short of the column
    smoothTight: 0.006,  // tightening by the full limit
    smoothLoose: 0.012,  // loosening by the full limit (costs more: "if forced, tighten")
  };

  const ARTICLES = new Set(['a', 'an', 'the']);
  const WEAK = new Set(['and', 'or', 'but', 'nor', 'of', 'to', 'in', 'on', 'at', 'by', 'for',
    'with', 'from', 'into', 'onto', 'as', 'is', 'are', 'was', 'be', 'i', 'if', 'so', 'not', 'no',
    'my', 'our', 'your', 'his', 'her', 'its', 'their', 'this', 'that', 'than', 'via', 'per', 'up',
    'it', 'we', 'he', 'she', 'they', 'you', 'who', 'all', 'how']);
  const TITLES = /^(mr|mrs|ms|dr|st|prof|mt|no|vs|jr|sr)\.$/i;
  const ABBREV = /^(mr|mrs|ms|dr|st|prof|mt|vs|etc|e\.g|i\.e|jr|sr|inc|co|u\.s)\.$/i;
  const MONTHS = /^(jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sep(t(ember)?)?|oct(ober)?|nov(ember)?|dec(ember)?)$/i;
  const NUMBER = /^[$£€#~(]?\d[\d,.:/]*(%|st|nd|rd|th|s|k|m|am|pm)?[)]?$/i;
  const CLOSERS = '"\'”’)\\]»';
  const SENT_END = new RegExp('[.!?…][' + CLOSERS + ']*$');
  const CLAUSE_END = new RegExp('[,;:][' + CLOSERS + ']*$');
  const STRIP = /^[^\p{L}\p{N}&]+|[^\p{L}\p{N}&]+$/gu;
  const DASH_START = /^[—–-]/;

  const WS = /[ \t\n\r\f]+/g;                     // breakable spaces (not &nbsp;)
  const ATOMIC = new Set(['IMG', 'SVG', 'VIDEO', 'CANVAS', 'IFRAME', 'INPUT', 'SELECT',
    'TEXTAREA', 'BUTTON', 'OBJECT', 'EMBED', 'PICTURE', 'MATH', 'AUDIO']);
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT']);
  const INLINE_DISPLAYS = new Set(['inline', 'contents']);

  const debug = /[?&]rag=debug\b/.test(location.search);
  const scriptSrc = (document.currentScript && document.currentScript.src) || 'shared.js';
  const state = new WeakMap();   // el -> { w, fs, failed, wantsHyphen }
  const tracked = new Set();
  const atoms = new WeakSet();   // inline elements measured as a whole
  let enabled = !/[?&]rag=off\b/.test(location.search);
  let hyph = null;               // hyphenation trie, once loaded
  let hyphLoading = false;

  // ---- STYLES --------------------------------------------------
  const css = document.createElement('style');
  css.textContent =
    'rag-l{display:inline}' +
    'rag-br::before{content:"\\A";white-space:pre}' +
    'rag-hy::after{content:"-"}' +
    (debug ? 'rag-l[data-t^="-"]{background:rgba(0,121,220,.15)}' +
             'rag-l:not([data-t^="-"]){background:rgba(220,40,0,.15)}' +
             '[data-ragged]{outline:1px dashed rgba(0,121,220,.4)}' : '');
  document.head.appendChild(css);


  /* ===== 1. UN-RAG: put an element back exactly as it was ===== */
  function unrag(el) {
    if (!el.hasAttribute('data-ragged')) return;
    el.querySelectorAll('rag-br, rag-hy').forEach(n => n.remove());
    el.querySelectorAll('rag-l').forEach(n => n.replaceWith(...n.childNodes));
    el.normalize();
    el.removeAttribute('data-ragged');
  }


  /* ===== 2. READ the element into segments of words ===== */
  // A segment is the text between hard breaks (<br>s already in the HTML).
  // Each word ("box") is a list of pieces: {node,start,end} text ranges or {el} atoms.

  function eligible(el) {
    if (!el.isConnected || el.closest(RAG.exclude)) return false;
    const cs = getComputedStyle(el);
    if (cs.display !== 'block' && cs.display !== 'list-item') return false;
    if (!/^(start|left|-webkit-left)$/.test(cs.textAlign)) return false;
    if (cs.direction !== 'ltr' || cs.writingMode !== 'horizontal-tb') return false;
    if (cs.whiteSpace !== 'normal' && cs.whiteSpace !== 'pre-line') return false;
    if (cs.visibility === 'hidden') return false;
    return true;
  }

  function readSegments(el) {
    const segs = [];
    let seg = newSeg();
    let box = null;       // word being built
    let glue = null;      // whitespace waiting between two words
    let ok = true;

    function newSeg() { return { boxes: [], glues: [] }; }
    function endSeg() {
      if (box) { seg.boxes.push(box); box = null; }
      if (seg.boxes.length) segs.push(seg);
      seg = newSeg(); glue = null;
    }
    function addPiece(p, text) {
      if (!box) {
        if (seg.boxes.length) seg.glues.push(glue);   // glue before this word
        box = { pieces: [], text: '' };
        glue = null;
      }
      p.off = box.text.length;
      box.pieces.push(p);
      box.text += text;
    }
    function addSpace(node, start, end) {
      if (box) { seg.boxes.push(box); box = null; glue = { node, start, end }; }
      else if (glue) { glue.endNode = node; glue.end2 = end; }   // run continues
      else if (seg.boxes.length) glue = { node, start, end };
    }

    (function walk(parent) {
      for (const n of Array.from(parent.childNodes)) {
        if (!ok) return;
        if (n.nodeType === 3) {
          const t = n.data;
          let i = 0, m;
          WS.lastIndex = 0;
          while ((m = WS.exec(t))) {
            if (m.index > i) addPiece({ node: n, start: i, end: m.index }, t.slice(i, m.index));
            addSpace(n, m.index, m.index + m[0].length);
            i = m.index + m[0].length;
          }
          if (i < t.length) addPiece({ node: n, start: i, end: t.length }, t.slice(i));
        } else if (n.nodeType === 1) {
          if (SKIP_TAGS.has(n.tagName)) continue;
          if (n.tagName === 'BR') { endSeg(); continue; }
          const cs = getComputedStyle(n);
          if (cs.display === 'none') continue;
          const tag = n.tagName.toUpperCase();
          if (ATOMIC.has(tag) || /^inline-/.test(cs.display)) {
            atoms.add(n);
            addPiece({ el: n }, '\uFFFC');
          } else if (INLINE_DISPLAYS.has(cs.display)) {
            if (cs.whiteSpace === 'nowrap' || cs.whiteSpace === 'pre') { atoms.add(n); addPiece({ el: n }, '\uFFFC'); }
            else walk(n);
          } else { ok = false; return; }   // a block inside: leave this element alone
        }
      }
    })(el);
    endSeg();
    return ok ? segs : null;
  }


  /* ===== 3. MEASURE words and spaces in the real font ===== */
  const range = document.createRange();
  const canvas = document.createElement('canvas').getContext('2d');
  const fontCache = new Map();

  function rectsOf(p, s, e) {
    if (p.el) return [p.el.getBoundingClientRect()];
    range.setStart(p.node, s); range.setEnd(p.node, e);
    return range.getClientRects();
  }
  function widthOf(p, s, e) {
    if (p.el) {
      const cs = getComputedStyle(p.el);
      return p.el.getBoundingClientRect().width + (parseFloat(cs.marginLeft) || 0) + (parseFloat(cs.marginRight) || 0);
    }
    let w = 0;
    for (const r of rectsOf(p, s, e)) w += r.width;
    return w;
  }
  function styleOf(node) {
    const el = node.nodeType === 1 ? node : node.parentElement;
    let f = fontCache.get(el);
    if (!f) {
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize) || 16;
      f = {
        fs,
        ls: cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing) || 0,
        ws: cs.wordSpacing === 'normal' ? 0 : parseFloat(cs.wordSpacing) || 0,
        font: cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily,
      };
      fontCache.set(el, f);
    }
    return f;
  }
  function textWidth(f, s) {
    canvas.font = f.font;
    return canvas.measureText(s).width + f.ls * s.length;
  }
  const charCount = s => Array.from(s).length;

  // Split each word into parts at places a line may break inside it.
  function breakPointsIn(text, allowSoft) {
    const pts = [];   // {at, kind}
    const re = /[\p{L}\p{N}][-‐](?=[\p{L}\p{N}]{2})|[—–](?=\S)|\/(?=[\p{L}\p{N}]{2})/gu;
    let m;
    while ((m = re.exec(text))) {
      const at = m.index + m[0].length;
      if (at >= 2 && at < text.length - 1) pts.push({ at, kind: /[-‐]$/.test(m[0]) ? 'hard' : 'dash' });
    }
    if (allowSoft && hyph) {
      const wre = /\p{L}+/gu;
      while ((m = wre.exec(text))) {
        const w = m[0];
        if (w.length < RAG.hyphenMinWord) continue;
        if (/^\p{Lu}/u.test(w) && m.index === 0 && /\p{Lu}/u.test(w.slice(1))) continue; // ACRONYMS
        if (/^\p{Lu}/u.test(w)) continue;                                                // Names
        for (const p of hyphenate(w)) pts.push({ at: m.index + p, kind: 'soft' });
      }
    }
    pts.sort((a, b) => a.at - b.at);
    return pts;
  }

  // Map a character offset in a word to (piece, offset in node)
  function locate(box, at) {
    for (let i = box.pieces.length - 1; i >= 0; i--) {
      const p = box.pieces[i];
      if (at >= p.off) return { p, i, o: p.el ? null : p.start + (at - p.off) };
    }
    return { p: box.pieces[0], i: 0, o: box.pieces[0].start };
  }

  function measureSegment(seg, allowSoft) {
    const parts = [];
    const words = [];
    const gaps = [];
    // measure gaps first (same-line neighbours give exact space widths)
    const firstRect = [], lastRect = [];
    seg.boxes.forEach((b, i) => {
      const p0 = b.pieces[0], p1 = b.pieces[b.pieces.length - 1];
      const r0 = rectsOf(p0, p0.start, p0.end), r1 = rectsOf(p1, p1.start, p1.end);
      firstRect[i] = r0[0]; lastRect[i] = r1[r1.length - 1];
    });
    seg.glues.forEach((g, i) => {
      const a = lastRect[i], b = firstRect[i + 1];
      const f = styleOf(g.node);
      let w = null;
      if (a && b && Math.abs(a.top - b.top) < 2 && b.left >= a.right) w = b.left - a.right;
      g.w = w; g.f = f;
      if (w !== null) gaps.push(w);
    });
    const median = gaps.length ? gaps.slice().sort((x, y) => x - y)[gaps.length >> 1] : null;
    seg.glues.forEach(g => {
      if (g.w === null) g.w = median !== null ? median : textWidth(g.f, ' ') + g.f.ws;
    });

    seg.boxes.forEach((b, bi) => {
      const info = wordInfo(b.text);
      words.push(info);
      const pts = breakPointsIn(b.text, allowSoft);
      const cuts = [0, ...pts.map(p => p.at), b.text.length];
      for (let c = 0; c < cuts.length - 1; c++) {
        const s = cuts[c], e = cuts[c + 1];
        let w = 0, k = 0;
        let fsLast = 16;
        for (const p of b.pieces) {
          if (p.el) { if (p.off >= s && p.off < e) w += widthOf(p); continue; }
          const ps = Math.max(s, p.off), pe = Math.min(e, p.off + (p.end - p.start));
          if (pe <= ps) continue;
          const f = styleOf(p.node);
          const a0 = p.start + ps - p.off, a1 = p.start + pe - p.off;
          w += widthOf(p, a0, a1);
          k += charCount(p.node.data.slice(a0, a1)) * f.fs / 1000;
          fsLast = f.fs;
        }
        const last = c === cuts.length - 2;
        const kind = last ? (bi < seg.boxes.length - 1 ? 'space' : 'end') : pts[c].kind;
        const part = { w, k, word: bi, after: kind, s, e };
        if (kind === 'space') { const g = seg.glues[bi]; part.gw = g.w; part.gk = g.f.fs / 1000; }
        if (kind === 'soft') {
          const loc = locate(b, e - 1);
          const f = styleOf(loc.p.el || loc.p.node);
          part.hw = textWidth(f, '-'); part.hk = f.fs / 1000;
        }
        part.fs = fsLast;
        parts.push(part);
      }
    });
    return { parts, words };
  }

  function wordInfo(raw) {
    const core = raw.replace(STRIP, '');
    const lower = core.toLowerCase();
    return {
      raw,
      lower,
      sentEnd: SENT_END.test(raw) && !ABBREV.test(raw),
      clauseEnd: CLAUSE_END.test(raw),
      article: ARTICLES.has(lower) && !/[.,;:!?]$/.test(raw),
      weak: WEAK.has(lower) && !/[.,;:!?]$/.test(raw),
      title: TITLES.test(raw),
      amp: raw === '&' || raw === '+' || /&$/.test(raw),
      num: NUMBER.test(raw),
      month: MONTHS.test(core),
      cap: /^\p{Lu}/u.test(core),
      dashStart: DASH_START.test(raw),
      letters: (core.match(/\p{L}/gu) || []).length,
    };
  }


  /* ===== 4. CHOOSE breaks + tracking for a whole paragraph ===== */
  function breakPenalty(words, i, kind) {
    const a = words[i], b = words[i + 1];
    if (kind === 'soft') return W.softHyphen;
    if (kind === 'hard') return W.hardHyphen;
    if (kind === 'dash') return W.dash;
    if (!b) return 0;
    let p = 0;
    if (!a.sentEnd && !a.clauseEnd) p += 6;
    else if (a.clauseEnd) p += 1;
    if (a.article) p += 80;
    else if (a.title) p += 100;
    else if (a.amp) p += 80;
    else if (a.weak) p += 30;
    else if (a.letters <= 2 && !a.sentEnd && !a.clauseEnd) p += 12;
    if (a.num && !a.sentEnd && !a.clauseEnd) p += 40;          // 3 | months
    if (a.month && b.num) p += 100;                            // May | 2027
    if ((a.weak || a.article) && b.num) p += 100;               // of | 2026
    const sentenceStart = i === 0 || words[i - 1].sentEnd;
    if (sentenceStart && !a.sentEnd && !a.clauseEnd && i > 0) p += 60;   // ...today. I | went
    if (b.sentEnd && words[i + 2]) p += 20;                    // line starts with a sentence's last word
    if (a.cap && b.cap && !sentenceStart && !a.clauseEnd && !a.sentEnd) p += 40;   // names
    if (b.dashStart) p += 60;
    return p;
  }

  // Even out the edge with tracking: each line moves toward its neighbours
  // (and a little toward the full measure), paying for every unit of tracking.
  // The last line is never stretched.
  function smooth(lines, maxW, T) {
    const n = lines.length - 1;            // lines that may move
    if (n < 1) return;
    for (let pass = 0; pass < 30; pass++) {
      let moved = 0;
      for (let i = 0; i < n; i++) {
        const l = lines[i];
        if (l.lone || l.k <= 0) continue;
        const kk = l.k / maxW, w0 = l.w / maxW;
        // cost(t) = S·Σ(neighbour − len)² + F·(1 − len)² + λ·(t/T)²,  len = w0 + kk·t
        let A = 0, B = 0;
        const add = (wt, target) => { A += wt * kk * kk; B += wt * kk * (target - w0); };
        if (i > 0) add(W.smoothStep, lines[i - 1].len / maxW);
        if (i < n - 1) add(W.smoothStep, lines[i + 1].len / maxW);
        add(W.smoothFill, 1);
        const tryT = lam => B / (A + lam / (T * T));
        let t = tryT(W.smoothLoose);
        if (t < 0) t = tryT(W.smoothTight);
        const hi = Math.min(T, (l.max - l.w) / l.k);   // never past the edge
        t = Math.max(-T, Math.min(hi, t));
        if (Math.abs(t - l.t) > 0.01) moved++;
        l.t = t; l.len = l.w + t * l.k;
      }
      if (!moved) break;
    }
  }

  function solve(m, maxW, firstMax, isHeading) {
    const { parts, words } = m;
    const n = parts.length;
    const T = RAG.tracking;
    const cumW = [0], cumK = [0];
    for (let i = 0; i < n; i++) {
      const p = parts[i];
      cumW.push(cumW[i] + p.w + (p.after === 'space' ? p.gw : 0));
      cumK.push(cumK[i] + p.k + (p.after === 'space' ? p.gk : 0));
    }
    const isBreak = i => i === n - 1 || parts[i].after !== 'end';
    const lineW = (a, b) => cumW[b + 1] - cumW[a] - (parts[b].after === 'space' ? parts[b].gw : 0) + (parts[b].after === 'soft' ? parts[b].hw : 0);
    const lineK = (a, b) => cumK[b + 1] - cumK[a] - (parts[b].after === 'space' ? parts[b].gk : 0) + (parts[b].after === 'soft' ? parts[b].hk : 0);

    // Fits on one line already? Leave it alone.
    if (lineW(0, n - 1) <= firstMax) return null;

    const memo = new Map();
    function line(a, b) {
      const key = a * 65536 + b;
      let L = memo.get(key);
      if (L) return L;
      const max = a === 0 ? firstMax : maxW;
      const w = lineW(a, b), k = lineK(a, b);
      const last = b === n - 1;
      let t = 0, cost = 0;
      // tighten only as much as needed to fit; smoothing comes later
      if (w > max) t = k > 0 ? -(w - max) / k : -Infinity;
      if (t < -T) { cost += W.overflow * (1 + (w - T * k - max) / maxW); t = -T; }
      cost += W.squeeze * (t / T) ** 2;
      const len = w + t * k;
      const frac = len / maxW;
      if (last) {
        const lastWords = parts[b].word - parts[a].word + 1;
        if (lastWords === 1 && a > 0) {
          const wd = words[parts[b].word];
          cost += (isHeading && wd.letters >= RAG.orphanWordHeading) ? W.orphanHeading : W.orphan;
        }
        const minLast = isHeading ? RAG.minLastLineHeading : RAG.minLastLine;
        if (frac < minLast) cost += W.shortLast * ((minLast - frac) / minLast) ** 1.5;
        if (frac < 1 / 3) cost += W.lastThird * ((1 / 3 - frac) * 3) ** 2;
        L = { w, k, t, len, cost, last: true };
      } else {
        const f = (max - len) / maxW;
        cost += W.short * (a === 0 ? W.firstLine : 1) * f * f;
        cost += breakPenalty(words, parts[b].word, parts[b].after);
        L = { w, k, t, len, cost, last: false };
      }
      memo.set(key, L);
      return L;
    }

    // Candidate ends for a line starting at part a
    const candMemo = new Map();
    function candidates(a) {
      let c = candMemo.get(a);
      if (c) return c;
      c = [];
      const max = a === 0 ? firstMax : maxW;
      let greedy = -1;
      for (let b = a; b < n; b++) {
        const w = lineW(a, b);
        if (w - T * lineK(a, b) > max + 0.01) break;
        if (!isBreak(b)) continue;
        if (w <= max) greedy = b;
        c.push(b);
      }
      if (!c.length) {   // nothing fits: the first possible break, overflowing
        let b = a; while (!isBreak(b)) b++;
        c.push(b);
      }
      const gWord = greedy >= 0 ? parts[greedy].word : parts[c[c.length - 1]].word;
      c = c.map(b => ({ b, back: Math.max(0, gWord - parts[b].word) }))
           .filter(x => x.back <= RAG.maxPullback + 1 || x.b === n - 1);
      if (!c.length) c = [{ b: (function () { let b = a; while (!isBreak(b)) b++; return b; })(), back: 0 }];
      candMemo.set(a, c);
      return c;
    }

    // DP over (line, line number capped at 3, lines since an added hyphen capped at 2)
    const best = new Map();   // key -> {cost, prev, a, b, kc, s}
    const keyOf = (a, b, kc, s) => ((a * 65536 + b) * 4 + kc) * 3 + s;
    const byEnd = Array.from({ length: n }, () => []);
    function push(st) {
      const k = keyOf(st.a, st.b, st.kc, st.s);
      const old = best.get(k);
      if (!old) { best.set(k, st); byEnd[st.b].push(st); }
      else if (st.cost < old.cost) Object.assign(old, st);
    }
    const softOK = (b, kc, s) => parts[b].after !== 'soft' || (kc >= 3 && s > 0 && b !== n - 1);
    // (s tracks lines since a hyphenated break, so none lands in the last two lines)

    for (const { b, back } of candidates(0)) {
      if (!softOK(b, 1, 2)) continue;
      const L = line(0, b);
      push({ a: 0, b, kc: 1, s: (parts[b].after === 'soft' || parts[b].after === 'hard') ? 0 : 2, cost: L.cost + pull(back, b), prev: null });
    }
    function pull(back, b) { return b === n - 1 ? 0 : Math.max(0, back - RAG.maxPullback) * W.pullback; }

    for (let e = 0; e < n - 1; e++) {
      for (const st of byEnd[e]) {
        const a2 = e + 1;
        const prevL = line(st.a, st.b);
        for (const { b, back } of candidates(a2)) {
          const kc = Math.min(st.kc + 1, 3);
          if (!softOK(b, kc, st.s)) continue;
          const s = (parts[b].after === 'soft' || parts[b].after === 'hard') ? 0 : Math.min(st.s + 1, 2);
          if (b === n - 1 && s < 2) continue;              // hyphen too close to the end
          const L = line(a2, b);
          let c = st.cost + L.cost + pull(back, b);
          if (!L.last) {
            c += W.step * ((L.len - prevL.len) / maxW) ** 2;
          }
          push({ a: a2, b, kc, s, cost: c, prev: st });
        }
      }
    }

    let end = null;
    for (const st of byEnd[n - 1]) if (!end || st.cost < end.cost) end = st;
    if (!end) return null;
    const lines = [];
    for (let st = end; st; st = st.prev) {
      const L = line(st.a, st.b);
      lines.unshift({ a: st.a, b: st.b, w: L.w, k: L.k, t: L.t, len: L.len,
        lone: parts[st.a].word === parts[st.b].word, max: st.a === 0 ? firstMax : maxW });
    }
    smooth(lines, maxW, T);
    // Is this a rag hyphenation could improve?
    let worst = 1;
    lines.forEach((l, i) => { if (i < lines.length - 1) worst = Math.min(worst, l.len / maxW); });
    return { lines, cost: end.cost, worst, poor: worst < 0.72 || end.cost >= W.orphan };
  }


  /* ===== 5. WRITE the breaks and tracking into the page ===== */
  function posAt(seg, part, edge) {
    // edge 'start' | 'end' of a part, as {node, offset} or {before|after: element}
    const box = seg.boxes[part.word];
    if (edge === 'start') {
      const { p, o } = locate(box, part.s);
      return p.el ? { before: p.el } : { node: p.node, o };
    }
    const { p, o } = locate(box, part.e - 1);
    return p.el ? { after: p.el } : { node: p.node, o: o + 1 };
  }

  function insertAt(pos, newNode) {
    if (pos.before) { pos.before.parentNode.insertBefore(newNode, pos.before); return; }
    if (pos.after) { pos.after.parentNode.insertBefore(newNode, pos.after.nextSibling); return; }
    const { node, o } = pos;
    if (o >= node.length) node.parentNode.insertBefore(newNode, node.nextSibling);
    else if (o <= 0) node.parentNode.insertBefore(newNode, node);
    else node.parentNode.insertBefore(newNode, node.splitText(o));
  }

  function textNodesBetween(root, startNode, endNode) {
    const out = [];
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    tw.currentNode = startNode;
    let n = startNode;
    while (n) { out.push(n); if (n === endNode) break; n = tw.nextNode(); }
    return out;
  }

  function insideAtom(node, root) {
    for (let e = node.parentElement; e && e !== root; e = e.parentElement) if (atoms.has(e) || e.namespaceURI !== 'http://www.w3.org/1999/xhtml') return true;
    return false;
  }

  function trackRange(root, start, end, t) {
    // start/end are text positions; wrap every text node piece between them
    const nodes = textNodesBetween(root, start.node, end.node);
    for (const node of nodes) {
      if (insideAtom(node, root)) continue;
      const s = node === start.node ? start.o : 0;
      const e = node === end.node ? end.o : node.length;
      if (e <= s) continue;
      let target = node;
      if (e < target.length) target.splitText(e);
      if (s > 0) target = target.splitText(s);
      const f = styleOf(target.parentElement);
      const wrap = document.createElement('rag-l');
      wrap.style.letterSpacing = (f.ls + t * f.fs / 1000).toFixed(3) + 'px';
      if (debug) wrap.dataset.t = t.toFixed(1);
      target.parentNode.insertBefore(wrap, target);
      wrap.appendChild(target);
    }
  }

  function firstTextPos(seg, part, fromEnd) {
    // nearest text position inside the part (atoms can't be tracked)
    const box = seg.boxes[part.word];
    const ps = box.pieces.filter(p => !p.el && p.off < part.e && p.off + (p.end - p.start) > part.s);
    if (!ps.length) return null;
    const p = fromEnd ? ps[ps.length - 1] : ps[0];
    if (!fromEnd) return { node: p.node, o: p.start + Math.max(0, part.s - p.off) };
    return { node: p.node, o: p.start + Math.min(p.end - p.start, part.e - p.off) };
  }

  function applySegment(el, seg, m, sol) {
    const { parts } = m;
    const L = sol.lines;
    for (let li = L.length - 1; li >= 0; li--) {
      const ln = L[li];
      // tracking for this line
      if (Math.abs(ln.t) >= 0.5) {
        let a = ln.a, b = ln.b;
        let s = firstTextPos(seg, parts[a], false);
        while (!s && a < b) s = firstTextPos(seg, parts[++a], false);
        let e = firstTextPos(seg, parts[b], true);
        while (!e && b > a) e = firstTextPos(seg, parts[--b], true);
        if (s && e) trackRange(el, s, e, ln.t);
      }
      // break before this line
      if (li > 0) {
        const prev = parts[L[li - 1].b];
        const br = document.createElement('rag-br');
        if (prev.after === 'space') {
          const g = seg.glues[prev.word];
          insertAt(g.endNode ? { node: g.endNode, o: g.end2 } : { node: g.node, o: g.end }, br);
        } else {
          const pos = posAt(seg, prev, 'end');
          if (prev.after === 'soft') {
            const hy = document.createElement('rag-hy');
            hy.setAttribute('aria-hidden', 'true');
            insertAt(pos, hy);
            hy.after(br);
          } else insertAt(pos, br);
        }
      }
    }
  }


  /* ===== 6. RUN: unrag → measure → solve → write → check ===== */
  function contentWidth(el) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const left = r.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
    let w = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    // If the box runs past the screen edge, set the text to what's visible,
    // mirroring the left margin so lines don't touch the edge.
    const vw = document.documentElement.clientWidth;
    if (left + w > vw + 0.5) w = vw - left - Math.min(Math.max(left, 0), 24);
    const fs = parseFloat(cs.fontSize) || 16;
    return { w, indent: parseFloat(cs.textIndent) || 0, fs, lh: parseFloat(cs.lineHeight) || fs * 1.25 };
  }

  function plan(el, extraSafety) {
    const geo = contentWidth(el);
    if (geo.w < 20) return null;
    const segs = readSegments(el);
    if (!segs) return null;
    const isHeading = el.matches(RAG.headings);
    const maxW = geo.w - RAG.safety - (extraSafety || 0);
    const out = [];
    let wantsHyphen = false;
    segs.forEach((seg, si) => {
      const firstMax = si === 0 ? maxW - geo.indent : maxW;
      let m = measureSegment(seg, false);
      let sol = solve(m, maxW, firstMax, isHeading);
      if (sol && sol.poor) {
        if (hyph) {
          const m2 = measureSegment(seg, true);
          const sol2 = solve(m2, maxW, firstMax, isHeading);
          if (sol2 && sol2.cost < sol.cost) { m = m2; sol = sol2; }
        } else wantsHyphen = true;
      }
      out.push({ seg, m, sol });
    });
    // lines this element should take once set
    const expected = out.reduce((n, o) => n + (o.sol ? o.sol.lines.length : 1), 0);
    return { geo, out, wantsHyphen, expected, changes: out.some(o => o.sol) };
  }

  function apply(el, p) {
    p.out.forEach(o => { if (o.sol) applySegment(el, o.seg, o.m, o.sol); });
    el.setAttribute('data-ragged', '');
  }

  // line boxes the element's text actually occupies
  function countLines(el, lh) {
    range.selectNodeContents(el);
    const rows = [];
    for (const r of range.getClientRects()) {
      if (r.width < 0.5 || r.height < 1) continue;
      const mid = (r.top + r.bottom) / 2;
      if (!rows.some(y => Math.abs(y - mid) < lh * 0.5)) rows.push(mid);
    }
    return rows.length;
  }

  function process(list) {
    fontCache.clear();
    list.forEach(unrag);                                   // write
    const plans = list.map(el => {                         // read
      const st = state.get(el) || {};
      state.set(el, st);
      st.bw = el.getBoundingClientRect().width;
      st.fs = parseFloat(getComputedStyle(el).fontSize);
      if (!eligible(el)) return null;
      const p = plan(el, 0);
      st.wantsHyphen = !!(p && p.wantsHyphen);
      if (st.wantsHyphen) loadHyphenation();
      return p && p.changes ? p : null;
    });
    plans.forEach((p, i) => { if (p) apply(list[i], p); }); // write
    plans.forEach((p, i) => {                              // read: did the browser re-wrap anything?
      if (!p) return;
      const el = list[i];
      if (countLines(el, p.geo.lh) <= p.expected) return;
      unrag(el);
      const p2 = plan(el, Math.max(3, p.geo.fs * 0.25));   // retry with more room at the edge
      if (!p2 || !p2.changes) return;
      apply(el, p2);
      if (countLines(el, p2.geo.lh) > p2.expected) unrag(el);
    });
  }


  /* ===== 7. HYPHENATION (Liang patterns, loaded on demand) ===== */
  function buildTrie(patterns) {
    const tree = {};
    for (const size in patterns) {
      const list = patterns[size].match(new RegExp('.{1,' + (+size) + '}', 'g')) || [];
      for (const pat of list) {
        const chars = pat.replace(/[0-9]/g, '');
        const points = pat.split(/\D/).map(x => +x || 0);
        let t = tree;
        for (const ch of chars) t = t[ch] || (t[ch] = {});
        t.pts = points;
      }
    }
    return tree;
  }
  function hyphenate(word) {
    // returns break offsets inside the word
    const w = '_' + word.toLowerCase() + '_';
    const pts = new Array(w.length + 1).fill(0);
    for (let i = 0; i < w.length; i++) {
      let t = hyph;
      for (let j = i; j < w.length; j++) {
        t = t[w[j]];
        if (!t) break;
        if (t.pts) t.pts.forEach((v, k) => { if (v > pts[i + k]) pts[i + k] = v; });
      }
    }
    const out = [];
    for (let i = RAG.hyphenLeft; i <= word.length - RAG.hyphenRight; i++) {
      if (pts[i + 1] % 2) out.push(i);
    }
    return out;
  }
  function loadHyphenation() {
    if (hyph || hyphLoading) return;
    hyphLoading = true;
    const s = document.createElement('script');
    s.src = new URL(RAG.hyphenFile, scriptSrc).href;
    s.async = true;
    s.onload = () => {
      if (window.RAG_HYPHENATION) {
        hyph = buildTrie(window.RAG_HYPHENATION.patterns);
        const again = Array.from(tracked).filter(el => (state.get(el) || {}).wantsHyphen);
        if (again.length) run(again);
      }
    };
    document.head.appendChild(s);
  }


  /* ===== 8. SCHEDULE: fonts first, on-screen first, never all at once ===== */
  // A paragraph is set as soon as ITS fonts are ready (not every font on the
  // page), on-screen paragraphs first, the rest in small chunks when idle.

  const normFam = f => f.trim().replace(/^["']|["']$/g, '').toLowerCase();
  function fontInfo(el) {
    const st = state.get(el) || {};
    state.set(el, st);
    if (!st.fonts) {
      const fonts = new Set(), fams = new Set();
      const add = e => {
        const cs = getComputedStyle(e);
        fonts.add(cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily);
        cs.fontFamily.split(',').forEach(f => fams.add(normFam(f)));
      };
      add(el);
      el.querySelectorAll('*').forEach(add);
      st.fonts = Array.from(fonts); st.fams = fams;
    }
    return st;
  }
  let fontsSettled = false;   // after document.fonts.ready, stop waiting on anything
  function fontsReady(el) {
    if (fontsSettled || !document.fonts || !document.fonts.check) return true;
    const st = fontInfo(el);
    if (st.waited) return true;                  // waited once already (e.g. a face failed)
    return st.fonts.every(f => { try { return document.fonts.check(f); } catch (e) { return true; } });
  }
  // Wait for just this element's faces, then set it
  function waitFonts(el) {
    const st = fontInfo(el);
    if (st.waiting) return;
    st.waiting = true;
    Promise.all(st.fonts.map(f => document.fonts.load(f).catch(() => null)))
      .then(() => { st.waiting = false; st.waited = true; if (pending.has(el)) schedule(el); });
  }

  const pending = new Set();          // waiting on a font
  function run(list) {
    if (!enabled) return;
    const go = [];
    for (const el of list) {
      if (!el.isConnected) continue;
      if (fontsReady(el)) { pending.delete(el); go.push(el); } else { pending.add(el); waitFonts(el); }
    }
    if (go.length) process(go);
  }

  // width changes → next frame
  let queue = new Set(), scheduled = false;
  function schedule(el) {
    queue.add(el);
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      const list = Array.from(queue);
      queue = new Set();
      run(list);
    });
  }

  // off-screen work → idle time, a few elements at a time
  const idleQ = [];
  const whenIdle = window.requestIdleCallback
    ? f => requestIdleCallback(f, { timeout: 400 })
    : f => setTimeout(f, 40);
  let idling = false;
  function idleLater(list) {
    idleQ.push(...list);
    if (!idling) { idling = true; whenIdle(idleStep); }
  }
  function idleStep(deadline) {
    const until = performance.now() + (deadline && deadline.timeRemaining ? Math.max(4, Math.min(deadline.timeRemaining(), 12)) : 8);
    while (idleQ.length && performance.now() < until) run(idleQ.splice(0, 4));
    if (idleQ.length) whenIdle(idleStep); else idling = false;
  }

  const ro = 'ResizeObserver' in window ? new ResizeObserver(entries => {
    for (const en of entries) {
      const el = en.target;
      const st = state.get(el);
      if (!st || st.bw === undefined) continue;          // not set yet: the queues own it
      const box = en.borderBoxSize && en.borderBoxSize[0];
      const w = box ? box.inlineSize : el.getBoundingClientRect().width;
      if (Math.abs(st.bw - w) > 0.5) schedule(el);       // width changed (height changes are ours)
    }
  }) : null;

  function collect() {
    const found = Array.from(document.querySelectorAll(RAG.selector))
      .filter(el => !el.closest(RAG.exclude))
      // the innermost match wins (e.g. a <p> inside an <li>)
      .filter(el => !el.querySelector(RAG.selector));
    found.forEach(el => {
      if (tracked.has(el)) return;
      tracked.add(el);
      if (ro) ro.observe(el);
    });
    return found;
  }

  // Set everything now (for the console, or after changing text with JS)
  function refresh(el) {
    if (!enabled) return;
    process(el ? [el] : collect());
  }

  function start() {
    const all = collect();
    const vh = window.innerHeight || 800;
    const now = [], later = [];
    for (const el of all) {
      const r = el.getBoundingClientRect();
      (r.bottom > -vh * 0.5 && r.top < vh * 1.5 ? now : later).push(el);
    }
    run(now);
    idleLater(later);
    // safety net: never wait on a font forever
    const giveUp = () => { fontsSettled = true; if (pending.size) run(Array.from(pending)); };
    if (document.fonts) document.fonts.ready.then(giveUp);
    setTimeout(giveUp, 4000);
  }

  window.rag = {
    refresh,
    off() { enabled = false; tracked.forEach(unrag); },
    on() { enabled = true; refresh(); },
    settings: RAG,
  };

  // Narrow screens are where hyphenation is most likely needed: fetch the
  // patterns now, alongside the page, so they're ready for the first pass.
  if (Math.min(window.innerWidth, screen.width || 9999) < 700) loadHyphenation();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
