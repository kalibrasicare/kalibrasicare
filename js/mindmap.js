// KalibrasiCare — mindmap.js
// Tahap 5: stub fungsional. Visual SVG & mobile lengkap dibuat di Tahap 6.

const MindMap = (function () {
  function render(container, state) {
    if (!container) return;

    var hasData =
      state.facility ||
      (state.instruments && state.instruments.length > 0) ||
      state.history ||
      (state.barriers && state.barriers.length > 0);

    if (!hasData) {
      container.innerHTML =
        '<div class="mindmap-empty">Belum ada pilihan. Peta akan muncul di sini.</div>';
      return;
    }

    var lines = [];
    if (state.facility) {
      var f = DATA.facilityOptions.find(function (x) { return x.id === state.facility; });
      if (f) lines.push('Fasilitas: ' + f.label);
    }
    if (state.instruments && state.instruments.length > 0) {
      var names = state.instruments
        .map(function (id) {
          var i = DATA.instrumentOptions.find(function (x) { return x.id === id; });
          return i ? i.label : null;
        })
        .filter(Boolean);
      if (names.length) lines.push('Instrumen: ' + names.join(', '));
    }
    if (state.history) {
      var h = DATA.historyOptions.find(function (x) { return x.id === state.history; });
      if (h) lines.push('Riwayat: ' + h.label);
    }
    if (state.barriers && state.barriers.length > 0) {
      var bs = state.barriers
        .map(function (id) {
          var b = DATA.barrierOptions.find(function (x) { return x.id === id; });
          return b ? b.label : null;
        })
        .filter(Boolean);
      if (bs.length) lines.push('Hambatan: ' + bs.join(', '));
    }

    container.innerHTML =
      '<div class="mindmap-empty"><strong>Peta sementara (Tahap 5):</strong><br>' +
      lines.join('<br>') +
      '</div>';
  }

  return { render: render };
})();