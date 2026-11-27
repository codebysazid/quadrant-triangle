(() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const QUARTER_NORM = Math.PI / 4;
  const GOLDEN_MAX_PHI = (Math.acos((Math.sqrt(5) - 1) / 2) * 180) / Math.PI;
  const DEFAULT_INSPECT_NOTE = 'Hover or tap a row to highlight';

  function normalizedDoubleArea(phiDeg) {
    const phi = (phiDeg * Math.PI) / 180;
    const b = 2 * Math.sin(phi / 2);
    const a = Math.cos(phi) / Math.cos(phi / 2);
    return a * b;
  }

  // Exact IEEE-754 float64 crossover angles where 1.5 * ab = (π / 4) * r²
  function solveOverflowPhi(lo, hi, increasing) {
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) * 0.5;
      const diff = 1.5 * normalizedDoubleArea(mid) - QUARTER_NORM;
      if ((diff < 0) === increasing) lo = mid;
      else hi = mid;
    }
    return (lo + hi) * 0.5;
  }

  const OVERFLOW_LOW_PHI = solveOverflowPhi(0, GOLDEN_MAX_PHI, true);
  const OVERFLOW_HIGH_PHI = solveOverflowPhi(GOLDEN_MAX_PHI, 90, false);

  // Stage & layers
  const stageEl = document.getElementById('stage');
  const gridTransformEl = document.getElementById('grid-transform');
  const gridLayerEl = document.getElementById('grid-layer');
  const ticksLayerEl = document.getElementById('ticks-layer');
  const fillsLayerEl = document.getElementById('fills-layer');

  // Axes & circle
  const axisXEl = document.getElementById('axis-x');
  const axisYEl = document.getElementById('axis-y');
  const parallelYEl = document.getElementById('parallel-y');
  const parallelYPrimeEl = document.getElementById('parallel-y-prime');
  const mainCircleEl = document.getElementById('main-circle');
  const quarterArcEl = document.getElementById('quarter-arc');
  const quarterArcHitEl = document.getElementById('quarter-arc-hit');
  const sectorYoxFillEl = document.getElementById('sector-yox-fill');
  const triangleYpqFillEl = document.getElementById('triangle-ypq-fill');

  // Water fills
  const clipXPrimeOyPathEl = document.getElementById('clip-x-prime-oy-path');
  const clipXPrimeOyPrimePathEl = document.getElementById('clip-x-prime-oy-prime-path');
  const clipYPrimeOxPathEl = document.getElementById('clip-y-prime-ox-path');
  const waterQ2BodyEl = document.getElementById('water-q2-body');
  const waterQ2SurfaceEl = document.getElementById('water-q2-surface');
  const waterQ3BodyEl = document.getElementById('water-q3-body');
  const waterQ3SurfaceEl = document.getElementById('water-q3-surface');
  const waterQ4BodyEl = document.getElementById('water-q4-body');
  const waterQ4SurfaceEl = document.getElementById('water-q4-surface');
  const leakBridgeEl = document.getElementById('leak-bridge');

  // Segments & angle arcs
  const lineYoEl = document.getElementById('line-yo');
  const lineOqEl = document.getElementById('line-oq');
  const lineYPrimeQEl = document.getElementById('line-y-prime-q');
  const linePqEl = document.getElementById('line-pq');
  const lineYpEl = document.getElementById('line-yp');
  const lineYqEl = document.getElementById('line-yq');
  const wedgeX1ypEl = document.getElementById('wedge-x1yp');
  const arcX1ypEl = document.getElementById('arc-x1yp');
  const wedgeOyqEl = document.getElementById('wedge-oyq');
  const arcOyqEl = document.getElementById('arc-oyq');

  // Points
  const dotOEl = document.getElementById('dot-o');
  const dotYEl = document.getElementById('dot-y');
  const dotYPrimeEl = document.getElementById('dot-y-prime');
  const dotXEl = document.getElementById('dot-x');
  const dotXPrimeEl = document.getElementById('dot-x-prime');
  const dotQEl = document.getElementById('dot-q');
  const dotPEl = document.getElementById('dot-p');
  const dotPRingEl = document.getElementById('dot-p-ring');
  const dotPHitEl = document.getElementById('dot-p-hit');

  // Labels & water tags
  const lblOEl = document.getElementById('lbl-o');
  const lblYEl = document.getElementById('lbl-y');
  const lblYPrimeEl = document.getElementById('lbl-y-prime');
  const lblXEl = document.getElementById('lbl-x');
  const lblXPrimeEl = document.getElementById('lbl-x-prime');
  const lblX1PrimeEl = document.getElementById('lbl-x1-prime');
  const lblX1El = document.getElementById('lbl-x1');
  const lblX2PrimeEl = document.getElementById('lbl-x2-prime');
  const lblX2El = document.getElementById('lbl-x2');
  const lblPEl = document.getElementById('lbl-p');
  const lblQEl = document.getElementById('lbl-q');
  const lblCEl = document.getElementById('lbl-c');
  const lblREl = document.getElementById('lbl-r');
  const tagWaterQ2El = document.getElementById('tag-water-q2');
  const tagWaterQ3El = document.getElementById('tag-water-q3');
  const tagWaterQ4El = document.getElementById('tag-water-q4');

  // Data readouts
  const modeUnitEl = document.getElementById('mode-unit');
  const precBtnEl = document.getElementById('prec-btn');
  const radiusValueEl = document.getElementById('radius-value');
  const rPrimeValueEl = document.getElementById('r-prime-value');
  const lenPqValueEl = document.getElementById('len-pq-value');
  const lenYpValueEl = document.getElementById('len-yp-value');
  const lenYqValueEl = document.getElementById('len-yq-value');
  const quarterCircleAreaValueEl = document.getElementById('quarter-circle-area-value');
  const triangleAreaDoubleValueEl = document.getElementById('triangle-area-double-value');
  const triangleAreaTripleValueEl = document.getElementById('triangle-area-triple-value');
  const area2PctValueEl = document.getElementById('area2-pct-value');
  const area2BarFillEl = document.getElementById('area2-bar-fill');
  const area3PctValueEl = document.getElementById('area3-pct-value');
  const area3LeakRowEl = document.getElementById('area3-leak-row');
  const area3LeakNoteEl = document.getElementById('area3-leak-note');
  const area3BarFillEl = document.getElementById('area3-bar-fill');

  const angleX1ypValueEl = document.getElementById('angle-x1yp-value');
  const angleOyqValueEl = document.getElementById('angle-oyq-value');
  const ratioAbValueEl = document.getElementById('ratio-ab-value');
  const ratioBaValueEl = document.getElementById('ratio-ba-value');
  const anglesInspectNoteEl = document.getElementById('angles-inspect-note');
  const dataInspectNoteEl = document.getElementById('data-inspect-note');

  // Mode, guide & input controls
  const modeControlEl = document.getElementById('mode-control');
  const controlDockEl = document.getElementById('control-dock');
  const dataPanelEl = document.getElementById('data-panel');
  const anglesPanelEl = document.getElementById('angles-panel');
  const sliderModeBtnEl = document.getElementById('slider-mode-btn');
  const inputModeBtnEl = document.getElementById('input-mode-btn');
  const inputPanelEl = document.getElementById('input-panel');
  const inputAEl = document.getElementById('input-a');
  const inputBEl = document.getElementById('input-b');
  const helpBtnEl = document.getElementById('help-btn');
  const guideOverlayEl = document.getElementById('guide-overlay');
  const guideCloseBtnEl = document.getElementById('guide-close-btn');

  // Bottom dock controls
  const sliderOverflowBandEl = document.getElementById('slider-overflow-band');
  const tickOverflowLowEl = document.getElementById('tick-overflow-low');
  const tickMaxAreaEl = document.getElementById('tick-max-area');
  const tickOverflowHighEl = document.getElementById('tick-overflow-high');
  const angleSliderEl = document.getElementById('angle-slider');
  const phiReadoutEl = document.getElementById('phi-readout');
  const playBtnEl = document.getElementById('play-btn');
  const playIconEl = document.getElementById('play-icon');
  const pauseIconEl = document.getElementById('pause-icon');
  const overflowBtnEl = document.getElementById('overflow-btn');
  const maxAreaBtnEl = document.getElementById('max-area-btn');
  const toggleFillEl = document.getElementById('toggle-fill');
  const zenBtnEl = document.getElementById('zen-btn');
  const zenExitBtnEl = document.getElementById('zen-exit-btn');
  const resetBtnEl = document.getElementById('reset-btn');

  // State
  let inputMode = false;
  let currentPhiDeg = 45;
  let lastValidInputR = null;
  let exactInputA = null;
  let exactInputB = null;

  const PRECISION_MODES = [2, 4, 5, 6];
  let precisionIdx = 2; // default 5 decimal places
  let decimals = PRECISION_MODES[precisionIdx];

  let isPlaying = false;
  let animDir = 1;
  let lastAnimTime = 0;
  let isDraggingP = false;
  let showFill = true;
  let mobileTab = 'none'; // Default mobile view opens directly on unobstructed Canvas
  let pinnedInspectKey = null;
  let pinnedInspectDesc = '';

  // Smooth rendering & tweening state
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let renderRafId = 0;
  let phiTween = null;
  let viewTween = null;
  let currentView = null;
  let targetView = null;
  let gridBuiltKey = '';
  let gridBuiltState = null;

  function isMobileLayout() {
    return window.innerWidth <= 860;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function measureTargetView() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w / 2;
    const isZen = document.body.classList.contains('zen-mode');

    if (isZen) {
      const r = Math.max(72, Math.min(w - 72, h - 72) * 0.38);
      return { w, h, cx, cy: h / 2, r };
    }

    if (isMobileLayout()) {
      const dockRect = controlDockEl.getBoundingClientRect();
      if (dockRect.height > 0) {
        document.documentElement.style.setProperty('--mob-dock-h', `${Math.ceil(dockRect.height)}px`);
      }

      const topRect = modeControlEl.getBoundingClientRect();
      const topLimit = (topRect.bottom || 58) + 8;

      let activeSheet = null;
      if (mobileTab === 'data') activeSheet = dataPanelEl;
      else if (mobileTab === 'angles') activeSheet = anglesPanelEl;

      let bottomLimit = dockRect.top > 0 ? dockRect.top - 10 : h - 134;
      if (activeSheet) {
        const sheetHeight = activeSheet.offsetHeight;
        if (sheetHeight > 0) {
          const sheetTop = (dockRect.top > 0 ? dockRect.top : h - 134) - 8 - sheetHeight;
          bottomLimit = Math.min(bottomLimit, sheetTop - 8);
        }
      }

      const availH = Math.max(128, bottomLimit - topLimit);
      const cy = topLimit + availH / 2;
      const r = Math.max(54, Math.min((availH - 52) / 2, (w - 80) / 2));
      return { w, h, cx, cy, r };
    }

    const cy = h / 2;
    const maxVerticalR = (h - 208) / 2;
    const maxHorizontalR = w > 1120 ? w / 2 - 332 : w / 2 - 284;
    const r = Math.max(88, Math.min(Math.min(w, h) * 0.305, maxVerticalR, maxHorizontalR));
    return { w, h, cx, cy, r };
  }

  function refreshLayout(animate = false) {
    const next = measureTargetView();
    targetView = next;

    if (!currentView || !animate || prefersReducedMotion.matches) {
      viewTween = null;
      currentView = { ...next };
      scheduleRender();
      return;
    }

    const changed =
      Math.abs(currentView.cx - next.cx) > 0.5 ||
      Math.abs(currentView.cy - next.cy) > 0.5 ||
      Math.abs(currentView.r - next.r) > 0.5;

    if (!changed) {
      currentView = { ...next };
      scheduleRender();
      return;
    }

    viewTween = {
      from: { ...currentView },
      to: { ...next },
      start: performance.now(),
      duration: 230,
    };
    scheduleRender();
  }

  function applyMobileTab(tab, animate = true) {
    mobileTab = tab;
    document.body.dataset.mobTab = tab;
    document.querySelectorAll('.mobile-tab').forEach((btn) => {
      const active = btn.dataset.mobTab === tab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    refreshLayout(animate);
  }

  // Position static calibration markers on slider rail
  sliderOverflowBandEl.style.left = `${(OVERFLOW_LOW_PHI / 90) * 100}%`;
  sliderOverflowBandEl.style.width = `${((OVERFLOW_HIGH_PHI - OVERFLOW_LOW_PHI) / 90) * 100}%`;
  tickOverflowLowEl.style.left = `${(OVERFLOW_LOW_PHI / 90) * 100}%`;
  tickMaxAreaEl.style.left = `${(GOLDEN_MAX_PHI / 90) * 100}%`;
  tickOverflowHighEl.style.left = `${(OVERFLOW_HIGH_PHI / 90) * 100}%`;

  function formatNum(value) {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function setPos(el, x, y, visible = true) {
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.opacity = visible ? '1' : '0';
  }

  function setLine(el, x1, y1, x2, y2) {
    el.setAttribute('x1', x1);
    el.setAttribute('y1', y1);
    el.setAttribute('x2', x2);
    el.setAttribute('y2', y2);
  }

  function setCirclePos(el, cx, cy) {
    el.setAttribute('cx', cx);
    el.setAttribute('cy', cy);
  }

  function buildGraphGrid(w, h, cx, cy, r) {
    const key = `${w}|${h}|${Math.round(cx)}|${Math.round(cy)}|${Math.round(r)}`;
    if (key === gridBuiltKey) {
      gridTransformEl.removeAttribute('transform');
      return;
    }
    gridBuiltKey = key;
    gridBuiltState = { w, h, cx, cy, r };
    gridTransformEl.removeAttribute('transform');

    const gridFrag = document.createDocumentFragment();
    const step = r / 4;
    const cols = Math.ceil(Math.max(cx, w - cx) / step) + 2;
    const rows = Math.ceil(Math.max(cy, h - cy) / step) + 2;

    for (let i = -cols; i <= cols; i++) {
      if (i === 0) continue;
      const x = cx + i * step;
      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', x);
      line.setAttribute('y1', 0);
      line.setAttribute('x2', x);
      line.setAttribute('y2', h);
      line.setAttribute('class', i % 4 === 0 ? 'grid-line-major' : 'grid-line-minor');
      gridFrag.appendChild(line);
    }

    for (let j = -rows; j <= rows; j++) {
      if (j === 0) continue;
      const y = cy + j * step;
      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', 0);
      line.setAttribute('y1', y);
      line.setAttribute('x2', w);
      line.setAttribute('y2', y);
      line.setAttribute('class', j % 4 === 0 ? 'grid-line-major' : 'grid-line-minor');
      gridFrag.appendChild(line);
    }
    gridLayerEl.replaceChildren(gridFrag);
  }

  function renderAxisTicks(cx, cy, r) {
    const step = r / 4;
    const tickFrag = document.createDocumentFragment();
    for (const k of [-3, -2, -1, 1, 2, 3]) {
      const len = k % 2 === 0 ? 4 : 2.5;
      const tx = document.createElementNS(SVG_NS, 'line');
      tx.setAttribute('x1', cx + k * step);
      tx.setAttribute('y1', cy - len);
      tx.setAttribute('x2', cx + k * step);
      tx.setAttribute('y2', cy + len);
      tx.setAttribute('class', 'axis-tick');
      tickFrag.appendChild(tx);

      const ty = document.createElementNS(SVG_NS, 'line');
      ty.setAttribute('x1', cx - len);
      ty.setAttribute('y1', cy + k * step);
      ty.setAttribute('x2', cx + len);
      ty.setAttribute('y2', cy + k * step);
      ty.setAttribute('class', 'axis-tick');
      tickFrag.appendChild(ty);
    }
    ticksLayerEl.replaceChildren(tickFrag);
  }

  function buildAnglePaths(vx, vy, ax1, ay1, ax2, ay2, radius) {
    const a1 = Math.atan2(ay1 - vy, ax1 - vx);
    const a2 = Math.atan2(ay2 - vy, ax2 - vx);
    let diff = a2 - a1;
    while (diff <= -Math.PI) diff += 2 * Math.PI;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    if (Math.abs(diff) < 0.025) return { wedge: '', arc: '' };

    const sx = vx + Math.cos(a1) * radius;
    const sy = vy + Math.sin(a1) * radius;
    const ex = vx + Math.cos(a1 + diff) * radius;
    const ey = vy + Math.sin(a1 + diff) * radius;
    const sweep = diff >= 0 ? 1 : 0;

    return {
      wedge: `M ${vx} ${vy} L ${sx} ${sy} A ${radius} ${radius} 0 0 ${sweep} ${ex} ${ey} Z`,
      arc: `M ${sx} ${sy} A ${radius} ${radius} 0 0 ${sweep} ${ex} ${ey}`,
    };
  }

  function solveQuarterCircleWaterHeight(targetAreaRatio) {
    if (targetAreaRatio <= 0) return 0;
    if (targetAreaRatio >= QUARTER_NORM) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) * 0.5;
      const area = 0.5 * (mid * Math.sqrt(1 - mid * mid) + Math.asin(mid));
      if (area < targetAreaRatio) lo = mid;
      else hi = mid;
    }
    return (lo + hi) * 0.5;
  }

  const TRI_ICON_SVG =
    '<svg class="water-tag-tri" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><polygon points="7,2 12.6,12 1.4,12"/></svg>';

  function setWaterBadge(el, mult, subtext, compact) {
    el.classList.toggle('compact', compact);
    el.innerHTML =
      `<span class="water-tag-title">${TRI_ICON_SVG}<span><span class="water-tag-mul">×</span> ${mult}</span></span>` +
      `<span class="water-tag-pct">${subtext}</span>`;
  }

  function renderUpperDoubleWater(cx, cy, r, areaNorm) {
    const h = solveQuarterCircleWaterHeight(areaNorm) * r;
    if (h < 0.5 || r <= 0) {
      waterQ2BodyEl.setAttribute('d', '');
      waterQ2SurfaceEl.setAttribute('opacity', '0');
      setPos(tagWaterQ2El, cx, cy, false);
      return;
    }

    const waterY = cy - h;
    const surfaceWidth = Math.sqrt(Math.max(0, r * r - h * h));
    waterQ2BodyEl.setAttribute('d', `M ${cx - r} ${waterY} H ${cx} V ${cy} H ${cx - r} Z`);
    setLine(waterQ2SurfaceEl, cx - surfaceWidth, waterY, cx, waterY);
    waterQ2SurfaceEl.setAttribute('opacity', '1');

    const pct = (areaNorm / QUARTER_NORM) * 100;
    const tagVisible = showFill && h >= 30 && r >= 110;
    const isCompact = h < 56 || r < 160;
    const labelY = cy - Math.min(h * 0.46, r * 0.36);
    const dy2 = cy - labelY;
    const chord2 = Math.sqrt(Math.max(0, r * r - dy2 * dy2));
    setWaterBadge(tagWaterQ2El, 2, `${pct.toFixed(decimals)}%`, isCompact);
    setPos(tagWaterQ2El, cx - chord2 * 0.48, labelY, tagVisible);
  }

  function renderLowerTripleWater(cx, cy, r, qx, totalAreaNorm) {
    if (totalAreaNorm <= 1e-9 || r <= 0) {
      waterQ3BodyEl.setAttribute('d', '');
      waterQ3SurfaceEl.setAttribute('opacity', '0');
      waterQ4BodyEl.setAttribute('d', '');
      waterQ4SurfaceEl.setAttribute('opacity', '0');
      leakBridgeEl.setAttribute('opacity', '0');
      setPos(tagWaterQ3El, cx, cy, false);
      setPos(tagWaterQ4El, cx, cy, false);
      return;
    }

    const q3Norm = Math.min(totalAreaNorm, QUARTER_NORM);
    const depth3 = solveQuarterCircleWaterHeight(q3Norm) * r;
    if (depth3 < 0.5) {
      waterQ3BodyEl.setAttribute('d', '');
      waterQ3SurfaceEl.setAttribute('opacity', '0');
      setPos(tagWaterQ3El, cx, cy, false);
    } else {
      const bottom3Y = cy + depth3;
      waterQ3BodyEl.setAttribute('d', `M ${cx - r} ${cy} H ${cx} V ${bottom3Y} H ${cx - r} Z`);
      if (depth3 < r - 0.5) {
        const w3 = Math.sqrt(Math.max(0, r * r - depth3 * depth3));
        setLine(waterQ3SurfaceEl, cx - w3, bottom3Y, cx, bottom3Y);
        waterQ3SurfaceEl.setAttribute('opacity', '1');
      } else {
        waterQ3SurfaceEl.setAttribute('opacity', '0');
      }

      const q3Pct = (q3Norm / QUARTER_NORM) * 100;
      const tag3Visible = showFill && depth3 >= 30 && r >= 110;
      const isCompact3 = depth3 < 56 || r < 160;
      const sub3 = totalAreaNorm >= QUARTER_NORM - 1e-11 ? 'FULL' : `${q3Pct.toFixed(decimals)}%`;
      const label3Y = cy + Math.min(depth3 * 0.43, r * 0.36);
      const dy3 = label3Y - cy;
      const chord3 = Math.sqrt(Math.max(0, r * r - dy3 * dy3));
      setWaterBadge(tagWaterQ3El, 3, sub3, isCompact3);
      setPos(tagWaterQ3El, cx - chord3 * 0.48, label3Y, tag3Visible);
    }

    const leakNorm = totalAreaNorm - QUARTER_NORM > 1e-11 ? totalAreaNorm - QUARTER_NORM : 0;
    if (leakNorm <= 0) {
      waterQ4BodyEl.setAttribute('d', '');
      waterQ4SurfaceEl.setAttribute('opacity', '0');
      leakBridgeEl.setAttribute('opacity', '0');
      setPos(tagWaterQ4El, cx, cy, false);
      return;
    }

    const emptyNorm = Math.max(0, QUARTER_NORM - leakNorm);
    const emptyDepth = solveQuarterCircleWaterHeight(emptyNorm) * r;
    const waterQ4Y = cy + emptyDepth;
    const height4 = cy + r - waterQ4Y;
    if (height4 < 0.5) {
      waterQ4BodyEl.setAttribute('d', '');
      waterQ4SurfaceEl.setAttribute('opacity', '0');
      leakBridgeEl.setAttribute('opacity', '0');
      setPos(tagWaterQ4El, cx, cy, false);
    } else {
      waterQ4BodyEl.setAttribute('d', `M ${cx} ${waterQ4Y} H ${cx + r} V ${cy + r} H ${cx} Z`);
      if (emptyDepth > 0.5) {
        const w4 = Math.sqrt(Math.max(0, r * r - emptyDepth * emptyDepth));
        setLine(waterQ4SurfaceEl, cx, waterQ4Y, cx + w4, waterQ4Y);
        waterQ4SurfaceEl.setAttribute('opacity', '1');
      } else {
        waterQ4SurfaceEl.setAttribute('opacity', '0');
      }

      setLine(leakBridgeEl, cx, waterQ4Y, cx, cy + r);
      leakBridgeEl.setAttribute('opacity', '0.78');

      const leakPct = (leakNorm / QUARTER_NORM) * 100;
      const label4Y = Math.min(cy + r - 14, waterQ4Y + Math.max(16, height4 * 0.36));
      const dy4 = label4Y - cy;
      const chord4 = Math.sqrt(Math.max(0, r * r - dy4 * dy4));
      const dashXAtY = qx * ((cy + r - label4Y) / r);
      const openLeft = Math.max(8, dashXAtY);
      const openSpan = chord4 - openLeft;
      const q4Dec = openSpan < 96 ? Math.min(decimals, 2) : decimals;
      const tag4Visible = showFill && height4 >= 24 && openSpan >= 48 && r >= 110;
      tagWaterQ4El.classList.add('compact', 'water-tag-q4');
      tagWaterQ4El.innerHTML = `<span class="water-tag-q4-val">+${leakPct.toFixed(q4Dec)}%</span>`;
      setPos(tagWaterQ4El, cx + openLeft + openSpan * 0.48, label4Y, tag4Visible);
    }
  }

  function updateSliderVisual(phiDeg) {
    const pct = (phiDeg / 90) * 100;
    angleSliderEl.style.background = `linear-gradient(90deg, var(--cerulean) ${pct}%, #26262c ${pct}%)`;
    phiReadoutEl.textContent = `${phiDeg.toFixed(decimals)}°`;
    maxAreaBtnEl.classList.toggle('active-green', Math.abs(phiDeg - GOLDEN_MAX_PHI) < 0.15);
    overflowBtnEl.classList.toggle(
      'active-verdigris',
      Math.abs(phiDeg - OVERFLOW_LOW_PHI) < 0.15 || Math.abs(phiDeg - OVERFLOW_HIGH_PHI) < 0.15
    );
  }

  function renderGeometry(phiDeg, view, isTweeningView) {
    const { w, h, cx, cy, r } = view;

    if (!gridBuiltState || (!isTweeningView && (w !== gridBuiltState.w || h !== gridBuiltState.h || Math.round(r) !== Math.round(gridBuiltState.r) || Math.round(cx) !== Math.round(gridBuiltState.cx) || Math.round(cy) !== Math.round(gridBuiltState.cy)))) {
      buildGraphGrid(w, h, cx, cy, r);
    } else if (isTweeningView && gridBuiltState) {
      // Smooth GPU-like SVG transform of the grid during view transitions to prevent DOM thrashing
      const scale = r / gridBuiltState.r;
      const tx = cx - gridBuiltState.cx * scale;
      const ty = cy - gridBuiltState.cy * scale;
      gridTransformEl.setAttribute('transform', `translate(${tx} ${ty}) scale(${scale})`);
    }

    renderAxisTicks(cx, cy, r);

    setLine(axisXEl, 0, cy, w, cy);
    setLine(axisYEl, cx, 0, cx, h);
    setLine(parallelYEl, 0, cy - r, w, cy - r);
    setLine(parallelYPrimeEl, 0, cy + r, w, cy + r);

    mainCircleEl.setAttribute('cx', cx);
    mainCircleEl.setAttribute('cy', cy);
    mainCircleEl.setAttribute('r', r);
    const q1ArcD = `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
    quarterArcEl.setAttribute('d', q1ArcD);
    quarterArcHitEl.setAttribute('d', q1ArcD);
    sectorYoxFillEl.setAttribute('d', `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z`);
    clipXPrimeOyPathEl.setAttribute('d', `M ${cx} ${cy} L ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx} ${cy - r} Z`);
    clipXPrimeOyPrimePathEl.setAttribute('d', `M ${cx} ${cy} L ${cx} ${cy + r} A ${r} ${r} 0 0 1 ${cx - r} ${cy} Z`);
    clipYPrimeOxPathEl.setAttribute('d', `M ${cx} ${cy} L ${cx + r} ${cy} A ${r} ${r} 0 0 1 ${cx} ${cy + r} Z`);

    const yx = cx;
    const yy = cy - r;
    const ypx = cx;
    const ypy = cy + r;
    const xx = cx + r;
    const xy = cy;
    const xpx = cx - r;
    const xpy = cy;

    const deg = 90 - phiDeg;
    const rad = (deg * Math.PI) / 180;
    const dx = Math.cos(rad) * r;
    const dy = -Math.sin(rad) * r;
    const px = cx + dx;
    const py = cy + dy;

    const qx = dx / (1 + Math.sin(rad));
    const qScreenX = cx + qx;
    const qScreenY = cy;

    triangleYpqFillEl.setAttribute('points', `${yx},${yy} ${px},${py} ${qScreenX},${qScreenY}`);

    setLine(lineYoEl, cx, cy, yx, yy);
    setLine(lineOqEl, cx, cy, qScreenX, qScreenY);
    setLine(lineYPrimeQEl, ypx, ypy, qScreenX, qScreenY);
    setLine(linePqEl, qScreenX, qScreenY, px, py);
    setLine(lineYpEl, yx, yy, px, py);
    setLine(lineYqEl, yx, yy, qScreenX, qScreenY);

    const lenYpPx = Math.hypot(px - yx, py - yy);
    const lenPqPx = Math.hypot(px - qScreenX, py - qScreenY);

    const triAreaDoubleNorm = (lenYpPx * lenPqPx) / (r * r);
    renderUpperDoubleWater(cx, cy, r, triAreaDoubleNorm);
    renderLowerTripleWater(cx, cy, r, qx, 1.5 * triAreaDoubleNorm);

    const twinR = Math.min(32, r * 0.155);
    const x1ypPaths = lenYpPx > 6
      ? buildAnglePaths(yx, yy, yx + 100, yy, px, py, twinR)
      : { wedge: '', arc: '' };
    wedgeX1ypEl.setAttribute('d', x1ypPaths.wedge);
    arcX1ypEl.setAttribute('d', x1ypPaths.arc);

    const oyqPaths = buildAnglePaths(yx, yy, cx, cy, qScreenX, qScreenY, twinR);
    wedgeOyqEl.setAttribute('d', oyqPaths.wedge);
    arcOyqEl.setAttribute('d', oyqPaths.arc);

    setCirclePos(dotOEl, cx, cy);
    setCirclePos(dotYEl, yx, yy);
    setCirclePos(dotYPrimeEl, ypx, ypy);
    setCirclePos(dotXEl, xx, xy);
    setCirclePos(dotXPrimeEl, xpx, xpy);
    setCirclePos(dotQEl, qScreenX, qScreenY);
    setCirclePos(dotPEl, px, py);
    setCirclePos(dotPRingEl, px, py);
    setCirclePos(dotPHitEl, px, py);
    dotPHitEl.setAttribute('r', isMobileLayout() ? '32' : '24');

    const compact = r < 125;
    const offAxis = compact ? 12 : 15;
    const offPar = compact ? 13 : 17;

    setPos(lblOEl, cx - offAxis + 1, cy + offAxis);
    setPos(lblYEl, yx + offAxis - 1, yy - offAxis);
    setPos(lblYPrimeEl, ypx + offAxis + 1, ypy + offAxis + 2);
    setPos(lblXEl, xx + offAxis, xy - offAxis + 1);
    setPos(lblXPrimeEl, xpx - offAxis - 1, xpy - offAxis + 1);

    setPos(lblX1PrimeEl, xpx - offPar, yy - offAxis);
    setPos(lblX1El, xx + offPar, yy - offAxis);
    setPos(lblX2PrimeEl, xpx - offPar, ypy + offAxis + 2);
    setPos(lblX2El, xx + offPar, ypy + offAxis + 2);

    const pLabelOffset = compact ? 16 : 19;
    setPos(lblPEl, px + Math.cos(rad) * pLabelOffset, py - Math.sin(rad) * pLabelOffset);
    setPos(lblQEl, qScreenX + (compact ? 11 : 13), qScreenY + (compact ? 14 : 16));

    const yqVx = qScreenX - yx;
    const yqVy = qScreenY - yy;
    const lenYqPx = Math.hypot(yqVx, yqVy);
    setPos(lblCEl, yx + yqVx * 0.58 + (-yqVy / lenYqPx) * 14, yy + yqVy * 0.58 + (yqVx / lenYqPx) * 14, true);

    setPos(lblREl, cx - 15, cy - r * 0.5, true);

    updateSliderVisual(phiDeg);
    return { r, dx, dy, qx };
  }

  function renderDataValues({ r, a, b, c, phiDeg, unitSuffix, areaSuffix }) {
    const rPrime = r * Math.tan((phiDeg * Math.PI) / 360);
    const quarterCircleArea = QUARTER_NORM * r * r;
    const triangleAreaDouble = a * b;
    const triangleAreaTriple = 1.5 * a * b;

    const pct2 = quarterCircleArea > 0 ? (triangleAreaDouble / quarterCircleArea) * 100 : 0;
    const pct3 = quarterCircleArea > 0 ? (triangleAreaTriple / quarterCircleArea) * 100 : 0;
    const isLeaking = pct3 - 100 > 1e-7;

    radiusValueEl.textContent = `${formatNum(r)}${unitSuffix}`;
    rPrimeValueEl.textContent = `${formatNum(rPrime)}${unitSuffix}`;
    lenPqValueEl.textContent = `${formatNum(a)}${unitSuffix}`;
    lenYpValueEl.textContent = `${formatNum(b)}${unitSuffix}`;
    lenYqValueEl.textContent = `${formatNum(c)}${unitSuffix}`;
    quarterCircleAreaValueEl.textContent = `${formatNum(quarterCircleArea)}${areaSuffix}`;
    triangleAreaDoubleValueEl.textContent = `${formatNum(triangleAreaDouble)}${areaSuffix}`;
    triangleAreaTripleValueEl.textContent = `${formatNum(triangleAreaTriple)}${areaSuffix}`;

    area2PctValueEl.textContent = `${pct2.toFixed(decimals)}%`;
    area2BarFillEl.style.width = `${Math.min(100, Math.max(0, pct2))}%`;

    area3PctValueEl.textContent = `${pct3.toFixed(decimals)}%`;
    area3LeakRowEl.classList.toggle('visible', isLeaking);
    area3LeakNoteEl.textContent = isLeaking ? `+${(pct3 - 100).toFixed(decimals)}%` : '';
    area3BarFillEl.style.width = `${Math.min(100, Math.max(0, pct3))}%`;

    angleX1ypValueEl.textContent = `${formatNum(phiDeg / 2)}°`;
    angleOyqValueEl.textContent = `${formatNum(phiDeg / 2)}°`;

    const zeroTol = c * 1e-12;
    const abStr = a <= zeroTol ? '1 : ∞' : `1 : ${formatNum(b / a)}`;
    const baStr = b <= zeroTol ? '1 : ∞' : `1 : ${formatNum(a / b)}`;
    ratioAbValueEl.textContent = abStr;
    ratioBaValueEl.textContent = baStr;
  }

  function clearDataValues() {
    radiusValueEl.textContent = '--';
    rPrimeValueEl.textContent = '--';
    lenPqValueEl.textContent = '--';
    lenYpValueEl.textContent = '--';
    lenYqValueEl.textContent = '--';
    quarterCircleAreaValueEl.textContent = '--';
    triangleAreaDoubleValueEl.textContent = '--';
    triangleAreaTripleValueEl.textContent = '--';
    area2PctValueEl.textContent = '--';
    area2BarFillEl.style.width = '0%';
    area3PctValueEl.textContent = '--';
    area3LeakRowEl.classList.remove('visible');
    area3LeakNoteEl.textContent = '';
    area3BarFillEl.style.width = '0%';
    angleX1ypValueEl.textContent = '--';
    angleOyqValueEl.textContent = '--';
    ratioAbValueEl.textContent = '--';
    ratioBaValueEl.textContent = '--';
  }

  function syncInputDisplayFields() {
    if (!inputMode) return;
    if (Number.isFinite(exactInputA) && Number.isFinite(exactInputB)) {
      if (document.activeElement !== inputAEl) inputAEl.value = exactInputA.toFixed(decimals);
      if (document.activeElement !== inputBEl) inputBEl.value = exactInputB.toFixed(decimals);
    }
  }

  function setPhiImmediate(phiDeg) {
    const clamped = Math.max(0, Math.min(90, phiDeg));
    currentPhiDeg = clamped;
    angleSliderEl.value = clamped;

    if (inputMode && lastValidInputR && lastValidInputR > 0) {
      const phiRad = (clamped * Math.PI) / 180;
      const cosPhi = Math.abs(Math.cos(phiRad)) < 1e-15 ? 0 : Math.cos(phiRad);
      exactInputB = 2 * lastValidInputR * Math.sin(phiRad / 2);
      exactInputA = (lastValidInputR * cosPhi) / Math.cos(phiRad / 2);
      syncInputDisplayFields();
    }
  }

  function applyPhi(phiDeg) {
    phiTween = null;
    setPhiImmediate(phiDeg);
    scheduleRender();
  }

  function animatePhiTo(targetPhiDeg) {
    const clamped = Math.max(0, Math.min(90, targetPhiDeg));
    if (prefersReducedMotion.matches || Math.abs(clamped - currentPhiDeg) < 0.01) {
      applyPhi(clamped);
      return;
    }
    phiTween = {
      from: currentPhiDeg,
      to: clamped,
      start: performance.now(),
      duration: 260,
    };
    scheduleRender();
  }

  function updateSceneNow(view, isTweeningView) {
    if (inputMode) {
      modeUnitEl.textContent = 'INPUT';
      modeUnitEl.classList.add('custom');

      const a = exactInputA;
      const b = exactInputB;
      const valid = Number.isFinite(a) && Number.isFinite(b) && a >= 0 && b >= 0 && (a > 0 || b > 0);
      inputPanelEl.classList.toggle('invalid', !valid);
      if (!valid) {
        renderGeometry(currentPhiDeg, view, isTweeningView);
        clearDataValues();
        return;
      }
      const c = Math.hypot(a, b);
      const r = Math.sqrt((c * (c + a)) / 2);
      const phiDeg = (Math.atan2(b, a) * 180) / Math.PI;

      currentPhiDeg = phiDeg;
      lastValidInputR = r;
      angleSliderEl.value = phiDeg;

      renderGeometry(phiDeg, view, isTweeningView);
      renderDataValues({ r, a, b, c, phiDeg, unitSuffix: '', areaSuffix: '' });
      return;
    }

    modeUnitEl.textContent = 'PX';
    modeUnitEl.classList.remove('custom');
    inputPanelEl.classList.remove('invalid');

    const { r, dx, dy, qx } = renderGeometry(currentPhiDeg, view, isTweeningView);
    const pX = dx;
    const pY = -dy;
    const b = Math.hypot(pX, pY - r);
    const a = Math.hypot(pX - qx, pY);
    const c = Math.hypot(qx, -r);

    renderDataValues({ r, a, b, c, phiDeg: currentPhiDeg, unitSuffix: ' px', areaSuffix: ' px²' });
  }

  function stepFrame(now) {
    renderRafId = 0;

    if (!currentView) {
      currentView = measureTargetView();
      targetView = { ...currentView };
    }

    let needMoreFrames = false;

    if (isPlaying) {
      const dt = Math.min(0.05, (now - lastAnimTime) / 1000);
      lastAnimTime = now;
      let nextPhi = currentPhiDeg + animDir * 22 * dt;
      if (nextPhi >= 90) {
        nextPhi = 90;
        animDir = -1;
      } else if (nextPhi <= 0) {
        nextPhi = 0;
        animDir = 1;
      }
      setPhiImmediate(nextPhi);
      needMoreFrames = true;
    } else if (phiTween) {
      const elapsed = now - phiTween.start;
      const t = Math.min(1, elapsed / phiTween.duration);
      const eased = easeOutCubic(t);
      setPhiImmediate(phiTween.from + (phiTween.to - phiTween.from) * eased);
      if (t >= 1) phiTween = null;
      else needMoreFrames = true;
    }

    let isTweeningView = false;
    if (viewTween) {
      const elapsed = now - viewTween.start;
      const t = Math.min(1, elapsed / viewTween.duration);
      const eased = easeOutCubic(t);
      currentView = {
        w: viewTween.to.w,
        h: viewTween.to.h,
        cx: viewTween.from.cx + (viewTween.to.cx - viewTween.from.cx) * eased,
        cy: viewTween.from.cy + (viewTween.to.cy - viewTween.from.cy) * eased,
        r: viewTween.from.r + (viewTween.to.r - viewTween.from.r) * eased,
      };
      if (t >= 1) {
        currentView = { ...viewTween.to };
        viewTween = null;
      } else {
        isTweeningView = true;
        needMoreFrames = true;
      }
    }

    updateSceneNow(currentView, isTweeningView);

    if (needMoreFrames) {
      scheduleRender();
    }
  }

  function scheduleRender() {
    if (!renderRafId) {
      renderRafId = requestAnimationFrame(stepFrame);
    }
  }

  function setMode(enableInput, skipFocus = false) {
    if (inputMode === enableInput) return;
    inputMode = enableInput;
    document.body.classList.toggle('input-mode-active', inputMode);
    sliderModeBtnEl.classList.toggle('active', !inputMode);
    sliderModeBtnEl.setAttribute('aria-selected', String(!inputMode));
    inputModeBtnEl.classList.toggle('active-input', inputMode);
    inputModeBtnEl.setAttribute('aria-selected', String(inputMode));
    inputPanelEl.classList.toggle('visible', inputMode);

    if (inputMode) {
      if (!Number.isFinite(exactInputA) || !Number.isFinite(exactInputB)) {
        const view = currentView || measureTargetView();
        const { r, dx, dy, qx } = renderGeometry(currentPhiDeg, view, false);
        const pX = dx;
        const pY = -dy;
        exactInputA = Math.hypot(pX - qx, pY);
        exactInputB = Math.hypot(pX, pY - r);
        lastValidInputR = r;
      }
      syncInputDisplayFields();
      refreshLayout(true);
      if (!skipFocus) {
        inputAEl.focus();
        inputAEl.select();
      }
    } else {
      exactInputA = null;
      exactInputB = null;
      refreshLayout(true);
    }
  }

  // URL hash restore
  function restoreFromHash() {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return;
    const params = new URLSearchParams(raw);

    const pParam = parseInt(params.get('p') || '', 10);
    const pIdx = PRECISION_MODES.indexOf(pParam);
    if (pIdx !== -1) {
      precisionIdx = pIdx;
      decimals = PRECISION_MODES[pIdx];
      precBtnEl.textContent = `${decimals}f`;
    }

    if (params.has('ab')) {
      const [aStr, bStr] = params.get('ab').split(',');
      const a = parseFloat(aStr);
      const b = parseFloat(bStr);
      if (Number.isFinite(a) && Number.isFinite(b) && a >= 0 && b >= 0 && (a > 0 || b > 0)) {
        exactInputA = a;
        exactInputB = b;
        setMode(true, true);
        inputAEl.value = aStr;
        inputBEl.value = bStr;
        return;
      }
    }

    if (params.has('phi')) {
      const phi = parseFloat(params.get('phi'));
      if (Number.isFinite(phi) && phi >= 0 && phi <= 90) {
        currentPhiDeg = phi;
        angleSliderEl.value = phi;
      }
    }
  }

  // Zen mode
  function toggleZenMode(force) {
    const next = typeof force === 'boolean' ? force : !document.body.classList.contains('zen-mode');
    document.body.classList.toggle('zen-mode', next);
    refreshLayout(true);
  }

  // Guide modal
  function setGuideOpen(open) {
    guideOverlayEl.classList.toggle('open', open);
    guideOverlayEl.setAttribute('aria-hidden', String(!open));
    helpBtnEl.setAttribute('aria-expanded', String(open));
    if (open) {
      guideCloseBtnEl.focus();
    } else if (guideOverlayEl.contains(document.activeElement)) {
      helpBtnEl.focus();
    }
  }

  // Smooth animation loop
  function stopAnimation() {
    isPlaying = false;
    phiTween = null;
    playBtnEl.classList.remove('playing');
    playIconEl.style.display = 'block';
    pauseIconEl.style.display = 'none';
  }

  function toggleAnimation() {
    phiTween = null;
    isPlaying = !isPlaying;
    playBtnEl.classList.toggle('playing', isPlaying);
    playIconEl.style.display = isPlaying ? 'none' : 'block';
    pauseIconEl.style.display = isPlaying ? 'block' : 'none';
    if (isPlaying) {
      lastAnimTime = performance.now();
      scheduleRender();
    }
  }

  // Direct drag on dot p or anywhere along Quadrant I arc
  function updatePhiFromPointer(clientX, clientY) {
    const { cx, cy } = currentView || measureTargetView();
    const clampedX = Math.max(0, clientX - cx);
    const clampedY = Math.max(0, cy - clientY);
    if (clampedX === 0 && clampedY === 0) return;
    applyPhi((Math.atan2(clampedX, clampedY) * 180) / Math.PI);
  }

  function startArcDrag(targetEl, e) {
    e.preventDefault();
    stopAnimation();
    isDraggingP = true;
    document.body.classList.add('dragging-p');
    targetEl.setPointerCapture(e.pointerId);
    updatePhiFromPointer(e.clientX, e.clientY);
  }

  function endArcDrag(targetEl, e) {
    if (!isDraggingP) return;
    isDraggingP = false;
    document.body.classList.remove('dragging-p');
    if (targetEl.hasPointerCapture(e.pointerId)) {
      targetEl.releasePointerCapture(e.pointerId);
    }
  }

  [dotPHitEl, quarterArcHitEl].forEach((el) => {
    el.addEventListener('pointerdown', (e) => startArcDrag(el, e));
    el.addEventListener('pointermove', (e) => {
      if (isDraggingP) updatePhiFromPointer(e.clientX, e.clientY);
    });
    el.addEventListener('pointerup', (e) => endArcDrag(el, e));
    el.addEventListener('pointercancel', (e) => endArcDrag(el, e));
  });

  // Hover-to-inspect & tap-to-inspect cross-highlighting
  const inspectableEls = Array.from(document.querySelectorAll('[data-inspect]'));

  function applyInspectHighlight(key, desc, targetPanel) {
    if (key) {
      stageEl.dataset.inspect = key;
    } else if (pinnedInspectKey) {
      stageEl.dataset.inspect = pinnedInspectKey;
    } else {
      delete stageEl.dataset.inspect;
    }

    const activeAngles = targetPanel === anglesPanelEl ? desc : (pinnedInspectKey && anglesPanelEl.contains(document.querySelector(`[data-inspect="${pinnedInspectKey}"]`)) ? pinnedInspectDesc : '');
    const activeData = targetPanel === dataPanelEl ? desc : (pinnedInspectKey && dataPanelEl.contains(document.querySelector(`[data-inspect="${pinnedInspectKey}"]`)) ? pinnedInspectDesc : '');

    anglesInspectNoteEl.textContent = activeAngles || DEFAULT_INSPECT_NOTE;
    anglesInspectNoteEl.classList.toggle('active', Boolean(activeAngles));
    dataInspectNoteEl.textContent = activeData || DEFAULT_INSPECT_NOTE;
    dataInspectNoteEl.classList.toggle('active', Boolean(activeData));
  }

  function clearPinnedInspect() {
    pinnedInspectKey = null;
    pinnedInspectDesc = '';
    inspectableEls.forEach((el) => el.classList.remove('inspected'));
    applyInspectHighlight(null, '', null);
  }

  inspectableEls.forEach((el) => {
    const key = el.dataset.inspect;
    const desc = el.dataset.desc || '';
    const panel = el.closest('.panel');

    el.addEventListener('mouseenter', () => {
      applyInspectHighlight(key, desc, panel);
    });

    el.addEventListener('mouseleave', () => {
      applyInspectHighlight(null, '', null);
    });

    el.addEventListener('click', () => {
      if (pinnedInspectKey === key && el.classList.contains('inspected')) {
        clearPinnedInspect();
        return;
      }
      pinnedInspectKey = key;
      pinnedInspectDesc = desc;
      inspectableEls.forEach((item) => item.classList.toggle('inspected', item === el));
      applyInspectHighlight(key, desc, panel);
    });
  });

  stageEl.addEventListener('pointerdown', (e) => {
    if (pinnedInspectKey && e.target !== dotPHitEl && e.target !== quarterArcHitEl) {
      clearPinnedInspect();
    }
  });

  // Event bindings
  sliderModeBtnEl.addEventListener('click', () => setMode(false));
  inputModeBtnEl.addEventListener('click', () => setMode(!inputMode));

  helpBtnEl.addEventListener('click', () => {
    setGuideOpen(!guideOverlayEl.classList.contains('open'));
  });
  guideCloseBtnEl.addEventListener('click', () => setGuideOpen(false));
  guideOverlayEl.addEventListener('click', (e) => {
    if (e.target === guideOverlayEl) setGuideOpen(false);
  });

  precBtnEl.addEventListener('click', () => {
    precisionIdx = (precisionIdx + 1) % PRECISION_MODES.length;
    decimals = PRECISION_MODES[precisionIdx];
    precBtnEl.textContent = `${decimals}f`;
    syncInputDisplayFields();
    scheduleRender();
  });

  zenBtnEl.addEventListener('click', () => toggleZenMode(true));
  zenExitBtnEl.addEventListener('click', () => toggleZenMode(false));
  resetBtnEl.addEventListener('click', () => {
    stopAnimation();
    animatePhiTo(45);
  });

  inputAEl.addEventListener('input', () => {
    stopAnimation();
    exactInputA = parseFloat(inputAEl.value);
    scheduleRender();
  });

  inputBEl.addEventListener('input', () => {
    stopAnimation();
    exactInputB = parseFloat(inputBEl.value);
    scheduleRender();
  });

  angleSliderEl.addEventListener('input', () => {
    stopAnimation();
    applyPhi(parseFloat(angleSliderEl.value));
  });

  playBtnEl.addEventListener('click', toggleAnimation);

  document.querySelectorAll('[data-phi]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopAnimation();
      animatePhiTo(parseFloat(btn.dataset.phi));
    });
  });

  overflowBtnEl.addEventListener('click', () => {
    stopAnimation();
    const target = Math.abs(currentPhiDeg - OVERFLOW_LOW_PHI) < 0.2 ? OVERFLOW_HIGH_PHI : OVERFLOW_LOW_PHI;
    animatePhiTo(target);
  });

  maxAreaBtnEl.addEventListener('click', () => {
    stopAnimation();
    animatePhiTo(GOLDEN_MAX_PHI);
  });

  toggleFillEl.addEventListener('click', () => {
    showFill = toggleFillEl.classList.toggle('active');
    toggleFillEl.setAttribute('aria-pressed', String(showFill));
    fillsLayerEl.classList.toggle('layer-hidden', !showFill);
    scheduleRender();
  });

  window.addEventListener('keydown', (e) => {
    if (guideOverlayEl.classList.contains('open')) {
      if (e.key === 'Escape' || e.key === '?') {
        e.preventDefault();
        setGuideOpen(false);
      }
      return;
    }

    if (e.target.tagName === 'INPUT') return;
    if (e.code === 'Space') {
      e.preventDefault();
      toggleAnimation();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stopAnimation();
      applyPhi(currentPhiDeg - (e.shiftKey ? 5 : 0.5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stopAnimation();
      applyPhi(currentPhiDeg + (e.shiftKey ? 5 : 0.5));
    } else if (e.key === '?') {
      e.preventDefault();
      setGuideOpen(true);
    } else if (e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      toggleZenMode();
    } else if (e.key === 'Escape') {
      if (document.body.classList.contains('zen-mode')) {
        toggleZenMode(false);
      } else if (pinnedInspectKey) {
        clearPinnedInspect();
      }
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      stopAnimation();
      animatePhiTo(45);
    }
  });

  document.querySelectorAll('.mobile-tab').forEach((btn) => {
    btn.addEventListener('click', () => applyMobileTab(btn.dataset.mobTab, true));
  });

  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      gridBuiltKey = '';
      refreshLayout(false);
    }, 120);
  });

  window.addEventListener('resize', () => {
    gridBuiltKey = '';
    refreshLayout(false);
  });

  // Initial setup
  document.body.dataset.mobTab = mobileTab;
  document.querySelectorAll('.mobile-tab').forEach((btn) => {
    const active = btn.dataset.mobTab === mobileTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  restoreFromHash();
  refreshLayout(false);

  // One extra frame pass so measured mobile dock/sheet heights settle accurately after font load
  requestAnimationFrame(() => refreshLayout(false));
})();
