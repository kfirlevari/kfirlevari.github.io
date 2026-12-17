(function() {
  "use strict";

  /**
   * Easy selector helper function
   */
  const select = (el, all = false) => {
    el = el.trim()
    if (all) {
      return [...document.querySelectorAll(el)]
    } else {
      return document.querySelector(el)
    }
  }

  /**
   * Easy event listener function
   */
  const on = (type, el, listener, all = false) => {
    let selectEl = select(el, all)
    if (selectEl) {
      if (all) {
        selectEl.forEach(e => e.addEventListener(type, listener))
      } else {
        selectEl.addEventListener(type, listener)
      }
    }
  }

  /**
   * Easy on scroll event listener 
   */
  const onscroll = (el, listener) => {
    el.addEventListener('scroll', listener)
  }

  /**
   * Navbar links active state on scroll
   */
  let navbarlinks = select('#navbar .scrollto', true)
  const navbarlinksActive = () => {
    let position = window.scrollY + 200
    navbarlinks.forEach(navbarlink => {
      if (!navbarlink.hash) return
      let section = select(navbarlink.hash)
      if (!section) return
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        navbarlink.classList.add('active')
      } else {
        navbarlink.classList.remove('active')
      }
    })
  }
  window.addEventListener('load', navbarlinksActive)
  onscroll(document, navbarlinksActive)

  /**
   * Scrolls to an element with header offset
   */
  const scrollto = (el) => {
    let elementPos = select(el).offsetTop
    window.scrollTo({
      top: elementPos,
      behavior: 'smooth'
    })
  }

  /**
   * Back to top button
   */
  let backtotop = select('.back-to-top')
  if (backtotop) {
    const toggleBacktotop = () => {
      if (window.scrollY > 100) {
        backtotop.classList.add('active')
      } else {
        backtotop.classList.remove('active')
      }
    }
    window.addEventListener('load', toggleBacktotop)
    onscroll(document, toggleBacktotop)
  }

  /**
   * Mobile nav toggle
   */
  on('click', '.mobile-nav-toggle', function(e) {
    select('body').classList.toggle('mobile-nav-active')
    this.classList.toggle('bi-list')
    this.classList.toggle('bi-x')
  })

  /**
   * Scrool with ofset on links with a class name .scrollto
   */
  on('click', '.scrollto', function(e) {
    if (select(this.hash)) {
      e.preventDefault()

      let body = select('body')
      if (body.classList.contains('mobile-nav-active')) {
        body.classList.remove('mobile-nav-active')
        let navbarToggle = select('.mobile-nav-toggle')
        navbarToggle.classList.toggle('bi-list')
        navbarToggle.classList.toggle('bi-x')
      }
      scrollto(this.hash)
    }
  }, true)

  /**
   * Scroll with ofset on page load with hash links in the url
   */
  window.addEventListener('load', () => {
    if (window.location.hash) {
      if (select(window.location.hash)) {
        scrollto(window.location.hash)
      }
    }
  });

  /**
   * Preloader
   */
  let preloader = select('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.remove()
    });
  }

  /**
   * Hero sea-wave title transition
   */
  const waveLine = select('.hero-wave-line');
  if (waveLine) {
    const originEl = waveLine.querySelector('.wave-origin');
    const stageEl = waveLine.querySelector('.wave-stage');
    const canvas = waveLine.querySelector('.wave-canvas');
    const rawItems = stageEl ? stageEl.getAttribute('data-wave-items') : '';
    const items = rawItems ? rawItems.split(',').map(s => s.trim()).filter(Boolean) : [];

    if (originEl && stageEl && canvas && items.length > 0) {
      const ctx = canvas.getContext('2d');
      const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Accessible live region so screen readers read full phrases, not per-letter spans
      const srEl = document.createElement('span');
      srEl.className = 'visually-hidden';
      srEl.textContent = items[0];
      stageEl.appendChild(srEl);

      // Invisible sizer for the longest phrase so "I'm" never shifts on centered mobile/tablet viewports
      const longestItem = items.reduce((a, b) => (b.length > a.length ? b : a), items[0]);
      const sizerEl = document.createElement('span');
      sizerEl.className = 'wave-title wave-sizer';
      sizerEl.setAttribute('aria-hidden', 'true');
      sizerEl.textContent = longestItem;
      stageEl.appendChild(sizerEl);

      // Wrap "I'm" with an expanding echo copy of itself (no geometric circles)
      const originLabel = originEl.textContent;
      originEl.textContent = '';
      const originTextEl = document.createElement('span');
      originTextEl.className = 'wave-origin-text';
      originTextEl.textContent = originLabel;
      const originEchoEl = document.createElement('span');
      originEchoEl.className = 'wave-origin-echo';
      originEchoEl.setAttribute('aria-hidden', 'true');
      originEchoEl.textContent = originLabel;
      originEl.appendChild(originEchoEl);
      originEl.appendChild(originTextEl);

      const clamp = (v, min, max) => (v < min ? min : (v > max ? max : v));
      const smoothstep = (edge0, edge1, x) => {
        const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
        return t * t * (3 - 2 * t);
      };
      const easeWave = (x) => {
        const s = x * x * (3 - 2 * x);
        const o = 1 - Math.pow(1 - x, 2.15);
        return s * 0.65 + o * 0.35;
      };
      const packet = (dx, leadW, trailW) => {
        const w = dx > 0 ? leadW : trailW;
        const r = dx / w;
        return Math.exp(-r * r);
      };

      const buildTitleEl = (text, splitChars) => {
        const el = document.createElement('span');
        el.className = 'wave-title';
        el.setAttribute('aria-hidden', 'true');
        if (!splitChars) {
          el.textContent = text;
          return { el, chars: [] };
        }
        const chars = [];
        for (const ch of [...text]) {
          const span = document.createElement('span');
          span.className = 'wave-char';
          span.textContent = ch === ' ' ? '\u00A0' : ch;
          el.appendChild(span);
          chars.push(span);
        }
        return { el, chars };
      };

      const measureChars = (charEls) =>
        charEls.map(el => ({
          el,
          cx: el.offsetLeft + el.offsetWidth * 0.5
        }));

      let currentIndex = 0;
      let currentTitleEl = stageEl.querySelector('.wave-title');
      let currentChars = [];
      let currentWidth = 0;
      let outgoingTitleEl = null;
      let outgoingChars = [];
      let rafId = null;
      let dwellTimer = null;
      let isHeroVisible = true;
      let isPageVisible = !document.hidden;
      let hasStarted = false;

      const clearOriginStyle = () => {
        originEchoEl.style.opacity = '0';
        originEchoEl.style.transform = '';
        originEchoEl.style.filter = '';
      };

      const clearCanvas = () => {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      };

      const resetToCleanRest = (index) => {
        if (outgoingTitleEl && outgoingTitleEl.parentNode) {
          outgoingTitleEl.remove();
        }
        outgoingTitleEl = null;
        outgoingChars = [];

        const cleanEl = document.createElement('span');
        cleanEl.className = 'wave-title is-current';
        cleanEl.setAttribute('aria-hidden', 'true');
        cleanEl.textContent = items[index];
        if (currentTitleEl && currentTitleEl.parentNode) {
          currentTitleEl.replaceWith(cleanEl);
        } else {
          stageEl.insertBefore(cleanEl, srEl);
        }
        currentTitleEl = cleanEl;
        currentChars = [];
        currentWidth = cleanEl.offsetWidth;
        currentIndex = index;
        srEl.textContent = items[index];
        clearOriginStyle();
        clearCanvas();
      };

      const DWELL_MS = 2000;

      // Reduced-motion gentle crossfade fallback
      if (reducedMotion) {
        if (currentTitleEl) {
          currentTitleEl.setAttribute('aria-hidden', 'true');
        }
        const cycleReduced = () => {
          clearTimeout(dwellTimer);
          if (!isHeroVisible || !isPageVisible) return;
          dwellTimer = setTimeout(() => {
            const nextIdx = (currentIndex + 1) % items.length;
            if (currentTitleEl) {
              currentTitleEl.style.opacity = '0';
            }
            setTimeout(() => {
              resetToCleanRest(nextIdx);
              if (currentTitleEl) {
                currentTitleEl.style.opacity = '0';
                requestAnimationFrame(() => {
                  if (currentTitleEl) currentTitleEl.style.opacity = '1';
                });
              }
              cycleReduced();
            }, 600);
          }, DWELL_MS);
        };
        window.addEventListener('load', () => {
          cycleReduced();
        });
      } else {
        const PULSE_DURATION = 800;
        const WAVE_DELAY = 210;
        const POUR_MS = 330;
        const WAVE_SETTLE_MS = 280;

        let activeWave = null;
        let nextWaveAt = 0;

        const startWaveCycle = (nextIdx, isIntro, now) => {
          if (!isHeroVisible || !isPageVisible) return;

          // Clean up any older outgoing element if still mounted
          if (outgoingTitleEl && outgoingTitleEl.parentNode) {
            outgoingTitleEl.remove();
          }
          outgoingTitleEl = null;
          outgoingChars = [];

          // Seamlessly promote the currently lingering title into outgoing, preserving each letter's live state
          if (!isIntro && currentTitleEl) {
            if (currentChars.length > 0) {
              currentTitleEl.classList.remove('is-incoming', 'is-current');
              currentTitleEl.classList.add('is-outgoing');
              outgoingTitleEl = currentTitleEl;
              const prevW = currentWidth || outgoingTitleEl.offsetWidth || 1;
              outgoingChars = currentChars.map(c => ({
                el: c.el,
                ratio: clamp(c.cx / prevW, 0, 1),
                snap: c.state ? { ...c.state } : { tx: 0, scX: 1, scY: 1, op: 1, blur: 0 }
              }));
            } else {
              const prevBuilt = buildTitleEl(items[currentIndex], true);
              prevBuilt.el.classList.add('is-outgoing');
              currentTitleEl.replaceWith(prevBuilt.el);
              outgoingTitleEl = prevBuilt.el;
              const prevW = prevBuilt.el.offsetWidth || 1;
              outgoingChars = measureChars(prevBuilt.chars).map(c => ({
                el: c.el,
                ratio: clamp(c.cx / prevW, 0, 1),
                snap: { tx: 0, scX: 1, scY: 1, op: 1, blur: 0 }
              }));
            }
          } else if (currentTitleEl) {
            currentTitleEl.remove();
            currentTitleEl = null;
          }

          // Prepare incoming title split into characters (hidden until canvas liquid-ink glyph hands off cleanly)
          const nextBuilt = buildTitleEl(items[nextIdx], true);
          nextBuilt.el.classList.add('is-incoming');
          nextBuilt.chars.forEach(ch => {
            ch.style.opacity = '0';
          });
          stageEl.insertBefore(nextBuilt.el, srEl);

          // Measure exact CSS alphabetic baseline & per-character layout boxes (immune to ancestor transforms)
          const baselineProbe = document.createElement('span');
          baselineProbe.setAttribute('aria-hidden', 'true');
          baselineProbe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline;';
          nextBuilt.el.appendChild(baselineProbe);
          const baselineY = baselineProbe.offsetTop;
          baselineProbe.remove();

          const nextChars = nextBuilt.chars.map(el => ({
            el,
            left: el.offsetLeft,
            right: el.offsetLeft + el.offsetWidth,
            cx: el.offsetLeft + el.offsetWidth * 0.5,
            state: { tx: 0, scX: 1, scY: 1, op: 0, blur: 0 }
          }));
          const nextWidth = nextBuilt.el.offsetWidth;
          const titleH = nextBuilt.el.offsetHeight;
          currentTitleEl = nextBuilt.el;
          currentChars = nextChars;
          currentWidth = nextWidth;
          currentIndex = nextIdx;
          srEl.textContent = items[nextIdx];

          // Snapshot layout geometry once (offset* is immune to ancestor CSS transforms like AOS zoom-in)
          const csTitle = window.getComputedStyle(nextBuilt.el);
          const H = parseFloat(csTitle.fontSize) || 26;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const PAD_L = Math.ceil(H * 1.9);
          const PAD_R = Math.ceil(H * 2.2);
          const PAD_Y = Math.ceil(H * 1.45);
          const originCenterX = originEl.offsetLeft + originEl.offsetWidth * 0.5;
          const originCenterY = originEl.offsetTop + originEl.offsetHeight * 0.5;
          const stageLeft = stageEl.offsetLeft;
          const titleOffsetTop = stageEl.offsetTop + nextBuilt.el.offsetTop;
          const targetW = Math.max(nextWidth, 60);

          // Render pixel-exact isolated per-character glyph buffers (SLOT_PAD prevents neighbor bleed)
          const SLOT_PAD = 8;
          const offPadX = 10;
          const offPadY = 12;
          const offW = Math.ceil(targetW + nextChars.length * SLOT_PAD + offPadX * 2);
          const offH = Math.ceil(titleH + offPadY * 2);
          const fontSpec = `${csTitle.fontStyle} ${csTitle.fontWeight} ${csTitle.fontSize} ${csTitle.fontFamily}`;

          const offCanvas = document.createElement('canvas');
          offCanvas.width = Math.round(offW * dpr);
          offCanvas.height = Math.round(offH * dpr);
          const offCtx = offCanvas.getContext('2d');
          offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          offCtx.font = fontSpec;
          offCtx.fillStyle = csTitle.color || '#0563bb';
          offCtx.textBaseline = 'alphabetic';
          offCtx.textAlign = 'left';

          for (let i = 0; i < nextChars.length; i++) {
            const c = nextChars[i];
            const ch = c.el.textContent;
            c.slotX = offPadX + c.left + i * SLOT_PAD;
            c.isSpace = !ch || ch === '\u00A0';
            if (!c.isSpace) {
              offCtx.fillText(ch, c.slotX, offPadY + baselineY);
            }
          }

          // Sea-cyan luminous shimmer copy of exact glyphs (blends letters seamlessly out of the wave crest)
          const offFoamCanvas = document.createElement('canvas');
          offFoamCanvas.width = offCanvas.width;
          offFoamCanvas.height = offCanvas.height;
          const foamCtx = offFoamCanvas.getContext('2d');
          foamCtx.drawImage(offCanvas, 0, 0);
          foamCtx.globalCompositeOperation = 'source-in';
          foamCtx.fillStyle = '#4cb6f0';
          foamCtx.fillRect(0, 0, offFoamCanvas.width, offFoamCanvas.height);

          // Scan exact vertical ink bounds per character once so liquid-ink strips wrap only real glyph ink
          const imgData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height).data;
          const imgW = offCanvas.width;
          const imgH = offCanvas.height;
          const scanY0 = clamp(Math.floor((offPadY + baselineY - H * 0.86) * dpr), 0, imgH - 1);
          const scanY1 = clamp(Math.ceil((offPadY + baselineY + H * 0.24) * dpr), scanY0 + 1, imgH);

          // Size main HiDPI canvas
          const canvasW = Math.ceil(stageLeft + targetW + PAD_L + PAD_R);
          const canvasH = Math.ceil(waveLine.offsetHeight + PAD_Y * 2);
          canvas.style.left = -PAD_L + 'px';
          canvas.style.top = -PAD_Y + 'px';
          canvas.style.width = canvasW + 'px';
          canvas.style.height = canvasH + 'px';
          canvas.width = Math.round(canvasW * dpr);
          canvas.height = Math.round(canvasH * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const ox = PAD_L + originCenterX;
          const oy = PAD_Y + originCenterY;
          const stageCanvasX = PAD_L + stageLeft;
          const titleCanvasTop = PAD_Y + titleOffsetTop;
          const offOriginCanvasY = titleCanvasTop - offPadY;

          // Original wave timing: starts inside "I'm" and stops strictly at the last character of the new title
          const startX = originCenterX - stageLeft;
          const crestEndX = Math.max(targetW - H * 0.2, H * 2.2);
          const travelDist = crestEndX - startX;
          const crestDuration = clamp(620 + travelDist * 1.55, 780, 1420);
          const shoreEdgeCanvasX = stageCanvasX + targetW + H * 0.25;

          const findArrivalMs = (cx) => {
            if (cx <= startX) return WAVE_DELAY;
            if (cx >= crestEndX) return WAVE_DELAY + crestDuration;
            const target = (cx - startX) / travelDist;
            let lo = 0;
            let hi = 1;
            for (let k = 0; k < 14; k++) {
              const mid = (lo + hi) * 0.5;
              if (easeWave(mid) < target) lo = mid;
              else hi = mid;
            }
            return WAVE_DELAY + (lo + hi) * 0.5 * crestDuration;
          };

          let lastCharEnd = 0;
          for (let i = 0; i < nextChars.length; i++) {
            const c = nextChars[i];
            const charW = c.right - c.left;
            c.arriveMs = findArrivalMs(c.cx);
            c.coalesceStartMs = c.arriveMs - 45;
            c.coalesceDurMs = POUR_MS;

            if (c.isSpace || charW <= 0) continue;

            const x0Px = clamp(Math.floor((c.slotX - 2) * dpr), 0, imgW - 1);
            const x1Px = clamp(Math.ceil((c.slotX + charW + 2) * dpr), x0Px + 1, imgW);
            let minInkY = scanY1;
            let maxInkY = scanY0;
            for (let py = scanY0; py < scanY1; py++) {
              const rowOff = py * imgW;
              for (let px = x0Px; px < x1Px; px++) {
                if (imgData[(rowOff + px) * 4 + 3] > 64) {
                  if (py < minInkY) minInkY = py;
                  if (py > maxInkY) maxInkY = py;
                }
              }
            }
            if (minInkY <= maxInkY) {
              c.inkTopOff = Math.max(0, minInkY / dpr - 1);
              c.inkBotOff = Math.min(offH, maxInkY / dpr + 1);
            } else {
              c.inkTopOff = offPadY + baselineY - H * 0.72;
              c.inkBotOff = offPadY + baselineY + H * 0.14;
            }
            lastCharEnd = c.coalesceStartMs + POUR_MS;
          }

          const waveEndMs = Math.max(WAVE_DELAY + crestDuration + WAVE_SETTLE_MS, lastCharEnd);
          const phaseDuration = Math.max(PULSE_DURATION, waveEndMs);

          activeWave = {
            startTime: now,
            H,
            dpr,
            targetW,
            lastCharEnd,
            lingerStartAt: now + lastCharEnd,
            offCanvas,
            offFoamCanvas,
            offOriginCanvasY,
            canvasW,
            canvasH,
            ox,
            oy,
            stageCanvasX,
            shoreEdgeCanvasX,
            startX,
            travelDist,
            crestDuration,
            waveEndMs,
            phaseDuration,
            canvasCleared: false
          };
          nextWaveAt = now + phaseDuration + DWELL_MS;
        };

        const tick = (now) => {
          if (!isHeroVisible || !isPageVisible) {
            rafId = null;
            return;
          }

          if (activeWave) {
            const w = activeWave;
            const elapsed = now - w.startTime;
            const H = w.H;

            // 1. Origin "I'm" pulse: stationary center "I'm", bigger translucent "I'm" expanding outward and fading
            const echoU = clamp(elapsed / PULSE_DURATION, 0, 1);
            if (echoU > 0 && echoU < 1) {
              const echoEase = 1 - Math.pow(1 - echoU, 2.15);
              const echoScale = 1 + 0.78 * echoEase;
              const echoOp = smoothstep(0, 0.12, echoU) * Math.pow(1 - echoU, 1.55) * 0.62;
              const echoBlur = Math.pow(echoU, 1.4) * 2.2;
              originEchoEl.style.opacity = echoOp.toFixed(3);
              originEchoEl.style.transform = `scale(${echoScale.toFixed(4)})`;
              originEchoEl.style.filter = echoBlur > 0.08 ? `blur(${echoBlur.toFixed(2)}px)` : '';
            } else {
              clearOriginStyle();
            }

            // 2. Outgoing characters accelerate seamlessly from their gentle shoreline linger into full beach dissolve
            if (outgoingTitleEl && outgoingChars.length > 0) {
              for (let i = 0; i < outgoingChars.length; i++) {
                const { el, ratio, snap } = outgoingChars[i];
                const charDur = w.waveEndMs * (0.84 + 0.16 * ratio);
                const cu = clamp(elapsed / charDur, 0, 1);
                if (cu >= 1) {
                  el.style.opacity = '0';
                  el.style.filter = '';
                } else {
                  const accel = cu * (0.35 + 0.65 * cu);
                  const tx = snap.tx + (H * 0.92 - snap.tx) * accel;
                  const scX = snap.scX + (1.26 - snap.scX) * accel;
                  const scY = snap.scY + (1.15 - snap.scY) * accel;
                  const blurPx = snap.blur + (6.8 - snap.blur) * Math.pow(cu, 0.92);
                  const op = snap.op * Math.pow(1 - cu, 1.65);
                  el.style.opacity = op.toFixed(3);
                  el.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${scX.toFixed(3)}, ${scY.toFixed(3)})`;
                  el.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : '';
                }
              }
            }

            // 3. Original live multi-line sea wave + letters flowing directly out of it
            const u = clamp((elapsed - WAVE_DELAY) / w.crestDuration, 0, 1);
            const settleU = clamp((elapsed - (WAVE_DELAY + w.crestDuration)) / WAVE_SETTLE_MS, 0, 1);
            const waveX = w.startX + w.travelDist * easeWave(u);
            const wx = w.stageCanvasX + waveX;

            if (elapsed >= WAVE_DELAY && elapsed <= w.waveEndMs + 40) {
              ctx.clearRect(0, 0, w.canvasW, w.canvasH);
              w.canvasCleared = false;

              const fadeIn = smoothstep(0, 0.12, u);
              const fadeOut = 1 - smoothstep(0.0, 1.0, settleU);
              const life = fadeIn * fadeOut;
              const ampScaleLife = Math.pow(fadeOut, 0.55);
              const wavePhase = u + settleU * 0.18;
              const shoreAtten = (x) => 1 - smoothstep(w.shoreEdgeCanvasX - H * 1.05, w.shoreEdgeCanvasX, x);

              // Exact crest & undertow Y evaluators so each letter's ink flows directly out of the wave layers
              const evalCrestY = (x) => {
                const dx = x - wx + H * 0.06;
                const e = packet(dx, H * 0.76, H * 3.2) * ampScaleLife * shoreAtten(x);
                return w.oy + H * 0.28 - e * H * (0.74 + 0.15 * Math.sin(dx * 0.070 - wavePhase * 10.4));
              };
              const evalUndertowY = (x) => {
                const dx = x - wx + H * 0.65;
                const e = packet(dx, H * 0.92, H * 3.5) * ampScaleLife * shoreAtten(x);
                return w.oy + H * 0.42 - e * H * (0.34 + 0.15 * Math.sin(dx * 0.060 - wavePhase * 8.6 + 1.3));
              };

              // 3a. Draw the original live sea wave (Layers A, B, C, D)
              if (settleU < 1 && life > 0.004) {
                const gradLeft = wx - H * 4.6;
                const gradRight = Math.min(w.shoreEdgeCanvasX, wx + H * 1.65);
                const spanLeft = Math.max(w.ox - 10, gradLeft);
                const spanRight = Math.min(w.shoreEdgeCanvasX, wx + H * 1.65);
                const step = 3;

                if (spanRight > spanLeft + 6 && gradRight > gradLeft + 6) {
                  // Layer A: Soft translucent sea-swell ribbon fill
                  ctx.save();
                  ctx.beginPath();
                  const pts = [];
                  for (let x = spanLeft; x <= spanRight; x += step) {
                    const dx = x - wx;
                    const e = packet(dx + H * 0.12, H * 0.84, H * 3.0) * ampScaleLife * shoreAtten(x);
                    const undul = Math.sin(dx * 0.070 - wavePhase * 10.2) * 0.16;
                    const yTop = w.oy + H * 0.26 - e * H * (0.72 + undul);
                    const yBot = w.oy + H * 0.39 + e * H * (0.14 - undul * 0.35);
                    pts.push({ x, yTop, yBot });
                  }

                  if (pts.length > 2) {
                    ctx.moveTo(pts[0].x, pts[0].yTop);
                    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].yTop);
                    for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].yBot);
                    ctx.closePath();

                    const fillGrad = ctx.createLinearGradient(gradLeft, w.oy, gradRight, w.oy);
                    fillGrad.addColorStop(0, 'rgba(5, 99, 187, 0)');
                    fillGrad.addColorStop(0.38, `rgba(5, 99, 187, ${(0.068 * life).toFixed(3)})`);
                    fillGrad.addColorStop(0.72, `rgba(42, 154, 232, ${(0.125 * life).toFixed(3)})`);
                    fillGrad.addColorStop(0.90, `rgba(140, 212, 252, ${(0.06 * life).toFixed(3)})`);
                    fillGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
                    ctx.fillStyle = fillGrad;
                    ctx.fill();
                  }
                  ctx.restore();

                  // Helper to stroke silky wave crest threads
                  const strokeWaveThread = (dxShift, leadScale, trailScale, baseOffset, ampScale, freq, phaseSpeed, phaseOffset, stops, lineW) => {
                    ctx.save();
                    ctx.beginPath();
                    let started = false;
                    for (let x = spanLeft; x <= spanRight; x += step) {
                      const dx = x - wx + dxShift;
                      const e = packet(dx, H * leadScale, H * trailScale) * ampScaleLife * shoreAtten(x);
                      const y = w.oy + H * baseOffset - e * H * (ampScale + 0.15 * Math.sin(dx * freq - wavePhase * phaseSpeed + phaseOffset));
                      if (!started) {
                        ctx.moveTo(x, y);
                        started = true;
                      } else {
                        ctx.lineTo(x, y);
                      }
                    }
                    const grad = ctx.createLinearGradient(gradLeft, w.oy, gradRight, w.oy);
                    stops.forEach(([pos, rgba]) => grad.addColorStop(pos, rgba));
                    ctx.strokeStyle = grad;
                    ctx.lineWidth = lineW;
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';
                    ctx.stroke();
                    ctx.restore();
                  };

                  // Layer B: Trailing deeper undertow wave thread
                  strokeWaveThread(
                    H * 0.65, 0.92, 3.5, 0.42, 0.34, 0.060, 8.6, 1.3,
                    [
                      [0, 'rgba(5, 99, 187, 0)'],
                      [0.42, `rgba(5, 99, 187, ${(0.22 * life).toFixed(3)})`],
                      [0.74, `rgba(24, 132, 214, ${(0.28 * life).toFixed(3)})`],
                      [1, 'rgba(24, 132, 214, 0)']
                    ],
                    1.2
                  );

                  // Layer C: Primary sculptural ocean-blue wave crest (forward-leaning swell)
                  strokeWaveThread(
                    H * 0.06, 0.76, 3.2, 0.28, 0.74, 0.070, 10.4, 0,
                    [
                      [0, 'rgba(5, 99, 187, 0)'],
                      [0.34, `rgba(5, 99, 187, ${(0.26 * life).toFixed(3)})`],
                      [0.74, `rgba(5, 99, 187, ${(0.64 * life).toFixed(3)})`],
                      [0.89, `rgba(56, 168, 238, ${(0.48 * life).toFixed(3)})`],
                      [1, 'rgba(130, 206, 250, 0)']
                    ],
                    2.0
                  );

                  // Layer D: Luminous sea-foam crest highlight riding the leading lip
                  strokeWaveThread(
                    -H * 0.14, 0.64, 2.45, 0.18, 0.64, 0.082, 11.6, 0.75,
                    [
                      [0, 'rgba(125, 204, 250, 0)'],
                      [0.52, `rgba(110, 198, 248, ${(0.34 * life).toFixed(3)})`],
                      [0.79, `rgba(255, 255, 255, ${(0.80 * life).toFixed(3)})`],
                      [0.92, `rgba(148, 218, 255, ${(0.38 * life).toFixed(3)})`],
                      [1, 'rgba(255, 255, 255, 0)']
                    ],
                    1.35
                  );
                }
              }

              // 3b. Liquid wave-ink glyph condensation: each active letter's real pixels flow directly out of the wave
              const N_STRIPS = 18;
              const offDpr = w.dpr;
              const offWpx = w.offCanvas.width;
              const offHpx = w.offCanvas.height;

              for (let i = 0; i < currentChars.length; i++) {
                const c = currentChars[i];
                if (c.isSpace) continue;
                const s = (elapsed - c.coalesceStartMs) / c.coalesceDurMs;
                if (s <= 0 || s >= 1) continue;

                const canvasHandoff = 1 - smoothstep(0.82, 1.0, s);
                if (canvasHandoff <= 0.005) continue;

                const charW = c.right - c.left;
                const padCrop = 2;
                const sxCss = c.slotX - padCrop;
                const swCss = charW + padCrop * 2;
                const sxPx = clamp(sxCss * offDpr, 0, offWpx - 1);
                const swPx = clamp(swCss * offDpr, 1, offWpx - sxPx);

                const topOff = c.inkTopOff;
                const spanOff = Math.max(2, c.inkBotOff - topOff);
                const stripH = spanOff / N_STRIPS;
                const charMidY = w.offOriginCanvasY + topOff + spanOff * 0.5;
                const charCanvasX = w.stageCanvasX + c.cx;
                const anchorX = w.stageCanvasX + c.left + charW * 0.55;
                const yTopWave = evalCrestY(charCanvasX);
                const yBotWave = evalUndertowY(charCanvasX);

                for (let j = 0; j < N_STRIPS; j++) {
                  const normY = (j + 0.5) / N_STRIPS;
                  const syCss = topOff + j * stripH;
                  const syPx = clamp(syCss * offDpr, 0, offHpx - 1);
                  const shPx = clamp((stripH + 0.45) * offDpr, 1, offHpx - syPx);

                  const stripS = clamp(s * 1.22 - normY * 0.11, 0, 1);
                  if (stripS <= 0.005) continue;

                  const e = 1 - Math.pow(1 - stripS, 2.55);
                  const yWaveHere = yTopWave * (1 - normY) + yBotWave * normY;
                  const yRest = w.offOriginCanvasY + syCss;

                  // Continuous liquid strips stream out horizontally from the wave's exact height and condense into crisp ink
                  const compY = 0.80 + 0.20 * e;
                  const yCompressed = charMidY + (yRest - charMidY) * compY;
                  const rawDy = clamp(yWaveHere - (yRest + stripH * 0.5), -H * 0.52, H * 0.52);
                  const dy = rawDy * (1 - e) * 0.72;
                  const dx = -H * 0.62 * (1 - e);
                  const stretchX = 1 + 1.28 * Math.pow(1 - e, 1.32);

                  const dstW = swCss * stretchX;
                  const dstX = anchorX - (charW * 0.55 + padCrop) * stretchX + dx;
                  const dstH = stripH * compY + 0.65;
                  const dstY = yCompressed + dy;

                  const inkAlpha = smoothstep(0.04, 0.58, stripS) * canvasHandoff;
                  if (inkAlpha > 0.01) {
                    ctx.globalAlpha = inkAlpha;
                    ctx.drawImage(w.offCanvas, sxPx, syPx, swPx, shPx, dstX, dstY, dstW, dstH);
                  }

                  const foamAlpha = Math.sin(stripS * Math.PI) * 0.54 * canvasHandoff;
                  if (foamAlpha > 0.01) {
                    ctx.globalAlpha = foamAlpha;
                    ctx.drawImage(w.offFoamCanvas, sxPx, syPx, swPx, shPx, dstX, dstY, dstW, dstH);
                  }
                }
              }
              ctx.globalAlpha = 1;
            } else if (!w.canvasCleared) {
              ctx.clearRect(0, 0, w.canvasW, w.canvasH);
              w.canvasCleared = true;
            }

            // 4. Seamless handoff to crisp DOM span; once the last character is written, gently begin shoreline dissolve
            const lingerSpan = Math.max(DWELL_MS, (w.phaseDuration - w.lastCharEnd) + DWELL_MS);
            for (let i = 0; i < currentChars.length; i++) {
              const c = currentChars[i];
              if (c.isSpace) continue;

              const s = clamp((elapsed - c.coalesceStartMs) / c.coalesceDurMs, 0, 1);
              if (s <= 0.82) {
                if (c.state.op !== 0) {
                  c.el.style.opacity = '0';
                  c.state = { tx: 0, scX: 1, scY: 1, op: 0, blur: 0 };
                }
              } else if (s < 1) {
                const handoffOp = smoothstep(0.82, 1.0, s);
                c.el.style.opacity = handoffOp.toFixed(3);
                c.el.style.transform = '';
                c.el.style.filter = '';
                c.state = { tx: 0, scX: 1, scY: 1, op: handoffOp, blur: 0 };
              } else if (now < w.lingerStartAt) {
                // Hold crisp while the wave finishes writing the remaining characters
                if (c.state.op !== 1 || c.state.tx !== 0 || c.state.blur !== 0) {
                  c.el.style.opacity = '1';
                  c.el.style.transform = '';
                  c.el.style.filter = '';
                  c.state = { tx: 0, scX: 1, scY: 1, op: 1, blur: 0 };
                }
              } else {
                // Immediately begin gentle continuous shoreline linger-dissolve once the last character is written
                const dt = Math.max(0, now - w.lingerStartAt);
                const lu = clamp(dt / lingerSpan, 0, 1);
                const l = Math.pow(lu, 1.35);
                const tx = H * 0.22 * l;
                const scX = 1 + 0.055 * l;
                const scY = 1 + 0.032 * l;
                const op = 1 - 0.24 * l;
                const blurPx = 0.78 * l;
                c.el.style.opacity = op.toFixed(3);
                c.el.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${scX.toFixed(3)}, ${scY.toFixed(3)})`;
                c.el.style.filter = blurPx > 0.06 ? `blur(${blurPx.toFixed(2)}px)` : '';
                c.state = { tx, scX, scY, op, blur: blurPx };
              }
            }

            // Retire outgoing title cleanly once the wave phase finishes
            if (elapsed >= w.phaseDuration) {
              if (outgoingTitleEl) {
                if (outgoingTitleEl.parentNode) outgoingTitleEl.remove();
                outgoingTitleEl = null;
                outgoingChars = [];
              }
              if (currentTitleEl && currentTitleEl.classList.contains('is-incoming')) {
                currentTitleEl.classList.remove('is-incoming');
                currentTitleEl.classList.add('is-current');
              }
            }

            // Launch next wave smoothly after 2-second living linger
            if (now >= nextWaveAt) {
              const nextIdx = (currentIndex + 1) % items.length;
              startWaveCycle(nextIdx, false, now);
            }
          }

          rafId = requestAnimationFrame(tick);
        };

        const ensureLoopRunning = () => {
          if (!rafId && isHeroVisible && isPageVisible) {
            rafId = requestAnimationFrame(tick);
          }
        };

        const pauseAndSettle = () => {
          clearTimeout(dwellTimer);
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
          activeWave = null;
          resetToCleanRest(currentIndex);
        };

        const resumeWaves = () => {
          if (!hasStarted || !isHeroVisible || !isPageVisible || rafId) return;
          clearTimeout(dwellTimer);
          if (currentTitleEl && currentTitleEl.style.opacity === '0') {
            dwellTimer = setTimeout(() => {
              startWaveCycle(0, true, performance.now());
              ensureLoopRunning();
            }, 380);
          } else {
            dwellTimer = setTimeout(() => {
              const nextIdx = (currentIndex + 1) % items.length;
              startWaveCycle(nextIdx, false, performance.now());
              ensureLoopRunning();
            }, 900);
          }
        };

        // Pause when hero scrolls out of viewport
        if ('IntersectionObserver' in window) {
          const heroEl = select('#hero');
          if (heroEl) {
            const observer = new IntersectionObserver((entries) => {
              const visible = entries[0] && entries[0].isIntersecting;
              if (visible === isHeroVisible) return;
              isHeroVisible = visible;
              if (!visible) {
                pauseAndSettle();
              } else {
                resumeWaves();
              }
            }, { threshold: 0.05 });
            observer.observe(heroEl);
          }
        }

        // Pause when browser tab is hidden
        document.addEventListener('visibilitychange', () => {
          isPageVisible = !document.hidden;
          if (!isPageVisible) {
            pauseAndSettle();
          } else {
            resumeWaves();
          }
        });

        // Hide initial title behind preloader so the opening wave washes it out smoothly on reveal
        if (currentTitleEl) {
          currentTitleEl.style.opacity = '0';
          currentTitleEl.setAttribute('aria-hidden', 'true');
        }

        const startHeroWave = () => {
          if (hasStarted) return;
          hasStarted = true;
          const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
          fontsReady.then(() => {
            dwellTimer = setTimeout(() => {
              if (!isHeroVisible || !isPageVisible) return;
              startWaveCycle(0, true, performance.now());
              ensureLoopRunning();
            }, 380);
          });
        };

        if (document.readyState === 'complete') {
          startHeroWave();
        } else {
          window.addEventListener('load', startHeroWave);
        }
      }
    }
  }

  /**
   * Initiate lightbox for Book gallery images
   */
  GLightbox({
    selector: '.portfolio-lightbox'
  });

  /**
   * Animation on scroll
   */
  window.addEventListener('load', () => {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });
  });

  /**
   * On-Demand Photography Gallery Modal
   */
  const photographyItems = [
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 1.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 2.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 3.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 4.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 5.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 6.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Acre 7.jpg', city: 'Acre', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Amsterdam 1.jpg', city: 'Amsterdam', country: 'The Netherlands' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Amsterdam 2.jpg', city: 'Amsterdam', country: 'The Netherlands' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Amsterdam 3.jpg', city: 'Amsterdam', country: 'The Netherlands' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Amsterdam 4.jpg', city: 'Amsterdam', country: 'The Netherlands' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Big Basin Redwoods State Park 2.jpg', city: 'Big Basin Redwoods State Park', country: 'CA, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Bruges 2.jpg', city: 'Bruges', country: 'Belgium' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Bruges 3.jpg', city: 'Bruges', country: 'Belgium' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Bruges 4.jpg', city: 'Bruges', country: 'Belgium' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Brussels 1.jpg', city: 'Brussels', country: 'Belgium' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Brussels 2.jpg', city: 'Brussels', country: 'Belgium' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Kfar Saba 1.jpg', city: 'Kfar Saba', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Kfar Saba 2.jpg', city: 'Kfar Saba', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Kfar Saba 3.jpg', city: 'Kfar Saba', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Kfar Saba 4.jpg', city: 'Kfar Saba', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Kfar Saba 5.jpg', city: 'Kfar Saba', country: 'Israel' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 1.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 2.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 3.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 4.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 5.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 6.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Manhattan 8.jpg', city: 'Manhattan', country: 'NYC, USA' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 1.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 2.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 3.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 4.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 5.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 6.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 7.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 8.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Prague 9.jpg', city: 'Prague', country: 'Czech Republic' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Rome 1.jpg', city: 'Rome', country: 'Italy' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Rome 2.jpg', city: 'Rome', country: 'Italy' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Rome 3.jpg', city: 'Rome', country: 'Italy' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Rome 4.jpg', city: 'Rome', country: 'Italy' },
    { category: 'cityscape', src: 'assets/img/photography/cityscape/Tel-Aviv 1.jpg', city: 'Tel-Aviv', country: 'Israel' },
    { category: 'street', src: 'assets/img/photography/street/001.jpg' },
    { category: 'street', src: 'assets/img/photography/street/002.jpg' },
    { category: 'street', src: 'assets/img/photography/street/003.jpg' },
    { category: 'street', src: 'assets/img/photography/street/004.jpg' },
    { category: 'street', src: 'assets/img/photography/street/005.jpg' },
    { category: 'street', src: 'assets/img/photography/street/006.jpg' },
    { category: 'street', src: 'assets/img/photography/street/007.jpg' },
    { category: 'street', src: 'assets/img/photography/street/009.jpg' },
    { category: 'street', src: 'assets/img/photography/street/010.jpg' },
    { category: 'street', src: 'assets/img/photography/street/011.jpg' },
    { category: 'street', src: 'assets/img/photography/street/012.jpg' },
    { category: 'street', src: 'assets/img/photography/street/013.jpg' },
    { category: 'street', src: 'assets/img/photography/street/014.jpg' },
    { category: 'street', src: 'assets/img/photography/street/015.jpg' },
    { category: 'street', src: 'assets/img/photography/street/016.jpg' },
    { category: 'street', src: 'assets/img/photography/street/017.jpg' },
    { category: 'street', src: 'assets/img/photography/street/018.jpg' },
    { category: 'street', src: 'assets/img/photography/street/019.jpg' },
    { category: 'street', src: 'assets/img/photography/street/020.jpg' },
    { category: 'street', src: 'assets/img/photography/street/021.jpg' },
    { category: 'street', src: 'assets/img/photography/street/022.jpg' },
    { category: 'street', src: 'assets/img/photography/street/023.jpg' }
  ];

  let photoModalLightbox = null;
  const photoModal = select('#photo-gallery-modal');
  const photoModalGrid = select('#photo-modal-grid');
  const photoModalScroll = select('#photo-modal-scroll');
  const photoModalCount = select('#photo-modal-count');
  const photoFilterBtns = select('.photo-filter-btn', true);

  const renderPhotoModalItems = (filter) => {
    if (!photoModalGrid) return;
    const filtered = filter === 'all'
      ? photographyItems
      : photographyItems.filter(item => item.category === filter);

    if (photoModalCount) {
      photoModalCount.textContent = filtered.length + ' Photos';
    }

    photoFilterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-gallery-filter') === filter);
    });

    photoModalGrid.innerHTML = filtered.map(item => {
      const label = item.city ? (item.city + ', ' + item.country) : 'Street Photography';
      const metaHtml = item.city
        ? '<div class="photo-item-caption"><h4>' + item.city + '</h4><p>' + item.country + '</p></div>'
        : '<div class="photo-item-caption"><h4>Street Photography</h4></div>';
      return (
        '<div class="photo-modal-item">' +
          '<a href="' + item.src + '" class="photo-modal-lightbox" data-gallery="modalPhotoGallery" title="' + (item.city ? label : '') + '">' +
            '<img src="' + item.src + '" alt="' + label + '" loading="lazy">' +
            '<div class="photo-modal-item-overlay">' +
              metaHtml +
              '<span class="photo-item-zoom"><i class="bi bi-arrows-angle-expand"></i></span>' +
            '</div>' +
          '</a>' +
        '</div>'
      );
    }).join('');

    if (photoModalScroll) {
      photoModalScroll.scrollTop = 0;
    }

    if (photoModalLightbox) {
      photoModalLightbox.destroy();
    }
    photoModalLightbox = GLightbox({
      selector: '.photo-modal-lightbox'
    });
  };

  const openPhotoModal = (filter = 'all') => {
    if (!photoModal) return;
    renderPhotoModalItems(filter);
    photoModal.classList.add('is-open');
    photoModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closePhotoModal = () => {
    if (!photoModal) return;
    photoModal.classList.remove('is-open');
    photoModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  on('click', '[data-open-gallery]', function(e) {
    e.preventDefault();
    const filter = this.getAttribute('data-open-gallery') || 'all';
    openPhotoModal(filter);
  }, true);

  on('keydown', '.photo-collection-card[data-open-gallery]', function(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const filter = this.getAttribute('data-open-gallery') || 'all';
      openPhotoModal(filter);
    }
  }, true);

  on('click', '.photo-filter-btn', function(e) {
    e.preventDefault();
    const filter = this.getAttribute('data-gallery-filter') || 'all';
    renderPhotoModalItems(filter);
  }, true);

  on('click', '[data-close-gallery]', function(e) {
    e.preventDefault();
    closePhotoModal();
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && photoModal && photoModal.classList.contains('is-open')) {
      if (!document.body.classList.contains('glightbox-open')) {
        closePhotoModal();
      }
    }
  });

})()