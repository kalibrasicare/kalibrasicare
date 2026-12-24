// KalibrasiCare — app.js
// Tahap 5: Interactive Assistant
// Tahap 7: Result Page, salin/unduh ringkasan, restart, panel persetujuan
// Tahap 9: Integrasi pengiriman nyata ke backend Apps Script

document.addEventListener('DOMContentLoaded', function () {
  var STORAGE_KEY = 'kalibrasicare_state_v1';

  var state = {
    stepIndex: 0,
    facility: null,
    instruments: [],
    history: null,
    barriers: [],
    note: '',
    facilityName: '',
    whatsapp: '',
    consentResearch: false,
    consentContact: false,
    responseId: null,
    submitted: false,
    submitStatus: 'idle'
  };

  var els = {
    progressFill: document.getElementById('progressFill'),
    progressLabel: document.getElementById('progressLabel'),
    questionArea: document.getElementById('questionArea'),
    mindmapWrapper: document.getElementById('mindmapWrapper'),
    btnBack: document.getElementById('btnBack'),
    btnNext: document.getElementById('btnNext'),
    resultGrid: document.getElementById('resultGrid'),
    btnCopySummary: document.getElementById('btnCopySummary'),
    btnDownloadSummary: document.getElementById('btnDownloadSummary'),
    btnRestart: document.getElementById('btnRestart'),
    consentResearch: document.getElementById('consentResearch'),
    consentContact: document.getElementById('consentContact'),
    facilityNameInput: document.getElementById('facilityNameInput'),
    whatsappInput: document.getElementById('whatsappInput'),
    submissionStatus: document.getElementById('submissionStatus'),
    btnSubmit: document.getElementById('btnSubmit'),
    submissionNote: document.getElementById('submissionNote')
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
      if (typeof parsed.facilityName === 'string') state.facilityName = parsed.facilityName;
      if (typeof parsed.whatsapp === 'string') state.whatsapp = parsed.whatsapp;
      if (typeof parsed.consentResearch === 'boolean') state.consentResearch = parsed.consentResearch;
      if (typeof parsed.consentContact === 'boolean') state.consentContact = parsed.consentContact;
      if (typeof parsed.responseId === 'string') state.responseId = parsed.responseId;
      if (typeof parsed.submitted === 'boolean') state.submitted = parsed.submitted;

      state.submitStatus = 'idle';
      if (state.stepIndex < 0 || state.stepIndex >= STEPS.length) state.stepIndex = 0;
    } catch (e) {
      console.warn('[KalibrasiCare] Gagal memuat draft:', e);
    }
  }

  function clearState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}

    state.stepIndex = 0;
    state.facility = null;
    state.instruments = [];
    state.history = null;
    state.barriers = [];
    state.note = '';
    state.facilityName = '';
    state.whatsapp = '';
    state.consentResearch = false;
    state.consentContact = false;
    state.responseId = null;
    state.submitted = false;
    state.submitStatus = 'idle';

    if (els.consentResearch) els.consentResearch.checked = false;
    if (els.consentContact) els.consentContact.checked = false;
    if (els.facilityNameInput) els.facilityNameInput.value = '';
    if (els.whatsappInput) els.whatsappInput.value = '';
    if (els.submissionStatus) {
      els.submissionStatus.className = 'submission-status';
      els.submissionStatus.textContent = '';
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

    if (id === 'assistant') renderAssistant();
    if (id === 'result') renderResult();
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
    if (els.btnBack) els.btnBack.disabled = state.stepIndex === 0;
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

  // --- Result Page ---

  function renderResult() {
    if (!els.resultGrid) return;
    els.resultGrid.innerHTML = '';

    var note = (state.note || '').trim();

    if (state.facility) {
      var f = findOptionById(DATA.facilityOptions, state.facility);
      if (f) {
        var c1 = document.createElement('div');
        c1.className = 'result-card';
        c1.innerHTML =
          '<h3>Jenis Fasilitas</h3>' +
          '<div class="result-tags"><span class="result-tag">' + escapeHtml(f.label) + '</span></div>';
        els.resultGrid.appendChild(c1);
      }
    }

    if (state.instruments && state.instruments.length > 0) {
      var insts = state.instruments
        .map(function (id) { return findOptionById(DATA.instrumentOptions, id); })
        .filter(Boolean);
      if (insts.length) {
        var c2 = document.createElement('div');
        c2.className = 'result-card';
        var tags = insts.map(function (i) {
          var lbl = i.label;
          if (i.id === 'other' && note) lbl = 'Lainnya: ' + note;
          return '<span class="result-tag">' + escapeHtml(lbl) + '</span>';
        }).join('');
        c2.innerHTML = '<h3>Instrumen Teridentifikasi</h3><div class="result-tags">' + tags + '</div>';
        els.resultGrid.appendChild(c2);
      }
    }

    if (state.history) {
      var h = findOptionById(DATA.historyOptions, state.history);
      if (h) {
        var c3 = document.createElement('div');
        c3.className = 'result-card';
        c3.innerHTML =
          '<h3>Riwayat Kalibrasi</h3>' +
          '<div class="result-tags"><span class="result-tag">' + escapeHtml(h.label) + '</span></div>';
        els.resultGrid.appendChild(c3);
      }
    }

    if (state.barriers && state.barriers.length > 0) {
      var bars = state.barriers
        .map(function (id) { return findOptionById(DATA.barrierOptions, id); })
        .filter(Boolean);
      if (bars.length) {
        var c4 = document.createElement('div');
        c4.className = 'result-card';
        var btags = bars.map(function (b) {
          var lbl = b.label;
          if (b.id === 'other' && note) lbl = 'Lainnya: ' + note;
          return '<span class="result-tag">' + escapeHtml(lbl) + '</span>';
        }).join('');
        c4.innerHTML = '<h3>Hambatan</h3><div class="result-tags">' + btags + '</div>';
        els.resultGrid.appendChild(c4);
      }
    }

    var checklist = buildPreparationChecklist(state);
    var c5 = document.createElement('div');
    c5.className = 'result-card full';
    c5.innerHTML =
      '<h3>Yang Perlu Dipersiapkan</h3>' +
      '<ul class="recommendation-list">' +
      checklist.map(function (item) { return '<li>' + escapeHtml(item) + '</li>'; }).join('') +
      '</ul>';
    els.resultGrid.appendChild(c5);

    var recs = buildRecommendations(state);
    var c6 = document.createElement('div');
    c6.className = 'result-card full';
    c6.innerHTML =
      '<h3>Rekomendasi Awal</h3>' +
      '<ul class="recommendation-list">' +
      recs.map(function (r) { return '<li>' + escapeHtml(r) + '</li>'; }).join('') +
      '</ul>';
    els.resultGrid.appendChild(c6);

    syncSubmissionForm();
  }

  function buildSummaryText() {
    var lines = [];
    lines.push('KALIBRASICARE — RINGKASAN KEBUTUHAN AWAL KALIBRASI');
    lines.push('==================================================');
    lines.push('');

    if (state.facility) {
      var f = findOptionById(DATA.facilityOptions, state.facility);
      if (f) lines.push('Jenis Fasilitas: ' + f.label);
    }

    if (state.instruments && state.instruments.length > 0) {
      var instLabels = state.instruments
        .map(function (id) {
          var i = findOptionById(DATA.instrumentOptions, id);
          return i ? i.label : null;
        })
        .filter(Boolean);
      if (instLabels.length) lines.push('Instrumen: ' + instLabels.join(', '));
    }

    if (state.history) {
      var h = findOptionById(DATA.historyOptions, state.history);
      if (h) lines.push('Riwayat Kalibrasi: ' + h.label);
    }

    if (state.barriers && state.barriers.length > 0) {
      var barLabels = state.barriers
        .map(function (id) {
          var b = findOptionById(DATA.barrierOptions, id);
          return b ? b.label : null;
        })
        .filter(Boolean);
      if (barLabels.length) lines.push('Hambatan: ' + barLabels.join(', '));
    }

    var note = (state.note || '').trim();
    var hasOther =
      (state.instruments && state.instruments.indexOf('other') >= 0) ||
      (state.barriers && state.barriers.indexOf('other') >= 0);
    if (hasOther && note) lines.push('Catatan tambahan: ' + note);

    lines.push('');
    lines.push('YANG PERLU DIPERSIAPKAN:');
    buildPreparationChecklist(state).forEach(function (item) {
      lines.push('- ' + item);
    });

    lines.push('');
    lines.push('REKOMENDASI AWAL:');
    buildRecommendations(state).forEach(function (r) {
      lines.push('- ' + r);
    });

    lines.push('');
    lines.push('CATATAN PENTING:');
    lines.push('Kesesuaian instrumen harus dikonfirmasi berdasarkan spesifikasi alat,');
    lines.push('parameter pengukuran, metode, dan ruang lingkup laboratorium yang relevan.');
    lines.push('KalibrasiCare adalah proyek edukasi mahasiswa Universitas Andalas.');
    lines.push('Bukan layanan resmi SUCOFINDO, IDSurvey, BPJPH, atau institusi lain.');

    return lines.join('\n');
  }

  function showToast(message, isError) {
    var existing = document.querySelector('.kc-toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'kc-toast' + (isError ? ' error' : '');
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(function () {
      toast.classList.add('hide');
      setTimeout(function () { toast.remove(); }, 300);
    }, 2400);
  }

  function copySummary() {
    var text = buildSummaryText();

    function fallbackCopy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast('Ringkasan berhasil disalin.');
      } catch (e) {
        showToast('Gagal menyalin. Salin manual dari Unduh Ringkasan.', true);
      }
      document.body.removeChild(ta);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Ringkasan berhasil disalin.');
      }).catch(function () {
        fallbackCopy();
      });
    } else {
      fallbackCopy();
    }
  }

  function downloadSummary() {
    var text = buildSummaryText();
    var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'kalibrasicare-ringkasan-' + Date.now() + '.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('Ringkasan diunduh sebagai .txt.');
  }

  function restartFlow() {
    var ok = window.confirm('Ulangi dari awal? Semua jawaban dan isian Anda akan dihapus.');
    if (!ok) return;
    clearState();
    renderAssistant();
    showSection('assistant');
  }

  // --- Panel Pengiriman (Tahap 9) ---

  function syncSubmissionForm() {
    if (els.consentResearch) els.consentResearch.checked = !!state.consentResearch;
    if (els.consentContact) els.consentContact.checked = !!state.consentContact;
    if (els.facilityNameInput) els.facilityNameInput.value = state.facilityName || '';
    if (els.whatsappInput) {
      els.whatsappInput.value = state.whatsapp || '';
      els.whatsappInput.disabled = !state.consentContact;
    }
    updateSubmissionUI();
  }

  function updateSubmissionUI() {
    if (!els.btnSubmit) return;

    if (state.submitted) {
      els.submissionStatus.className = 'submission-status success';
      els.submissionStatus.textContent =
        'Data sudah terkirim' +
        (state.responseId ? ' (ID: ' + state.responseId + ')' : '') +
        '. Terima kasih.';
      els.btnSubmit.disabled = true;
      els.btnSubmit.textContent = 'Sudah Terkirim';
    } else if (state.submitStatus === 'loading') {
      els.btnSubmit.disabled = true;
      els.btnSubmit.textContent = 'Mengirim...';
    } else if (state.submitStatus === 'error') {
      els.btnSubmit.disabled = !state.consentResearch;
      els.btnSubmit.textContent = 'Coba Kirim Lagi';
    } else {
      els.btnSubmit.disabled = !state.consentResearch;
      els.btnSubmit.textContent = 'Kirim Data Penelitian';
      if (els.submissionStatus && els.submissionStatus.classList.contains('success') === false) {
        // biarkan kosong atau pesan sebelumnya
      }
    }

    if (els.submissionNote) {
      els.submissionNote.textContent = Submission.isConfigured()
        ? 'Data dikirim ke backend Google Sheets dan dikonfirmasi sebelum status sukses ditampilkan.'
        : 'Mode demo: endpoint belum dikonfigurasi. Data tidak benar-benar dikirim.';
    }
  }

  async function handleSubmitClick() {
    if (state.submitted || state.submitStatus === 'loading') return;
    if (!els.consentResearch || !els.consentResearch.checked) return;

    state.facilityName = els.facilityNameInput ? els.facilityNameInput.value.trim() : '';
    state.consentResearch = !!els.consentResearch.checked;
    state.consentContact = !!(els.consentContact && els.consentContact.checked);
    state.whatsapp = state.consentContact && els.whatsappInput ? els.whatsappInput.value.trim() : '';
    saveState();

    state.submitStatus = 'loading';
    els.submissionStatus.className = 'submission-status loading';
    els.submissionStatus.textContent = 'Mengirim data ke server...';
    updateSubmissionUI();

    var responseId = Submission.generateResponseId();
    var payload = Submission.buildPayload(state, responseId);

    var result = await Submission.send(payload);

    if (result && result.ok) {
      state.submitted = true;
      state.responseId = result.response_id || responseId;
      state.submitStatus = 'success';
      saveState();
      updateSubmissionUI();
      if (result.demo) {
        els.submissionStatus.textContent =
          'Mode demo: data diterima secara lokal (ID: ' + state.responseId + ').';
      } else {
        els.submissionStatus.textContent =
          'Data berhasil dikirim dan dikonfirmasi server (ID: ' + state.responseId + ').';
      }
      showToast('Data penelitian terkirim.');
    } else {
      state.submitStatus = 'error';
      els.submissionStatus.className = 'submission-status error';
      els.submissionStatus.textContent =
        'Gagal mengirim: ' + ((result && result.error) || 'Terjadi kesalahan tidak diketahui.') +
        ' Data Anda tetap tersimpan di browser.';
      updateSubmissionUI();
      showToast('Pengiriman gagal. Silakan coba lagi.', true);
    }
  }

  // --- Event Listeners ---
  document.querySelectorAll('[data-nav]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      showSection(this.dataset.nav);
    });
  });

  if (els.btnBack) els.btnBack.addEventListener('click', goBack);
  if (els.btnNext) els.btnNext.addEventListener('click', goNext);
  if (els.btnCopySummary) els.btnCopySummary.addEventListener('click', copySummary);
  if (els.btnDownloadSummary) els.btnDownloadSummary.addEventListener('click', downloadSummary);
  if (els.btnRestart) els.btnRestart.addEventListener('click', restartFlow);

  if (els.consentResearch) {
    els.consentResearch.addEventListener('change', function () {
      state.consentResearch = this.checked;
      saveState();
      updateSubmissionUI();
    });
  }

  if (els.consentContact) {
    els.consentContact.addEventListener('change', function () {
      state.consentContact = this.checked;
      if (!state.consentContact) {
        state.whatsapp = '';
        if (els.whatsappInput) els.whatsappInput.value = '';
      }
      if (els.whatsappInput) els.whatsappInput.disabled = !state.consentContact;
      saveState();
    });
  }

  if (els.facilityNameInput) {
    els.facilityNameInput.addEventListener('input', function () {
      state.facilityName = this.value;
      saveState();
    });
  }

  if (els.whatsappInput) {
    els.whatsappInput.addEventListener('input', function () {
      state.whatsapp = this.value;
      saveState();
    });
  }

  if (els.btnSubmit) els.btnSubmit.addEventListener('click', handleSubmitClick);

  // --- Inisialisasi ---
  loadState();
  renderAssistant();
  syncSubmissionForm();
  showSection('home');

  console.log('[KalibrasiCare] app.js Tahap 9 dimuat. Pengiriman nyata siap.');
});