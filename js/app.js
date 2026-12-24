// KalibrasiCare â€” app.js
// Tahap 10.1: 6 tahap pertanyaan kondisional, feedback kontekstual setiap klik,
// hasil terstruktur, dan tetap mempertahankan ID, navigasi, salin/unduh, serta submission.

document.addEventListener('DOMContentLoaded', function () {
  var STORAGE_KEY = 'kalibrasicare_state_v2';

  var state = {
    currentStepId: 'facility',
    facility: null,
    role: null,
    location: null,
    instruments: [],
    count: null,
    frequency: null,
    history: null,
    documents: null,
    schedule: null,
    barriers: [],
    needs: [],
    followUp: null,
    note: '',
    facilityName: '',
    whatsapp: '',
    consentResearch: false,
    consentContact: false,
    responseId: null,
    submitted: false,
    submitStatus: 'idle'
  };

  var lastFeedback = null;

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

      var keys = [
        'currentStepId', 'facility', 'role', 'location', 'count', 'frequency',
        'history', 'documents', 'schedule', 'followUp', 'note', 'facilityName',
        'whatsapp', 'responseId'
      ];
      keys.forEach(function (k) {
        if (parsed[k] !== undefined) state[k] = parsed[k];
      });
      if (Array.isArray(parsed.instruments)) state.instruments = parsed.instruments;
      if (Array.isArray(parsed.barriers)) state.barriers = parsed.barriers;
      if (Array.isArray(parsed.needs)) state.needs = parsed.needs;
      if (typeof parsed.consentResearch === 'boolean') state.consentResearch = parsed.consentResearch;
      if (typeof parsed.consentContact === 'boolean') state.consentContact = parsed.consentContact;
      if (typeof parsed.submitted === 'boolean') state.submitted = parsed.submitted;

      state.submitStatus = 'idle';

      // Pastikan currentStepId valid terhadap langkah aktif
      var active = getActiveSteps(state);
      var found = active.some(function (s) { return s.id === state.currentStepId; });
      if (!found && active.length) state.currentStepId = active[0].id;
    } catch (e) {
      console.warn('[KalibrasiCare] Gagal memuat draft:', e);
    }
  }

  function clearState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}

    state.currentStepId = 'facility';
    state.facility = null;
    state.role = null;
    state.location = null;
    state.instruments = [];
    state.count = null;
    state.frequency = null;
    state.history = null;
    state.documents = null;
    state.schedule = null;
    state.barriers = [];
    state.needs = [];
    state.followUp = null;
    state.note = '';
    state.facilityName = '';
    state.whatsapp = '';
    state.consentResearch = false;
    state.consentContact = false;
    state.responseId = null;
    state.submitted = false;
    state.submitStatus = 'idle';
    lastFeedback = null;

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

  function getCurrentIndex(activeSteps) {
    for (var i = 0; i < activeSteps.length; i++) {
      if (activeSteps[i].id === state.currentStepId) return i;
    }
    return 0;
  }

  function updateProgress(activeSteps, idx) {
    var total = activeSteps.length;
    var current = idx + 1;
    var pct = (current / total) * 100;
    if (els.progressFill) els.progressFill.style.width = pct + '%';
    if (els.progressLabel) {
      var stage = activeSteps[idx] ? activeSteps[idx].stage : '';
      els.progressLabel.textContent = 'Langkah ' + current + ' dari ' + total + (stage ? ' â€¢ ' + stage : '');
    }
  }

  function createChoiceButton(step, opt) {
    var isMulti = step.type === 'multi';
    var isSelected = false;

    if (isMulti) {
      var arr = state[step.id] || [];
      isSelected = arr.indexOf(opt.id) >= 0;
    } else {
      isSelected = state[step.id] === opt.id;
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
      var arr = state[step.id] ? state[step.id].slice() : [];

      if (step.exclusiveId && opt.id === step.exclusiveId) {
        arr = arr.indexOf(opt.id) >= 0 ? [] : [opt.id];
      } else if (opt.id === 'none') {
        arr = arr.indexOf('none') >= 0 ? [] : ['none'];
      } else {
        if (step.exclusiveId) {
          arr = arr.filter(function (x) { return x !== step.exclusiveId; });
        }
        arr = arr.filter(function (x) { return x !== 'none'; });
        var idx = arr.indexOf(opt.id);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(opt.id);
      }

      state[step.id] = arr;
    } else {
      state[step.id] = (state[step.id] === opt.id) ? null : opt.id;

      // Aturan kondisional: jika riwayat diubah menjadi 'never', kosongkan dokumen
      if (step.id === 'history' && opt.id === 'never') {
        state.documents = null;
      }
    }

    lastFeedback = opt.info || step.info || null;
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
      list.className = 'choice-list two-col';
      options.forEach(function (opt) {
        list.appendChild(createChoiceButton(step, opt));
      });
      area.appendChild(list);
    }

    // Info kontekstual: tampilkan feedback terakhir bila ada, atau info tahap
    var infoText = lastFeedback || step.info;
    if (infoText) {
      var info = document.createElement('div');
      info.className = 'info-box';
      info.textContent = infoText;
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

  function canProceed(step) {
    if (!step) return false;
    if (step.type === 'multi') {
      return !!(state[step.id] && state[step.id].length > 0);
    }
    return !!state[step.id];
  }

  function renderAssistant() {
    var activeSteps = getActiveSteps(state);
    if (!activeSteps.length) return;

    var idx = getCurrentIndex(activeSteps);
    if (idx < 0 || idx >= activeSteps.length) idx = 0;
    state.currentStepId = activeSteps[idx].id;

    updateProgress(activeSteps, idx);

    var step = activeSteps[idx];
    renderQuestion(step);

    if (els.btnBack) els.btnBack.disabled = idx === 0;
    if (els.btnNext) {
      els.btnNext.disabled = !canProceed(step);
      els.btnNext.textContent = idx >= activeSteps.length - 1 ? 'Lihat Hasil' : 'Lanjut';
    }

    if (typeof MindMap !== 'undefined' && MindMap.render) {
      MindMap.render(els.mindmapWrapper, state);
    }
  }

  function goNext() {
    var activeSteps = getActiveSteps(state);
    var idx = getCurrentIndex(activeSteps);
    var step = activeSteps[idx];
    if (!canProceed(step)) return;

    lastFeedback = null;
    if (idx < activeSteps.length - 1) {
      state.currentStepId = activeSteps[idx + 1].id;
      saveState();
      renderAssistant();
    } else {
      saveState();
      showSection('result');
    }
  }

  function goBack() {
    var activeSteps = getActiveSteps(state);
    var idx = getCurrentIndex(activeSteps);
    lastFeedback = null;

    if (idx > 0) {
      state.currentStepId = activeSteps[idx - 1].id;
      saveState();
      renderAssistant();
    } else {
      showSection('home');
    }
  }

  // --- Result Page terstruktur ---

  function makeTag(text) {
    return '<span class="result-tag">' + escapeHtml(text) + '</span>';
  }

  function renderResult() {
    if (!els.resultGrid) return;
    els.resultGrid.innerHTML = '';

    var hasCore = !!(state.facility && state.instruments.length > 0 && state.history && state.barriers.length > 0);
    var readinessLabel = hasCore ? 'Profil Awal Lengkap' : 'Perlu Melengkapi Data';
    var readinessNote = hasCore
      ? 'Ringkasan awal Anda sudah cukup untuk dijadikan bahan konsultasi. Kesesuaian ruang lingkup tetap dikonfirmasi ke penyedia.'
      : 'Lengkapi pilihan di halaman Asisten agar rekomendasi lebih spesifik.';

    var summaryCard = document.createElement('div');
    summaryCard.className = 'result-card full';
    summaryCard.innerHTML =
      '<h3>Kesiapan Ringkasan</h3>' +
      '<span class="badge">' + readinessLabel + '</span>' +
      '<p style="margin-top:8px;color:var(--muted);font-size:14px;">' + escapeHtml(readinessNote) + '</p>';
    els.resultGrid.appendChild(summaryCard);

    // 1. Profil Fasilitas
    var profileTags = [];
    if (state.facility) profileTags.push(makeTag(getLabel('facilityOptions', state.facility)));
    if (state.role) profileTags.push(makeTag(getLabel('roleOptions', state.role)));
    if (state.location) profileTags.push(makeTag(getLabel('locationOptions', state.location)));
    if (profileTags.length) {
      var c1 = document.createElement('div');
      c1.className = 'result-card';
      c1.innerHTML = '<h3>Profil Fasilitas</h3><div class="result-tags">' + profileTags.join('') + '</div>';
      els.resultGrid.appendChild(c1);
    }

    // 2. Instrumen & Penggunaan
    var instText = getInstrumentsText(state, true);
    var instTags = [];
    if (instText) {
      instText.split(',').forEach(function (t) {
        var clean = t.trim();
        if (clean) instTags.push(makeTag(clean));
      });
    }
    if (state.count) instTags.push(makeTag('Jumlah: ' + getLabel('countOptions', state.count)));
    if (state.frequency) instTags.push(makeTag('Penggunaan: ' + getLabel('frequencyOptions', state.frequency)));
    if (instTags.length) {
      var c2 = document.createElement('div');
      c2.className = 'result-card';
      c2.innerHTML =
        '<h3>Instrumen & Penggunaan</h3>' +
        '<div class="result-tags">' + instTags.join('') + '</div>' +
        '<p style="margin-top:10px;font-size:12px;color:var(--muted);">' +
        'Status ruang lingkup tiap instrumen perlu dikonfirmasi berdasarkan spesifikasi alat, parameter pengukuran, metode, dan laboratorium yang relevan.' +
        '</p>';
      els.resultGrid.appendChild(c2);
    }

    // 3. Riwayat, Dokumen & Jadwal
    var histTags = [];
    if (state.history) histTags.push(makeTag('Riwayat: ' + getLabel('historyOptions', state.history)));
    if (state.documents) histTags.push(makeTag('Dokumen: ' + getLabel('documentOptions', state.documents)));
    if (state.schedule) histTags.push(makeTag('Jadwal: ' + getLabel('scheduleOptions', state.schedule)));
    if (histTags.length) {
      var c3 = document.createElement('div');
      c3.className = 'result-card';
      c3.innerHTML = '<h3>Riwayat, Dokumen & Jadwal</h3><div class="result-tags">' + histTags.join('') + '</div>';
      els.resultGrid.appendChild(c3);
    }

    // 4. Hambatan & Kebutuhan
    var barTags = [];
    var barriersText = getBarriersText(state, true);
    if (barriersText) {
      barriersText.split(',').forEach(function (t) {
        var clean = t.trim();
        if (clean) barTags.push(makeTag(clean));
      });
    }
    if (barTags.length) {
      var c4 = document.createElement('div');
      c4.className = 'result-card';
      c4.innerHTML = '<h3>Hambatan</h3><div class="result-tags">' + barTags.join('') + '</div>';
      els.resultGrid.appendChild(c4);
    }

    var needsText = getNeedsText(state);
    if (needsText) {
      var c5 = document.createElement('div');
      c5.className = 'result-card';
      var needTags = needsText.split(',').map(function (t) {
        return makeTag(t.trim());
      }).filter(function (x) { return x; });
      c5.innerHTML = '<h3>Kebutuhan Informasi</h3><div class="result-tags">' + needTags.join('') + '</div>';
      els.resultGrid.appendChild(c5);
    }

    if (state.followUp) {
      var cFu = document.createElement('div');
      cFu.className = 'result-card';
      cFu.innerHTML =
        '<h3>Tindak Lanjut</h3>' +
        '<div class="result-tags">' + makeTag(getLabel('followUpOptions', state.followUp)) + '</div>';
      els.resultGrid.appendChild(cFu);
    }

    // 5. Checklist Persiapan (full)
    var checklist = buildPreparationChecklist(state);
    var cList = document.createElement('div');
    cList.className = 'result-card full';
    cList.innerHTML =
      '<h3>Yang Perlu Dipersiapkan</h3>' +
      '<ul class="recommendation-list">' +
      checklist.map(function (item) { return '<li>' + escapeHtml(item) + '</li>'; }).join('') +
      '</ul>';
    els.resultGrid.appendChild(cList);

    // 6. Rekomendasi & Langkah Berikutnya (full)
    var recs = buildRecommendations(state);
    var cRec = document.createElement('div');
    cRec.className = 'result-card full';
    cRec.innerHTML =
      '<h3>Rekomendasi Awal & Langkah Berikutnya</h3>' +
      '<ul class="recommendation-list">' +
      recs.map(function (r) { return '<li>' + escapeHtml(r) + '</li>'; }).join('') +
      '</ul>';
    els.resultGrid.appendChild(cRec);

    syncSubmissionForm();
  }

  function buildSummaryText() {
    var lines = [];
    lines.push('KALIBRASICARE â€” RINGKASAN KEBUTUHAN AWAL KALIBRASI');
    lines.push('==================================================');
    lines.push('');

    lines.push('PROFIL FASILITAS:');
    lines.push('- Jenis Fasilitas: ' + (state.facility ? getLabel('facilityOptions', state.facility) : '-'));
    lines.push('- Posisi: ' + (state.role ? getLabel('roleOptions', state.role) : '-'));
    lines.push('- Wilayah: ' + (state.location ? getLabel('locationOptions', state.location) : '-'));

    lines.push('');
    lines.push('INSTRUMEN & PENGGUNAAN:');
    lines.push('- Instrumen: ' + (getInstrumentsText(state, true) || '-'));
    lines.push('- Kisaran Jumlah: ' + (state.count ? getLabel('countOptions', state.count) : '-'));
    lines.push('- Frekuensi Penggunaan: ' + (state.frequency ? getLabel('frequencyOptions', state.frequency) : '-'));

    lines.push('');
    lines.push('RIWAYAT, DOKUMEN & JADWAL:');
    lines.push('- Riwayat Kalibrasi: ' + (state.history ? getLabel('historyOptions', state.history) : '-'));
    lines.push('- Ketersediaan Dokumen: ' + (state.documents ? getLabel('documentOptions', state.documents) : '-'));
    lines.push('- Pengelolaan Jadwal: ' + (state.schedule ? getLabel('scheduleOptions', state.schedule) : '-'));

    lines.push('');
    lines.push('HAMBATAN & KEBUTUHAN:');
    lines.push('- Hambatan: ' + (getBarriersText(state, true) || '-'));
    lines.push('- Kebutuhan Informasi: ' + (getNeedsText(state) || '-'));
    lines.push('- Tindak Lanjut: ' + (state.followUp ? getLabel('followUpOptions', state.followUp) : '-'));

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

  // --- Submission ---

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
      els.submissionStatus.innerHTML =
        '<strong>Terima kasih.</strong> Jawaban Anda telah tersimpan' +
        (state.responseId ? ' (ID: ' + escapeHtml(state.responseId) + ')' : '') +
        '.<div class="status-sub">KalibrasiCare adalah inisiatif independen FEB Universitas Andalas — bukan layanan resmi IDSurvey atau SUCOFINDO.</div>';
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
        els.submissionStatus.innerHTML =
          '<strong>Terima kasih.</strong> Mode demo: data diterima secara lokal (ID: ' + escapeHtml(state.responseId) + ').' +
          '<div class="status-sub">KalibrasiCare bukan layanan resmi IDSurvey atau SUCOFINDO.</div>';
      }
      showToast('Terima kasih. Data penelitian terkirim.');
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

  // --- Events ---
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

  // --- Init ---
  loadState();
  renderAssistant();
  syncSubmissionForm();
  showSection('home');

  console.log('[KalibrasiCare] app.js Tahap 10.1 dimuat. Asisten 6 tahap & hasil terstruktur siap.');
});