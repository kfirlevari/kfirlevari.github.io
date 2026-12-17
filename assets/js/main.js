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
      let outgoingTitleEl = null;
      let rafId = null;
      let dwellTimer = null;
      let isHeroVisible = true;
      let isPageVisible = !document.hidden;
      let isAnimating = false;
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

      const setMobileStageWidth = (targetEl) => {
        if (window.innerWidth <= 992 && targetEl) {
          stageEl.style.width = Math.ceil(targetEl.offsetWidth) + 'px';
        } else {
          stageEl.style.width = '';
        }
      };

      const settleTitleClean = (titleEl, index) => {
        if (outgoingTitleEl && outgoingTitleEl.parentNode) {
          outgoingTitleEl.remove();
        }
        outgoingTitleEl = null;

        // Replace with clean plain text node at rest for native kerning & crispness
        const cleanEl = document.createElement('span');
        cleanEl.className = 'wave-title is-current';
        cleanEl.setAttribute('aria-hidden', 'true');
        cleanEl.textContent = items[index];
        if (titleEl && titleEl.parentNode) {
          titleEl.replaceWith(cleanEl);
        } else {
          stageEl.insertBefore(cleanEl, srEl);
        }
        currentTitleEl = cleanEl;
        currentIndex = index;
        srEl.textContent = items[index];
        setMobileStageWidth(currentTitleEl);
        clearOriginStyle();
        clearCanvas();
        isAnimating = false;
      };

      const DWELL_MS = 4000;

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
              settleTitleClean(currentTitleEl, nextIdx);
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
          setMobileStageWidth(currentTitleEl);
          cycleReduced();
        });
      } else {
        const PULSE_DURATION = 800;
        const WAVE_DELAY = 210;
        const EMERGE_MS = 340;
        const WAVE_SETTLE_MS = 280;

        const scheduleNext = (delay = DWELL_MS) => {
          clearTimeout(dwellTimer);
          if (!isHeroVisible || !isPageVisible || isAnimating) return;
          dwellTimer = setTimeout(() => {
            const nextIdx = (currentIndex + 1) % items.length;
            runWaveTransition(nextIdx, false);
          }, delay);
        };

        const runWaveTransition = (nextIdx, isIntro) => {
          if (isAnimating || !isHeroVisible || !isPageVisible) return;
          isAnimating = true;
          clearTimeout(dwellTimer);

          // Split outgoing title into characters so each letter expands outward & blurs smoothly away like water onto a beach
          let prevChars = [];
          let prevWidth = 0;
          if (!isIntro && currentTitleEl) {
            const prevBuilt = buildTitleEl(items[currentIndex], true);
            prevBuilt.el.classList.add('is-outgoing');
            currentTitleEl.replaceWith(prevBuilt.el);
            outgoingTitleEl = prevBuilt.el;
            prevChars = measureChars(prevBuilt.chars);
            prevWidth = prevBuilt.el.offsetWidth;
          } else if (currentTitleEl) {
            currentTitleEl.remove();
            currentTitleEl = null;
          }

          // Prepare incoming title split into characters (initially hidden)
          const nextBuilt = buildTitleEl(items[nextIdx], true);
          nextBuilt.el.classList.add('is-incoming');
          nextBuilt.chars.forEach(ch => {
            ch.style.opacity = '0';
          });
          stageEl.insertBefore(nextBuilt.el, srEl);
          const nextChars = measureChars(nextBuilt.chars);
          const nextWidth = nextBuilt.el.offsetWidth;
          currentTitleEl = nextBuilt.el;

          setMobileStageWidth(nextBuilt.el);

          // Snapshot layout geometry once (offset* is immune to ancestor CSS transforms like AOS zoom-in)
          const computedFontSize = parseFloat(window.getComputedStyle(waveLine).fontSize) || 26;
          const H = computedFontSize;
          const PAD_L = Math.ceil(H * 1.9);
          const PAD_R = Math.ceil(H * 2.2);
          const PAD_Y = Math.ceil(H * 1.35);
          const originCenterX = originEl.offsetLeft + originEl.offsetWidth * 0.5;
          const originCenterY = originEl.offsetTop + originEl.offsetHeight * 0.5;
          const stageLeft = stageEl.offsetLeft;
          const targetW = Math.max(nextWidth, 60);

          const canvasW = Math.ceil(stageLeft + targetW + PAD_L + PAD_R);
          const canvasH = Math.ceil(waveLine.offsetHeight + PAD_Y * 2);
          const dpr = Math.min(window.devicePixelRatio || 1, 2);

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

          // Wave starts inside "I'm" and stops strictly at the last character of the new title
          const startX = originCenterX - stageLeft;
          const crestEndX = Math.max(targetW - H * 0.2, H * 2.2);
          const travelDist = crestEndX - startX;
          const crestDuration = clamp(620 + travelDist * 1.55, 780, 1420);

          // Precompute exact crest arrival time (ms) for each incoming character center cx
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

          nextChars.forEach(c => {
            c.arriveMs = findArrivalMs(c.cx);
          });

          const lastNextEnd = nextChars.length ? nextChars[nextChars.length - 1].arriveMs - 55 + EMERGE_MS : 0;
          const waveEndMs = WAVE_DELAY + crestDuration + WAVE_SETTLE_MS;
          const fadeOutMs = waveEndMs;
          const totalDuration = Math.max(PULSE_DURATION, waveEndMs, lastNextEnd) + 30;
          const shoreEdgeCanvasX = stageCanvasX + targetW + H * 0.25;

          const startTime = performance.now();

          const drawFrame = (now) => {
            const elapsed = now - startTime;

            // 1. Origin "I'm" pulse: center "I'm" stays completely still while a bigger "I'm" expands outward and fades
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

            // 2. Outgoing characters calmly expand outward & blur away like sea water spreading onto a beach (no dancing)
            if (outgoingTitleEl && prevChars.length > 0) {
              for (let i = 0; i < prevChars.length; i++) {
                const { el, cx } = prevChars[i];
                const ratio = prevWidth > 0 ? clamp(cx / prevWidth, 0, 1) : 0;
                const delayMs = ratio * 165;
                const charDur = Math.max(fadeOutMs - delayMs, 420);
                const cu = clamp((elapsed - delayMs) / charDur, 0, 1);
                if (cu <= 0) {
                  continue;
                } else if (cu >= 1) {
                  el.style.opacity = '0';
                  el.style.filter = '';
                } else {
                  const ce = 1 - Math.pow(1 - cu, 1.9);
                  const op = Math.pow(1 - cu, 1.8);
                  const driftX = H * 0.82 * ce;
                  const scX = 1 + 0.24 * ce;
                  const scY = 1 + 0.14 * ce;
                  const blurPx = Math.pow(cu, 0.85) * 6.5;
                  el.style.opacity = op.toFixed(3);
                  el.style.transform = `translate3d(${driftX.toFixed(2)}px, 0, 0) scale(${scX.toFixed(3)}, ${scY.toFixed(3)})`;
                  el.style.filter = blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : '';
                }
              }
            }

            // 3. Canvas incoming sea wave
            ctx.clearRect(0, 0, canvasW, canvasH);

            // 4. Travelling sea wave stopping & flattening cleanly right at the new title's last character
            const u = clamp((elapsed - WAVE_DELAY) / crestDuration, 0, 1);
            const settleU = clamp((elapsed - (WAVE_DELAY + crestDuration)) / WAVE_SETTLE_MS, 0, 1);
            const waveX = startX + travelDist * easeWave(u);
            const wx = stageCanvasX + waveX;

            if (elapsed >= WAVE_DELAY && settleU < 1) {
              const fadeIn = smoothstep(0, 0.12, u);
              const fadeOut = 1 - smoothstep(0.0, 1.0, settleU);
              const life = fadeIn * fadeOut;
              const ampScaleLife = Math.pow(fadeOut, 0.55);
              const wavePhase = u + settleU * 0.18;

              if (life > 0.004) {
                const gradLeft = wx - H * 4.6;
                const gradRight = Math.min(shoreEdgeCanvasX, wx + H * 1.65);
                const spanLeft = Math.max(ox - 10, gradLeft);
                const spanRight = Math.min(shoreEdgeCanvasX, wx + H * 1.65);
                const step = 3;

                if (spanRight > spanLeft + 6 && gradRight > gradLeft + 6) {
                  // Smooth shoreline taper so nothing extends past the new title's final character
                  const shoreAtten = (x) => 1 - smoothstep(shoreEdgeCanvasX - H * 1.05, shoreEdgeCanvasX, x);

                  // Layer A: Soft translucent sea-swell ribbon fill
                  ctx.save();
                  ctx.beginPath();
                  const pts = [];
                  for (let x = spanLeft; x <= spanRight; x += step) {
                    const dx = x - wx;
                    const e = packet(dx + H * 0.12, H * 0.84, H * 3.0) * ampScaleLife * shoreAtten(x);
                    const undul = Math.sin(dx * 0.070 - wavePhase * 10.2) * 0.16;
                    const yTop = oy + H * 0.26 - e * H * (0.72 + undul);
                    const yBot = oy + H * 0.39 + e * H * (0.14 - undul * 0.35);
                    pts.push({ x, yTop, yBot });
                  }

                  if (pts.length > 2) {
                    ctx.moveTo(pts[0].x, pts[0].yTop);
                    for (let i = 1; i < pts.length; i++) {
                      ctx.lineTo(pts[i].x, pts[i].yTop);
                    }
                    for (let i = pts.length - 1; i >= 0; i--) {
                      ctx.lineTo(pts[i].x, pts[i].yBot);
                    }
                    ctx.closePath();

                    const fillGrad = ctx.createLinearGradient(gradLeft, oy, gradRight, oy);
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
                      const y = oy + H * baseOffset - e * H * (ampScale + 0.15 * Math.sin(dx * freq - wavePhase * phaseSpeed + phaseOffset));
                      if (!started) {
                        ctx.moveTo(x, y);
                        started = true;
                      } else {
                        ctx.lineTo(x, y);
                      }
                    }
                    const grad = ctx.createLinearGradient(gradLeft, oy, gradRight, oy);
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
            }

            // 5. Incoming characters gliding smoothly out from "I'm" inside the wave (poised, calm settle)
            for (let i = 0; i < nextChars.length; i++) {
              const { el, arriveMs } = nextChars[i];
              const s = clamp((elapsed - (arriveMs - 55)) / EMERGE_MS, 0, 1);
              if (s <= 0) {
                el.style.opacity = '0';
              } else if (s >= 1) {
                el.style.opacity = '1';
                el.style.transform = '';
                el.style.filter = '';
              } else {
                const e = 1 - Math.pow(1 - s, 2.35);
                const tx = -H * 0.58 * (1 - e);
                const ty = -H * 0.18 * Math.sin(s * Math.PI) * Math.pow(1 - s, 1.3);
                const sc = 0.96 + 0.04 * e;
                const op = Math.min(1, Math.pow(s, 0.95) * 1.08);
                el.style.opacity = op.toFixed(3);
                el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(3)})`;
                const blurPx = (1 - e) * 2.6;
                el.style.filter = blurPx > 0.12 ? `blur(${blurPx.toFixed(2)}px)` : '';
              }
            }

            if (elapsed < totalDuration) {
              rafId = requestAnimationFrame(drawFrame);
            } else {
              rafId = null;
              settleTitleClean(nextBuilt.el, nextIdx);
              scheduleNext(DWELL_MS);
            }
          };

          rafId = requestAnimationFrame(drawFrame);
        };

        const pauseAndSettle = () => {
          clearTimeout(dwellTimer);
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
            // Cleanly settle onto whichever title was incoming
            const targetIdx = outgoingTitleEl ? (currentIndex + 1) % items.length : currentIndex;
            settleTitleClean(currentTitleEl, targetIdx);
          }
        };

        const resumeWaves = () => {
          if (!hasStarted || !isHeroVisible || !isPageVisible || isAnimating) return;
          if (currentTitleEl && currentTitleEl.style.opacity === '0') {
            dwellTimer = setTimeout(() => runWaveTransition(0, true), 380);
          } else {
            scheduleNext(1400);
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

        // Keep mobile stage width accurate on resize
        let resizeTimer = null;
        window.addEventListener('resize', () => {
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(() => {
            if (!isAnimating && currentTitleEl) {
              setMobileStageWidth(currentTitleEl);
            }
          }, 150);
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
              runWaveTransition(0, true);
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