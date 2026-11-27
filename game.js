(() => {
  const ROUND_SECONDS = 30;
  const TARGETS = [
    { element: document.querySelector('[data-target="0"]'), x: 12, direction: 1, speed: 13, min: 7, max: 93 },
    { element: document.querySelector('[data-target="1"]'), x: 74, direction: -1, speed: 9, min: 9, max: 91 },
    { element: document.querySelector('[data-target="2"]'), x: 40, direction: 1, speed: 17, min: 8, max: 92 },
  ];
  const ui = {
    range: document.querySelector('#range'), score: document.querySelector('#score'),
    timer: document.querySelector('#timer'), accuracy: document.querySelector('#accuracy'),
    hits: document.querySelector('#hits'), shots: document.querySelector('#shots'),
    overlay: document.querySelector('#overlay'), overlayKicker: document.querySelector('#overlay-kicker'),
    overlayTitle: document.querySelector('#overlay-title'), overlayCopy: document.querySelector('#overlay-copy'),
    start: document.querySelector('#start-button'), buttonLabel: document.querySelector('#button-label'),
    hint: document.querySelector('#range-hint'), statusLight: document.querySelector('#status-light'),
    status: document.querySelector('#status-text'), impact: document.querySelector('#impact-mark'),
  };

  let score = 0;
  let hits = 0;
  let shots = 0;
  let running = false;
  let endsAt = 0;
  let lastFrame = 0;
  let raf = 0;

  function showAccuracy() {
    ui.accuracy.innerHTML = shots ? `${Math.round((hits / shots) * 100)}<span class="percent">%</span>` : `—<span class="percent">%</span>`;
    ui.hits.textContent = String(hits);
    ui.shots.textContent = String(shots);
  }

  function showTimer(seconds) {
    const value = Math.max(0, seconds).toFixed(1).split('.');
    ui.timer.innerHTML = `${value[0]}<span class="decimal">.${value[1]}</span>`;
  }

  function startRound() {
    cancelAnimationFrame(raf);
    score = 0;
    hits = 0;
    shots = 0;
    ui.score.textContent = '000';
    showAccuracy();
    showTimer(ROUND_SECONDS);
    TARGETS.forEach((target, index) => {
      target.x = [12, 74, 40][index];
      target.element.style.left = `${target.x}%`;
    });
    running = true;
    endsAt = performance.now() + ROUND_SECONDS * 1000;
    lastFrame = performance.now();
    ui.overlay.classList.add('hidden');
    ui.hint.classList.add('hidden');
    ui.start.blur();
    ui.status.textContent = '訓練進行中';
    ui.statusLight.className = 'status-light active';
    raf = requestAnimationFrame(tick);
  }

  function tick(now) {
    if (!running) return;
    const delta = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    const secondsLeft = Math.max(0, (endsAt - now) / 1000);
    showTimer(secondsLeft);

    TARGETS.forEach((target) => {
      target.x += target.direction * target.speed * delta;
      if (target.x >= target.max) {
        target.x = target.max;
        target.direction = -1;
      } else if (target.x <= target.min) {
        target.x = target.min;
        target.direction = 1;
      }
      target.element.style.left = `${target.x}%`;
    });

    if (secondsLeft <= 0) {
      finishRound();
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  function finishRound() {
    running = false;
    showTimer(0);
    ui.overlayKicker.textContent = '訓練完成';
    ui.overlayTitle.textContent = '漂亮的一局。';
    ui.overlayCopy.textContent = `你拿下 ${score} 分，命中率 ${shots ? Math.round((hits / shots) * 100) : 0}%。再來一局，刷新紀錄。`;
    ui.buttonLabel.textContent = '再訓練一次';
    ui.overlay.classList.remove('hidden');
    ui.status.textContent = '本局結束';
    ui.statusLight.className = 'status-light done';
  }

  function shoot(event) {
    if (!running || event.button !== 0) return;
    shots += 1;
    const target = event.target.closest('.target');
    if (target && ui.range.contains(target)) {
      hits += 1;
      score += 100;
      ui.score.textContent = String(score).padStart(3, '0');
      const rect = target.getBoundingClientRect();
      const stage = ui.range.getBoundingClientRect();
      ui.impact.style.left = `${rect.left - stage.left + rect.width / 2}px`;
      ui.impact.style.top = `${rect.top - stage.top + 5}px`;
      ui.impact.classList.remove('visible');
      void ui.impact.offsetWidth;
      ui.impact.classList.add('visible');
    }
    showAccuracy();
  }

  ui.start.addEventListener('click', startRound);
  ui.range.addEventListener('click', shoot);
  ui.range.addEventListener('keydown', (event) => {
    if ((event.key === ' ' || event.key === 'Enter') && event.target === ui.range) {
      event.preventDefault();
      shoot({ button: 0, target: ui.range });
    }
  });
  showTimer(ROUND_SECONDS);
})();
