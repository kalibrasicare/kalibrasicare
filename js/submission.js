// KalibrasiCare Ã¢â‚¬â€ submission.js
// Tahap 9: pengiriman data ke Google Apps Script Web App (/exec).

const Submission = (function () {
  var ENDPOINT_URL = 'https://script.google.com/macros/s/AKfycbxZLGHSE_gFJwK_ZmCvysUWy4zkKIe9Ir42DdUBx2zvLoHAbNJAA1yh-mbIrB0QU_-d/exec';
  var CONSENT_VERSION = 'v1.0-2024';
  var TIMEOUT_MS = 15000;

  function isConfigured() {
    return !!(ENDPOINT_URL && ENDPOINT_URL.trim() !== '');
  }

  function generateResponseId() {
    return 'KC-' + Date.now().toString(36) + '-' +
      Math.random().toString(36).slice(2, 8);
  }

  function buildPayload(state, responseId) {
    var hasOther =
      (state.instruments && state.instruments.indexOf('other') >= 0) ||
      (state.barriers && state.barriers.indexOf('other') >= 0);

    return {
      response_id: responseId,
      timestamp: new Date().toISOString(),
      facility_type: state.facility || '',
      instruments: state.instruments || [],
      calibration_history: state.history || '',
      barriers: state.barriers || [],
      optional_note: hasOther ? (state.note || '') : '',
      facility_name_optional: state.facilityName || '',
      consent_research: state.consentResearch === true,
      consent_contact: state.consentContact === true,
      whatsapp: state.consentContact === true ? (state.whatsapp || '') : '',
      consent_version: CONSENT_VERSION,
      source_version: '1.0.0'
    };
  }

  function send(payload) {
    if (!isConfigured()) {
      return new Promise(function (resolve) {
        setTimeout(function () {
          console.info('[KalibrasiCare][Demo] Payload (tidak dikirim):', payload);
          resolve({ ok: true, demo: true, response_id: payload.response_id });
        }, 600);
      });
    }

    var controller = new AbortController();
    var timeoutId = setTimeout(function () { controller.abort(); }, TIMEOUT_MS);

    return fetch(ENDPOINT_URL, {
      method: 'POST',
      mode: 'cors',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: controller.signal
    }).then(function (response) {
      clearTimeout(timeoutId);
      if (!response.ok) {
        return { ok: false, error: 'Server merespons dengan status HTTP ' + response.status + '.' };
      }
      return response.json().then(function (data) {
        if (!data || data.ok !== true) {
          return { ok: false, error: (data && data.error) || 'Respons server tidak valid.' };
        }
        return { ok: true, response_id: data.response_id || payload.response_id };
      }).catch(function () {
        return { ok: false, error: 'Respons server bukan JSON yang valid.' };
      });
    }).catch(function (err) {
      clearTimeout(timeoutId);
      var msg = 'Gagal terhubung ke server.';
      if (err && err.name === 'AbortError') {
        msg = 'Waktu permintaan habis (timeout). Periksa koneksi Anda.';
      }
      console.error('[KalibrasiCare] Submit error:', err);
      return { ok: false, error: msg };
    });
  }

  return {
    send: send,
    buildPayload: buildPayload,
    generateResponseId: generateResponseId,
    isConfigured: isConfigured
  };
})();