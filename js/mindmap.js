// KalibrasiCare — mindmap.js
// Tahap 6: Dynamic Mind Map (SVG bercabang di desktop, expandable vertikal di mobile)

const MindMap = (function () {
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var lastContainer = null;
  var lastState = null;
  var resizeTimer = null;

  function isMobile() {
    return window.matchMedia('(max-width: 767px)').matches;
  }

  function findOption(list, id) {
    if (!list) return null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function collectBranches(state) {
    var branches = [];
    var note = (state.note || '').trim();

    if (state.facility) {
      var f = findOption(DATA.facilityOptions, state.facility);
      if (f) {
        branches.push({
          key: 'facility',
          label: 'Fasilitas',
          colorClass: 'navy',
          children: [{ key: 'facility-' + f.id, label: f.label }]
        });
      }
    }

    if (state.instruments && state.instruments.length > 0) {
      var instChildren = [];
      state.instruments.forEach(function (id) {
        var item = findOption(DATA.instrumentOptions, id);
        if (!item) return;
        var label = item.label;
        if (id === 'other' && note) label = 'Lainnya (' + note + ')';
        instChildren.push({ key: 'inst-' + id, label: label });
      });
      if (instChildren.length) {
        branches.push({
          key: 'instruments',
          label: 'Instrumen',
          colorClass: 'teal',
          children: instChildren
        });
      }
    }

    if (state.history) {
      var h = findOption(DATA.historyOptions, state.history);
      if (h) {
        branches.push({
          key: 'history',
          label: 'Riwayat',
          colorClass: 'amber',
          children: [{ key: 'history-' + h.id, label: h.label }]
        });
      }
    }

    if (state.barriers && state.barriers.length > 0) {
      var barChildren = [];
      state.barriers.forEach(function (id) {
        var b = findOption(DATA.barrierOptions, id);
        if (!b) return;
        var label = b.label;
        if (id === 'other' && note) label = 'Lainnya (' + note + ')';
        barChildren.push({ key: 'barrier-' + id, label: label });
      });
      if (barChildren.length) {
        branches.push({
          key: 'barriers',
          label: 'Hambatan',
          colorClass: 'green',
          children: barChildren
        });
      }
    }

    if (
      state.facility &&
      state.instruments && state.instruments.length > 0 &&
      state.history &&
      state.barriers && state.barriers.length > 0
    ) {
      branches.push({
        key: 'result',
        label: 'Hasil Awal',
        colorClass: 'teal',
        children: [{ key: 'result-ready', label: 'Ringkasan & rekomendasi siap' }]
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
    var branchGap = 24;

    var rootX = 82;
    var childX = width - 90;
    var branchX = Math.round(rootX + (childX - rootX) * 0.44);

    // Hitung tinggi blok tiap cabang agar tidak bertumpuk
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

    // Root node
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

      // Garis root -> cabang
      createCurve(svg, rootX, rootY, branchX, branchY);

      // Node cabang
      var branchNode = createNode(branch.label, 'mm-branch ' + branch.colorClass, branchX, branchY);
      wrapper.appendChild(branchNode);

      // Garis cabang -> anak & node anak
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

  // Responsif saat ukuran jendela berubah (debounced)
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (lastContainer && lastState && document.body.contains(lastContainer)) {
        // Hanya render ulang jika container terlihat (tidak display:none)
        if (lastContainer.offsetParent !== null) {
          render(lastContainer, lastState);
        }
      }
    }, 200);
  });

  return { render: render };
})();