/* =========================================================
   0. SISTEM SWITCHING ANTAR MODUL
   ========================================================= */
const selectorBtns = document.querySelectorAll('.selector__btn');
const apps = document.querySelectorAll('.app');

selectorBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.app;

    selectorBtns.forEach(b => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
    });

    apps.forEach(app => {
      app.classList.toggle('is-active', app.id === `app-${target}`);
    });
  });
});


/* =========================================================
   1. KALKULATOR
   ========================================================= */
(function calculatorModule() {
  const expressionEl = document.getElementById('calcExpression');
  const resultEl = document.getElementById('calcResult');
  const keys = document.querySelectorAll('#app-kalkulator .key');

  let current = '0';   // angka yang sedang diketik
  let previous = null; // angka sebelumnya
  let operator = null; // operator terpilih
  let justEvaluated = false;

  function updateDisplay() {
    resultEl.textContent = current;
    expressionEl.textContent = previous !== null
      ? `${previous} ${operatorSymbol(operator)}`
      : '\u00A0';
  }

  function operatorSymbol(op) {
    return { '+': '+', '-': '−', '*': '×', '/': '÷' }[op] || '';
  }

  function inputNumber(num) {
    if (justEvaluated) {
      current = num === ',' ? '0,' : num;
      justEvaluated = false;
      return;
    }
    if (num === '.') num = ',';
    if (num === ',' && current.includes(',')) return;
    current = current === '0' && num !== ',' ? num : current + num;
  }

  function chooseOperator(op) {
    if (operator !== null && !justEvaluated) evaluate();
    previous = current;
    operator = op;
    current = '0';
    justEvaluated = false;
  }

  function evaluate() {
    if (operator === null || previous === null) return;
    const a = parseFloat(previous.replace(',', '.'));
    const b = parseFloat(current.replace(',', '.'));
    let result;
    switch (operator) {
      case '+': result = a + b; break;
      case '-': result = a - b; break;
      case '*': result = a * b; break;
      case '/': result = b === 0 ? NaN : a / b; break;
      default: return;
    }
    current = isNaN(result) ? 'Error' : String(round(result)).replace('.', ',');
    previous = null;
    operator = null;
    justEvaluated = true;
  }

  function round(num) {
    return Math.round(num * 1e10) / 1e10;
  }

  keys.forEach(key => {
    key.addEventListener('click', () => {
      if (key.dataset.num !== undefined) {
        inputNumber(key.dataset.num);
      } else if (key.dataset.op !== undefined) {
        chooseOperator(key.dataset.op);
      } else if (key.dataset.action === 'clear') {
        current = '0'; previous = null; operator = null; justEvaluated = false;
      } else if (key.dataset.action === 'backspace') {
        current = current.length > 1 ? current.slice(0, -1) : '0';
      } else if (key.dataset.action === 'percent') {
        current = String(round(parseFloat(current.replace(',', '.')) / 100)).replace('.', ',');
      } else if (key.dataset.action === 'equals') {
        evaluate();
      }
      updateDisplay();
    });
  });

  updateDisplay();
})();


/* =========================================================
   2. JAM DIGITAL + STOPWATCH
   ========================================================= */
(function clockModule() {
  const timeEl = document.getElementById('clockTime');
  const dateEl = document.getElementById('clockDate');

  const hariList = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jumat", 'Sabtu'];
  const bulanList = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  function pad(n) { return String(n).padStart(2, '0'); }

  function tickClock() {
    const now = new Date();
    timeEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    dateEl.textContent = `${hariList[now.getDay()]}, ${now.getDate()} ${bulanList[now.getMonth()]} ${now.getFullYear()}`;
  }
  tickClock();
  setInterval(tickClock, 1000);

  // ---- Stopwatch ----
  const swTimeEl = document.getElementById('swTime');
  const swStart = document.getElementById('swStart');
  const swStop = document.getElementById('swStop');
  const swReset = document.getElementById('swReset');

  let swElapsed = 0;      // ms terkumpul
  let swStartedAt = null; // timestamp mulai berjalan
  let swInterval = null;

  function formatStopwatch(ms) {
    const centi = Math.floor((ms % 1000) / 10);
    const totalSec = Math.floor(ms / 1000);
    const sec = totalSec % 60;
    const min = Math.floor(totalSec / 60);
    return `${pad(min)}:${pad(sec)}.${pad(centi)}`;
  }

  function renderStopwatch() {
    const current = swStartedAt ? swElapsed + (Date.now() - swStartedAt) : swElapsed;
    swTimeEl.textContent = formatStopwatch(current);
  }

  swStart.addEventListener('click', () => {
    if (swStartedAt) return;
    swStartedAt = Date.now();
    swInterval = setInterval(renderStopwatch, 30);
  });

  swStop.addEventListener('click', () => {
    if (!swStartedAt) return;
    swElapsed += Date.now() - swStartedAt;
    swStartedAt = null;
    clearInterval(swInterval);
  });

  swReset.addEventListener('click', () => {
    swElapsed = 0;
    swStartedAt = null;
    clearInterval(swInterval);
    swTimeEl.textContent = formatStopwatch(0);
  });
})();


/* =========================================================
   3. TEBAK ANGKA
   ========================================================= */
