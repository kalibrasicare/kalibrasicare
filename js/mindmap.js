// KalibrasiCare â€” mindmap.js
// Tahap 10.1: 5 cabang diperbarui sesuai 6 tahap asisten.
// Menggunakan SVG bercabang di desktop dan <details> vertikal di mobile.

const MindMap = (function () {
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var lastContainer = null;
  var lastState = null;
  var resizeTimer = null;

  function isMobile() {
    return window.matchMedia('(max-width: 959px)').matches;
  }

  function findOption(list, id) {
    if (!list || !id) return null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function collectBranches(state) {
    var branches = [];
    var note = (state.note || '').trim();

    // Cabang 1: Profil
    var profileChildren = [];
    if (state.facility) {
      var f = findOption(DATA.facilityOptions, state.facility);
      if (f) profileChildren.push({ key: 'f-' + f.id, label: f.label });
    }
    if (state.role) {
      var r = findOption(DATA.roleOptions, state.role);
      if (r) profileChildren.push({ key: 'r-' + r.id, label: r.label });
    }
    if (state.location) {
      var l = findOption(DATA.locationOptions, state.location);
      if (l) profileChildren.push({ key: 'l-' + l.id, label: l.label });
    }
    if (profileChildren.length) {
      branches.push({
        key: 'profile',
        label: 'Profil',
        colorClass: 'navy',
        children: profileChildren
      });
    }

    // Cabang 2: Instrumen & Penggunaan
    var instChildren = [];
    if (state.instruments && state.instruments.length > 0) {
      state.instruments.forEach(function (id) {
        var item = findOption(DATA.instrumentOptions, id);
        if (!item) return;
        var label = item.label;
        if (id === 'other' && note) label = 'Lainnya: ' + note;
        instChildren.push({ key: 'inst-' + id, label: label });
      });
      if (state.count) {
        var c = findOption(DATA.countOptions, state.count);
        if (c) instChildren.push({ key: 'count-' + c.id, label: 'Jumlah: ' + c.label });
      }
      if (state.frequency) {
        var fr = findOption(DATA.frequencyOptions, state.frequency);
        if (fr) instChildren.push({ key: 'freq-' + fr.id, label: 'Frekuensi: ' + fr.label });
      }
    }
    if (instChildren.length) {
      branches.push({
        key: 'instruments',
        label: 'Instrumen',
        colorClass: 'teal',
        children: instChildren
      });
    }

    // Cabang 3: Riwayat & Dokumen
    var histChildren = [];
    if (state.history) {
      var h = findOption(DATA.historyOptions, state.history);
      if (h) histChildren.push({ key: 'h-' + h.id, label: 'Riwayat: ' + h.label });
    }
    if (state.documents) {
      var d = findOption(DATA.documentOptions, state.documents);
      if (d) histChildren.push({ key: 'd-' + d.id, label: 'Dokumen: ' + d.label });
    }
    if (state.schedule) {
      var sc = findOption(DATA.scheduleOptions, state.schedule);
      if (sc) histChildren.push({ key: 'sc-' + sc.id, label: 'Jadwal: ' + sc.label });
    }
    if (histChildren.length) {
      branches.push({
        key: 'history',
        label: 'Riwayat & Dokumen',
        colorClass: 'amber',
        children: histChildren
      });
    }

    // Cabang 4: Hambatan & Kebutuhan
    var barChildren = [];
    if (state.barriers && state.barriers.length > 0) {
      state.barriers.forEach(function (id) {
        var b = findOption(DATA.barrierOptions, id);
        if (!b) return;
        var label = b.label;
        if (id === 'other' && note) label = 'Lainnya: ' + note;
        barChildren.push({ key: 'barrier-' + id, label: label });
      });
    }
    if (state.needs && state.needs.length > 0) {
      state.needs.forEach(function (id) {
        var n = findOption(DATA.needOptions, id);
        if (!n) return;
        barChildren.push({ key: 'need-' + id, label: 'Butuh: ' + n.label });
      });
    }
    if (barChildren.length) {
      branches.push({
        key: 'barriers',
        label: 'Hambatan & Kebutuhan',
        colorClass: 'green',
        children: barChildren
      });
    }

    // Cabang 5: Hasil & Tindak Lanjut (muncul bila alur inti terisi)
    if (
      state.facility &&
      state.instruments && state.instruments.length > 0 &&
      state.history &&
      state.barriers && state.barriers.length > 0
    ) {
      var resultChildren = [];
      if (state.followUp) {
        var fu = findOption(DATA.followUpOptions, state.followUp);
        if (fu) resultChildren.push({ key: 'fu-' + fu.id, label: 'Tindak lanjut: ' + fu.label });
      } else {
        resultChildren.push({ key: 'ready', label: 'Ringkasan & rekomendasi siap' });
      }
      branches.push({
        key: 'result',
        label: 'Hasil Awal',
        colorClass: 'teal',
        children: resultChildren
      });
    }

    return branches;
  }

  function createNode(label, className, x, y) {
    var el = document.createElement('div');
    el.className = 'mm-node ' + className;
    el.textContent = label;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.title = label;
    return el;
  }

  function createCurve(svg, x1, y1, x2, y2) {
    var path = document.createElementNS(SVG_NS, 'path');
    var midX = (x1 + x2) / 2;
    var d = 'M ' + x1 + ' ' + y1 +
            ' C ' + midX + ' ' + y1 + ', ' + midX + ' ' + y2 + ', ' + x2 + ' ' + y2;
    path.setAttribute('d', d);
    path.setAttribute('class', 'mm-line');
    svg.appendChild(path);
  }

  function renderDesktop(container, state, branches) {
    container.innerHTML = '';

    var wrapper = document.createElement('div');
    wrapper.className = 'mm-desktop';

    var width = container.clientWidth || 520;
    if (width < 360) width = 360;

    var paddingY = 24;
    var childRowH = 36;
    var childGap = 6;
    var branchGap = 22;

    var rootX = 82;
    var childX = width - 92;
    var branchX = Math.round(rootX + (childX - rootX) * 0.44);

    var layout = [];
    var totalBranchesHeight = 0;

    branches.forEach(function (branch, idx) {
      var n = Math.max(branch.children.length, 1);
      var blockH = n * childRowH + (n - 1) * childGap;
      layout.push({ branch: branch, n: branch.children.length, blockH: blockH });
      totalBranchesHeight += blockH;
      if (idx < branches.length - 1) totalBranchesHeight += branchGap;
    });

    var totalHeight = Math.max(paddingY * 2 + totalBranchesHeight, 180);
    wrapper.style.height = totalHeight + 'px';

    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'mm-svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', totalHeight);
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + totalHeight);
    svg.setAttribute('aria-hidden', 'true');
    wrapper.appendChild(svg);

    var rootY = totalHeight / 2;

    var rootNode = createNode('Kebutuhan Kalibrasi', 'mm-root', rootX, rootY);
    wrapper.appendChild(rootNode);

    var cursorY = paddingY;

    layout.forEach(function (item) {
      var branch = item.branch;
      var n = item.n;
      var childYs = [];

      if (n <= 1) {
        childYs.push(cursorY + item.blockH / 2);
      } else {
        for (var i = 0; i < n; i++) {
          childYs.push(cursorY + childRowH / 2 + i * (childRowH + childGap));
        }
      }

      var branchY = n <= 1
        ? cursorY + item.blockH / 2
        : (childYs[0] + childYs[childYs.length - 1]) / 2;

      createCurve(svg, rootX, rootY, branchX, branchY);

      var branchNode = createNode(branch.label, 'mm-branch ' + branch.colorClass, branchX, branchY);
      wrapper.appendChild(branchNode);

      branch.children.forEach(function (child, cIdx) {
        var cy = childYs[cIdx];
        createCurve(svg, branchX, branchY, childX, cy);
        var childNode = createNode(child.label, 'mm-child ' + branch.colorClass, childX, cy);
        wrapper.appendChild(childNode);
      });

      cursorY += item.blockH + branchGap;
    });

    container.appendChild(wrapper);
  }

  function renderMobile(container, state, branches) {
    container.innerHTML = '';

    var wrapper = document.createElement('div');
    wrapper.className = 'mm-mobile';

    var root = document.createElement('div');
    root.className = 'mm-mobile-root';
    root.innerHTML =
      '<span class="mm-mobile-root-title">Kebutuhan Kalibrasi Alat Kesehatan</span>' +
      '<span class="mm-mobile-root-meta">' + branches.length + ' cabang aktif</span>';
    wrapper.appendChild(root);

    branches.forEach(function (branch) {
      var details = document.createElement('details');
      details.className = 'mm-mobile-branch ' + branch.colorClass;
      details.open = true;

      var summary = document.createElement('summary');
      summary.className = 'mm-mobile-branch-summary';

      var left = document.createElement('span');
      left.className = 'mm-mobile-branch-left';

      var dot = document.createElement('span');
      dot.className = 'mm-mobile-branch-dot';
      left.appendChild(dot);

      var title = document.createElement('span');
      title.className = 'mm-mobile-branch-title';
      title.textContent = branch.label;
      left.appendChild(title);

      var count = document.createElement('span');
      count.className = 'mm-mobile-branch-count';
      count.textContent = String(branch.children.length);

      summary.appendChild(left);
      summary.appendChild(count);
      details.appendChild(summary);

      var childrenWrap = document.createElement('div');
      childrenWrap.className = 'mm-mobile-children';

      branch.children.forEach(function (child) {
        var pill = document.createElement('span');
        pill.className = 'mm-mobile-child';
        pill.textContent = child.label;
        childrenWrap.appendChild(pill);
      });

      details.appendChild(childrenWrap);
      wrapper.appendChild(details);
    });

    container.appendChild(wrapper);
  }

  function render(container, state) {
    if (!container) return;
    lastContainer = container;
    lastState = state;

    var branches = collectBranches(state);

    if (branches.length === 0) {
      container.innerHTML =
        '<div class="mindmap-empty">' +
        '<span class="mindmap-empty-dot" aria-hidden="true"></span>' +
        'Belum ada pilihan. Peta kebutuhan Anda akan tumbuh di sini.' +
        '</div>';
      return;
    }

    if (isMobile()) {
      renderMobile(container, state, branches);
    } else {
      renderDesktop(container, state, branches);
    }

    var hint = document.querySelector('.mindmap-hint');
    if (hint) {
      hint.textContent = branches.length + ' cabang terbentuk';
    }
  }

  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (lastContainer && lastState && document.body.contains(lastContainer)) {
        if (lastContainer.offsetParent !== null) {
          render(lastContainer, lastState);
        }
      }
    }, 200);
  });

  return { render: render };
})();
