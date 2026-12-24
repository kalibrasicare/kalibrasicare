// KalibrasiCare — app.js
// Tahap 5: Interactive Assistant (state, render pertanyaan, navigasi, draft localStorage)

document.addEventListener('DOMContentLoaded', function () {
  var STORAGE_KEY = 'kalibrasicare_state_v1';

  var state = {
    stepIndex: 0,
    facility: null,
    instruments: [],
    history: null,
    barriers: [],
    note: ''
  };

  var els = {
    progressFill: document.getElementById('progressFill'),
    progressLabel: document.getElementById('progressLabel'),
    questionArea: document.getElementById('questionArea'),
    mindmapWrapper: document.getElementById('mindmapWrapper'),
    btnBack: document.getElementById('btnBack'),
    btnNext: document.getElementById('btnNext'),
    resultGrid: document.getElementById('resultGrid')
  };

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('[KalibrasiCare] Gagal menyimpan draft:', e);
    }
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (typeof parsed.stepIndex === 'number') state.stepIndex = parsed.stepIndex;
      if (parsed.facility !== undefined) state.facility = parsed.facility;
      if (Array.isArray(parsed.instruments)) state.instruments = parsed.instruments;
      if (parsed.history !== undefined) state.history = parsed.history;
      if (Array.isArray(parsed.barriers)) state.barriers = parsed.barriers;
      if (typeof parsed.note === 'string') state.note = parsed.note;
      if (state.stepIndex < 0 || state.stepIndex >= STEPS.length) state.stepIndex = 0;
    } catch (e) {
      console.warn('[KalibrasiCare] Gagal memuat draft:', e);
    }
  }

  function showSection(id) {
    document.querySelectorAll('.section').forEach(function (sec) {
      sec.classList.toggle('hidden', sec.id !== id);
    });
    document.querySelectorAll('.nav-link').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.nav === id);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (id === 'assistant') {
      renderAssistant();
    }
    if (id === 'result') {
      renderResultPlaceholder();
    }
    console.log('[KalibrasiCare] Section aktif:', id);
  }

  function updateProgress() {
    var total = STEPS.length + 1;
    var current = Math.min(state.stepIndex + 1, total);
    var pct = (current / total) * 100;
    if (els.progressFill) els.progressFill.style.width = pct + '%';
    if (els.progressLabel) {
      els.progressLabel.textContent = 'Langkah ' + (state.stepIndex + 1) + ' dari ' + total;
    }
  }

  function createChoiceButton(step, opt) {
    var isMulti = step.type === 'multi';
    var isSelected = false;

    if (isMulti) {
      if (step.id === 'instruments') isSelected = state.instruments.indexOf(opt.id) >= 0;
      if (step.id === 'barriers') isSelected = state.barriers.indexOf(opt.id) >= 0;
    } else {
      if (step.id === 'facility') isSelected = state.facility === opt.id;
      if (step.id === 'history') isSelected = state.history === opt.id;
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice' + (isMulti ? ' multi' : '') + (isSelected ? ' selected' : '');
    btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

    btn.innerHTML =
      '<span class="choice-check" aria-hidden="true">&#10003;</span>' +
      '<span class="choice-label">' + escapeHtml(opt.label) + '</span>';

    btn.addEventListener('click', function () {
      handleChoice(step, opt);
    });

    return btn;
  }

  function handleChoice(step, opt) {
    if (step.type === 'multi') {
      if (step.id === 'instruments') {
        var idx = state.instruments.indexOf(opt.id);
        if (idx >= 0) state.instruments.splice(idx, 1);
        else state.instruments.push(opt.id);
      } else if (step.id === 'barriers') {
        if (opt.id === 'none') {
          state.barriers = state.barriers.indexOf('none') >= 0 ? [] : ['none'];
        } else {
          state.barriers = state.barriers.filter(function (x) { return x !== 'none'; });
          var bidx = state.barriers.indexOf(opt.id);
          if (bidx >= 0) state.barriers.splice(bidx, 1);
          else state.barriers.push(opt.id);
        }
      }
    } else {
      if (step.id === 'facility') {
        state.facility = state.facility === opt.id ? null : opt.id;
      } else if (step.id === 'history') {
        state.history = state.history === opt.id ? null : opt.id;
      }
    }

    saveState();
    renderAssistant();
  }

  function renderQuestion(step) {
    var area = els.questionArea;
    if (!area) return;
    area.innerHTML = '';

    var h2 = document.createElement('h2');
    h2.textContent = step.question;
    area.appendChild(h2);

    var hint = document.createElement('p');
    hint.className = 'question-hint';
    hint.textContent = step.hint;
    area.appendChild(hint);

    var options = DATA[step.optionKey];

    if (step.grouped) {
      var groups = {};
      var ungrouped = [];

      options.forEach(function (o) {
        if (o.group) {
          if (!groups[o.group]) groups[o.group] = [];
          groups[o.group].push(o);
        } else {
          ungrouped.push(o);
        }
      });

      Object.keys(groups).forEach(function (groupName) {
        var title = document.createElement('div');
        title.className = 'choice-group-title';
        title.textContent = groupName;
        area.appendChild(title);

        var list = document.createElement('div');
        list.className = 'choice-list two-col';
        groups[groupName].forEach(function (opt) {
          list.appendChild(createChoiceButton(step, opt));
        });
        area.appendChild(list);
      });

      if (ungrouped.length) {
        var listU = document.createElement('div');
        listU.className = 'choice-list two-col';
        listU.style.marginTop = '12px';
        ungrouped.forEach(function (opt) {
          listU.appendChild(createChoiceButton(step, opt));
        });
        area.appendChild(listU);
      }
    } else {
      var list = document.createElement('div');
      list.className = 'choice-list' + (options.length <= 4 ? ' two-col' : '');
      options.forEach(function (opt) {
        list.appendChild(createChoiceButton(step, opt));
      });
      area.appendChild(list);
    }

    if (step.info) {
      var info = document.createElement('div');
      info.className = 'info-box';
      info.textContent = step.info;
      area.appendChild(info);
    }

    var showNote =
      (step.id === 'instruments' && state.instruments.indexOf('other') >= 0) ||
      (step.id === 'barriers' && state.barriers.indexOf('other') >= 0);

    if (showNote) {
      var wrap = document.createElement('div');
      wrap.className = 'field';
      wrap.style.marginTop = '12px';

      var label = document.createElement('span');
      label.textContent = 'Catatan untuk pilihan "Lainnya" (opsional)';

      var input = document.createElement('input');
      input.type = 'text';
      input.id = 'noteInput';
      input.maxLength = 200;
      input.placeholder = 'Contoh: alat khusus yang Anda gunakan';
      input.value = state.note || '';

      input.addEventListener('input', function (e) {
        state.note = e.target.value;
        saveState();
      });

      wrap.appendChild(label);
      wrap.appendChild(input);
      area.appendChild(wrap);
    }
  }

  function updateButtons(step) {
    if (els.btnBack) {
      els.btnBack.disabled = state.stepIndex === 0;
    }
    if (!els.btnNext) return;

    var canProceed = false;
    if (step) {
      if (step.id === 'facility') canProceed = !!state.facility;
      else if (step.id === 'instruments') canProceed = state.instruments.length > 0;
      else if (step.id === 'history') canProceed = !!state.history;
      else if (step.id === 'barriers') canProceed = state.barriers.length > 0;
    }

    els.btnNext.disabled = !canProceed;
    els.btnNext.textContent =
      state.stepIndex >= STEPS.length - 1 ? 'Lihat Hasil' : 'Lanjut';
  }

  function renderAssistant() {
    if (state.stepIndex >= STEPS.length) state.stepIndex = STEPS.length - 1;
    updateProgress();
    var step = STEPS[state.stepIndex];
    renderQuestion(step);
    updateButtons(step);
    if (typeof MindMap !== 'undefined' && MindMap.render) {
      MindMap.render(els.mindmapWrapper, state);
    }
  }

  function goNext() {
    if (state.stepIndex < STEPS.length - 1) {
      state.stepIndex++;
      saveState();
      renderAssistant();
    } else {
      saveState();
      showSection('result');
    }
  }

  function goBack() {
    if (state.stepIndex > 0) {
      state.stepIndex--;
      saveState();
      renderAssistant();
    } else {
      showSection('home');
    }
  }

  function renderResultPlaceholder() {
    if (!els.resultGrid) return;
    var fLabel = state.facility
      ? (DATA.facilityOptions.find(function (x) { return x.id === state.facility; }) || {}).label
      : '-';
    var hLabel = state.history
      ? (DATA.historyOptions.find(function (x) { return x.id === state.history; }) || {}).label
      : '-';

    els.resultGrid.innerHTML =
      '<div class="result-card full">' +
      '<h3>Pratinjau Tahap 5</h3>' +
      '<p>Ringkasan lengkap, checklist persiapan, dan rekomendasi dinamis akan diaktifkan pada <strong>TAHAP 7</strong>.</p>' +
      '<p style="margin-top:8px;"><strong>Fasilitas:</strong> ' + escapeHtml(fLabel) + '<br>' +
      '<strong>Riwayat:</strong> ' + escapeHtml(hLabel) + '<br>' +
      '<strong>Jumlah instrumen dipilih:</strong> ' + state.instruments.length + '<br>' +
      '<strong>Jumlah hambatan dipilih:</strong> ' + state.barriers.length + '</p>' +
      '</div>';
  }

  // Event navigasi utama
  document.querySelectorAll('[data-nav]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      showSection(this.dataset.nav);
    });
  });

  if (els.btnBack) els.btnBack.addEventListener('click', goBack);
  if (els.btnNext) els.btnNext.addEventListener('click', goNext);

  // Inisialisasi
  loadState();
  renderAssistant();
  showSection('home');

  console.log('[KalibrasiCare] app.js Tahap 5 dimuat. Assistant siap.');
});