(function guessModule() {
  const feedbackEl = document.getElementById('guessFeedback');
  const inputEl = document.getElementById('guessInput');
  const submitBtn = document.getElementById('guessSubmit');
  const newBtn = document.getElementById('guessNew');
  const triesEl = document.getElementById('guessTries');
  const bestEl = document.getElementById('guessBest');
  const historyEl = document.getElementById('guessHistory');

  let target = randomTarget();
  let tries = 0;
  let best = null;
  let finished = false;

  function randomTarget() {
    return Math.floor(Math.random() * 100) + 1;
  }

  function resetGame() {
    target = randomTarget();
    tries = 0;
    finished = false;
    triesEl.textContent = '0';
    feedbackEl.textContent = 'Angka baru sudah disiapkan. Coba tebak!';
    historyEl.innerHTML = '';
    inputEl.value = '';
    inputEl.disabled = false;
    submitBtn.disabled = false;
    inputEl.focus();
  }

  function addChip(value, kind) {
    const chip = document.createElement('span');
    chip.className = `guess__chip guess__chip--${kind}`;
    chip.textContent = value;
    historyEl.appendChild(chip);
  }

  function submitGuess() {
    if (finished) return;
    const val = parseInt(inputEl.value, 10);
    if (isNaN(val) || val < 1 || val > 100) {
      feedbackEl.textContent = 'Masukkan angka antara 1 sampai 100 ya.';
      return;
    }
    tries++;
    triesEl.textContent = String(tries);

    if (val === target) {
      feedbackEl.textContent = `Tepat! Angkanya memang ${target}. 🎉`;
      addChip(val, 'win');
      finished = true;
      inputEl.disabled = true;
      submitBtn.disabled = true;
      if (best === null || tries < best) {
        best = tries;
        bestEl.textContent = String(best);
      }
    } else if (val < target) {
      feedbackEl.textContent = 'Terlalu kecil, coba angka yang lebih besar.';
      addChip(val, 'up');
    } else {
      feedbackEl.textContent = 'Terlalu besar, coba angka yang lebih kecil.';
      addChip(val, 'down');
    }
    inputEl.value = '';
    inputEl.focus();
  }

  submitBtn.addEventListener('click', submitGuess);
  inputEl.addEventListener('keydown', e => { if (e.key === 'Enter') submitGuess(); });
  newBtn.addEventListener('click', resetGame);
})();


/* =========================================================
   4. CUACA (API Open-Meteo — geocoding + forecast, gratis & tanpa API key)
   ========================================================= */
(function weatherModule() {
  const inputEl = document.getElementById('weatherInput');
  const submitBtn = document.getElementById('weatherSubmit');
  const bodyEl = document.getElementById('weatherBody');

  const WEATHER_CODES = {
    0: 'Cerah', 1: 'Cerah berawan sebagian', 2: 'Berawan sebagian', 3: 'Mendung',
    45: 'Berkabut', 48: 'Kabut es',
    51: 'Gerimis ringan', 53: 'Gerimis sedang', 55: 'Gerimis lebat',
    61: 'Hujan ringan', 63: 'Hujan sedang', 65: 'Hujan lebat',
    71: 'Salju ringan', 73: 'Salju sedang', 75: 'Salju lebat',
    80: 'Hujan lokal ringan', 81: 'Hujan lokal sedang', 82: 'Hujan lokal lebat',
    95: 'Badai petir', 96: 'Badai petir dengan hujan es'
  };

  function setLoading() {
    bodyEl.innerHTML = `<p class="weather__placeholder">Mencari data cuaca…</p>`;
  }

  function setError(msg) {
    bodyEl.innerHTML = `<p class="weather__error">${msg}</p>`;
  }

  async function searchWeather() {
    const city = inputEl.value.trim();
    if (!city) {
      setError('Masukkan nama kota terlebih dahulu.');
      return;
    }
    setLoading();

    try {
      // 1) Geocoding: nama kota -> koordinat
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=id&format=json`
      );
      if (!geoRes.ok) throw new Error('geo');
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError(`Kota "${city}" tidak ditemukan. Coba nama lain.`);
        return;
      }
      const place = geoData.results[0];

      // 2) Forecast: koordinat -> cuaca saat ini
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`
      );
      if (!weatherRes.ok) throw new Error('forecast');
      const weatherData = await weatherRes.json();
      const c = weatherData.current;

      const desc = WEATHER_CODES[c.weather_code] || 'Kondisi tidak diketahui';
      const region = [place.admin1, place.country].filter(Boolean).join(', ');

      bodyEl.innerHTML = `
        <div class="weather__card">
          <div class="weather__place">${place.name}${region ? ', ' + region : ''}</div>
          <div class="weather__temp">${Math.round(c.temperature_2m)}°C</div>
          <div class="weather__desc">${desc}</div>
          <div class="weather__grid">
            <div class="weather__stat">
              <div class="weather__stat-label">Terasa</div>
              <div class="weather__stat-value">${Math.round(c.apparent_temperature)}°C</div>
            </div>
            <div class="weather__stat">
              <div class="weather__stat-label">Lembap</div>
              <div class="weather__stat-value">${c.relative_humidity_2m}%</div>
            </div>
            <div class="weather__stat">
              <div class="weather__stat-label">Angin</div>
              <div class="weather__stat-value">${Math.round(c.wind_speed_10m)} km/j</div>
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      setError('Gagal mengambil data cuaca. Periksa koneksi internet dan coba lagi.');
    }
  }

  submitBtn.addEventListener('click', searchWeather);
  inputEl.addEventListener('keydown', e => { if (e.key === 'Enter') searchWeather(); });
})();