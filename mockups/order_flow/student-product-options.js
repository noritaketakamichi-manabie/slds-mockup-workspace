(function () {
  'use strict';

  var card = document.getElementById('student-products');
  if (!card) return;
  var grid = card.querySelector('.product-grid');
  if (!grid) return;
  var parents = Array.prototype.slice.call(grid.querySelectorAll(':scope > .student-product'));
  var mode = new URLSearchParams(window.location.search).get('products');
  mode = mode === 'course' || mode === 'collapsible' ? mode : 'product';
  var expanded = {};
  var groupStateUpdaters = {};

  function field(article, label) {
    var dts = article.querySelectorAll('dl > dt');
    for (var i = 0; i < dts.length; i += 1) {
      if (dts[i].textContent.trim() === label) {
        var dd = dts[i].nextElementSibling;
        return dd ? dd.innerHTML.trim() : '';
      }
    }
    return '';
  }

  function statusHTML(node) {
    var status = node && node.querySelector('.order-status');
    return status ? status.outerHTML : '';
  }

  function childName(child) {
    var copy = child.cloneNode(true);
    Array.prototype.forEach.call(copy.querySelectorAll('.order-status'), function (node) { node.remove(); });
    return copy.textContent.replace(/\s+/g, ' ').replace(/^付随教材：\s*/, '').replace(/\s*[（(][^）)]*[）)]\s*$/, '').trim();
  }

  function childStatus(child) {
    var existing = statusHTML(child);
    if (existing) return existing;
    var text = child.textContent.replace(/\s+/g, ' ').trim();
    var match = text.match(/[（(]([^）)]+)[）)]\s*$/);
    return match ? '<span class="order-status status-planned">' + escapeHTML(match[1]) + '</span>' : '';
  }

  function renderProductName(item) {
    return escapeHTML(item.name) + (item.note ? '<span class="spv-note">' + item.note.replace(/^<p[^>]*>|<\/p>$/gi, '') + '</span>' : '');
  }

  var data = parents.map(function (article, parentIndex) {
    var courseHTML = field(article, 'コース・クラス');
    var courseLines = courseHTML.split(/<br\s*\/?>/i).map(function (line) {
      return line.trim();
    }).filter(Boolean);
    return {
      id: String(parentIndex),
      article: article,
      name: (article.querySelector(':scope > strong') || article.querySelector('strong')).textContent.trim(),
      status: statusHTML(article),
      period: field(article, '受講期間'),
      courseHTML: courseHTML,
      courses: courseLines,
      discount: field(article, '割引適用期間'),
      note: (article.querySelector(':scope > p') || {}).outerHTML || '',
      children: Array.prototype.slice.call(article.querySelectorAll(':scope > .child-product')).map(function (child, childIndex) {
        return { id: parentIndex + '-' + childIndex, node: child, name: childName(child), status: childStatus(child) };
      })
    };
  });

  grid.hidden = true;
  var toolbar = document.createElement('div');
  toolbar.className = 'spv-toolbar';
  toolbar.setAttribute('aria-label', '生徒商品の表示方法');
  toolbar.innerHTML = '<span class="spv-toolbar__label">表示案</span>' +
    '<button type="button" class="spv-mode" data-products-mode="product" aria-pressed="false" aria-controls="student-products-table">A 商品ごとの一覧</button>' +
    '<button type="button" class="spv-mode" data-products-mode="course" aria-pressed="false" aria-controls="student-products-table">B コース別の一覧</button>' +
    '<button type="button" class="spv-mode" data-products-mode="collapsible" aria-pressed="false" aria-controls="student-products-table">C 商品ごとに折りたたみ</button>' +
    '<button type="button" class="spv-bulk" data-products-bulk="expand" aria-controls="student-products-table" hidden>すべて展開</button>' +
    '<button type="button" class="spv-bulk" data-products-bulk="collapse" aria-controls="student-products-table" hidden>すべて折りたたむ</button>' +
    '<span class="spv-toolbar__hint" aria-live="polite"></span>';
  var host = document.createElement('div');
  host.className = 'spv-host';
  host.id = 'student-products-table';
  var productFilterToolbar = card.querySelector('.order-list-head + .order-toolbar');
  (productFilterToolbar || grid).parentNode.insertBefore(toolbar, productFilterToolbar || grid);
  grid.parentNode.insertBefore(host, grid);

  function cell(content, className) {
    var td = document.createElement('td');
    if (className) td.className = className;
    td.innerHTML = content || '—';
    return td;
  }

  function header(table) {
    var thead = table.createTHead();
    var row = thead.insertRow();
    ['商品', '状態', '受講期間', 'コース・クラス', '割引・適用期間'].forEach(function (label) {
      var th = document.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      row.appendChild(th);
    });
  }

  function childRow(tbody, item, parentId) {
    var row = tbody.insertRow();
    row.className = 'spv-child-row';
    row.dataset.childId = item.id;
    row.dataset.parentId = parentId;
    row.appendChild(cell('<span class="spv-child-indent">付随</span> ' + escapeHTML(item.name), 'spv-product-cell spv-child-name'));
    row.appendChild(cell(item.status, 'spv-status-cell'));
    row.appendChild(cell('<span class="spv-muted">親商品に付随</span>'));
    row.appendChild(cell('<span class="spv-muted">—</span>'));
    row.appendChild(cell('<span class="spv-muted">—</span>'));
  }

  function escapeHTML(value) {
    var div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
  }

  function productTable() {
    var table = document.createElement('table');
    table.className = 'spv-table';
    table.innerHTML = '<caption>商品ごとの一覧：1商品を1行で表示し、コースはセル内にまとめて表示</caption>';
    header(table);
    var tbody = table.createTBody();
    data.forEach(function (item) {
      if (item.article.hidden) return;
      var row = tbody.insertRow();
      row.dataset.productId = item.id;
      row.className = 'spv-product-row';
      row.appendChild(cell(renderProductName(item), 'spv-product-cell'));
      row.appendChild(cell(item.status, 'spv-status-cell'));
      row.appendChild(cell(item.period));
      row.appendChild(cell(item.courseHTML));
      row.appendChild(cell(item.discount));
      item.children.forEach(function (child) { if (!child.node.hidden) childRow(tbody, child, item.id); });
    });
    return table;
  }

  function courseTable() {
    var table = document.createElement('table');
    table.className = 'spv-table';
    table.innerHTML = '<caption>コース別の一覧：1コースを1行で表示し、商品情報は行をまとめて表示</caption>';
    header(table);
    var tbody = table.createTBody();
    data.forEach(function (item) {
      if (item.article.hidden) return;
      var courses = item.courses.length ? item.courses : ['コース情報なし'];
      courses.forEach(function (course, index) {
        var row = tbody.insertRow();
        row.className = 'spv-product-row';
        if (index === 0) row.dataset.productId = item.id;
        if (index === 0) {
          [['name', item.name], ['status', item.status], ['period', item.period]].forEach(function (entry) {
            var td = cell(entry[0] === 'name' ? renderProductName(item) : entry[1], entry[0] === 'name' ? 'spv-product-cell' : (entry[0] === 'status' ? 'spv-status-cell' : ''));
            td.rowSpan = courses.length;
            row.appendChild(td);
          });
        }
        row.appendChild(cell(course));
        if (index === 0) {
          var discount = cell(item.discount);
          discount.rowSpan = courses.length;
          row.appendChild(discount);
        }
      });
      item.children.forEach(function (child) { if (!child.node.hidden) childRow(tbody, child, item.id); });
    });
    return table;
  }

  function collapsibleTable() {
    var table = document.createElement('table');
    table.className = 'spv-table spv-collapsible-table';
    table.innerHTML = '<caption>商品ごとに折りたたみ：商品情報と件数は常時表示、コース・付随商品は展開時に表示</caption>';
    header(table);
    data.forEach(function (item) {
      if (item.article.hidden) return;
      if (expanded[item.id] === undefined) expanded[item.id] = true;
      var tbody = table.createTBody();
      tbody.dataset.productId = item.id;
      var parent = tbody.insertRow();
      parent.className = 'spv-product-row spv-c-parent-row';
      parent.dataset.productId = item.id;
      var nameCell = document.createElement('td');
      nameCell.className = 'spv-product-cell';
      var toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'spv-c-toggle';
      toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6z"></path></svg>';
      toggle.setAttribute('aria-expanded', String(expanded[item.id]));
      nameCell.appendChild(toggle);
      nameCell.appendChild(document.createTextNode(' ' + item.name));
      if (item.note) {
        var note = document.createElement('span');
        note.className = 'spv-note';
        note.innerHTML = item.note.replace(/^<p[^>]*>|<\/p>$/gi, '');
        nameCell.appendChild(note);
      }
      parent.appendChild(nameCell);
      parent.appendChild(cell(item.status, 'spv-status-cell'));
      parent.appendChild(cell(item.period));
      var courseCell = document.createElement('td');
      parent.appendChild(courseCell);
      parent.appendChild(cell(item.discount));

      var courses = item.courses.length ? item.courses : ['コース情報なし'];
      var courseId = 'spv-courses-' + item.id;
      var courseDiv = document.createElement('div');
      courseDiv.id = courseId;
      courseDiv.className = 'spv-courses';
      courseDiv.innerHTML = courses.join('<br>');
      courseCell.appendChild(courseDiv);
      var detailRows = [];
      item.children.forEach(function (child) {
        if (child.node.hidden) return;
        var childRowItem = tbody.insertRow();
        childRowItem.dataset.childId = child.id;
        childRowItem.dataset.parentId = item.id;
        childRowItem.className = 'spv-child-row';
        childRowItem.id = 'spv-child-' + child.id;
        childRowItem.appendChild(cell('<span class="spv-child-indent">付随</span> ' + escapeHTML(child.name), 'spv-product-cell spv-child-name'));
        childRowItem.appendChild(cell(child.status, 'spv-status-cell'));
        childRowItem.appendChild(cell('<span class="spv-muted">親商品に付随</span>'));
        childRowItem.appendChild(cell('<span class="spv-muted">—</span>'));
        childRowItem.appendChild(cell('<span class="spv-muted">—</span>'));
        detailRows.push(childRowItem);
      });
      var childSummary = document.createElement('span');
      childSummary.className = 'spv-c-summary';
      childSummary.textContent = '付随商品' + detailRows.length + '件';
      nameCell.appendChild(childSummary);
      var summary = document.createElement('span');
      summary.className = 'spv-c-summary';
      summary.textContent = 'コース' + item.courses.length + '件（折りたたみ）';
      courseCell.appendChild(summary);
      var controls = [courseId].concat(detailRows.map(function (row) { return row.id; })).join(' ');
      toggle.setAttribute('aria-controls', controls);
      function updateState(open) {
        expanded[item.id] = open;
        courseDiv.hidden = !open;
        summary.hidden = open;
        detailRows.forEach(function (row) { row.hidden = !open; });
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', item.name + 'のコース・付随商品を' + (open ? '折りたたむ' : '表示する'));
      }
      groupStateUpdaters[item.id] = updateState;
      toggle.addEventListener('click', function () { updateState(!expanded[item.id]); });
      updateState(expanded[item.id]);
    });
    return table;
  }

  function render() {
    groupStateUpdaters = {};
    host.innerHTML = '';
    var wrap = document.createElement('div');
    wrap.className = 'spv-table-wrap';
    wrap.tabIndex = 0;
    wrap.setAttribute('aria-label', mode === 'course' ? 'コース別の生徒商品テーブル（横スクロール）' : mode === 'collapsible' ? '折りたたみ式の生徒商品テーブル（横スクロール）' : '商品ごとの生徒商品テーブル（横スクロール）');
    wrap.appendChild(mode === 'course' ? courseTable() : mode === 'collapsible' ? collapsibleTable() : productTable());
    host.appendChild(wrap);
    toolbar.querySelectorAll('.spv-mode').forEach(function (button) {
      var selected = button.dataset.productsMode === mode;
      button.setAttribute('aria-pressed', String(selected));
    });
    toolbar.querySelector('.spv-toolbar__hint').textContent = mode === 'course' ? 'コース単位で商品を確認' : mode === 'collapsible' ? '商品単位で詳細を展開・折りたたみ' : '商品単位でコースを確認';
    toolbar.querySelectorAll('.spv-bulk').forEach(function (button) { button.hidden = mode !== 'collapsible'; });
  }

  function choose(nextMode) {
    mode = nextMode === 'course' || nextMode === 'collapsible' ? nextMode : 'product';
    var params = new URLSearchParams(window.location.search);
    params.set('products', mode);
    params.set('tab', 'order');
    window.history.replaceState(null, '', window.location.pathname + '?' + params.toString() + window.location.hash);
    render();
  }

  toolbar.querySelectorAll('.spv-mode').forEach(function (button) {
    button.addEventListener('click', function () { choose(button.dataset.productsMode); });
  });
  toolbar.querySelectorAll('.spv-bulk').forEach(function (button) {
    button.addEventListener('click', function () {
      if (mode !== 'collapsible') return;
      var open = button.dataset.productsBulk === 'expand';
      Object.keys(groupStateUpdaters).forEach(function (id) {
        var item = data.filter(function (candidate) { return candidate.id === id; })[0];
        if (item && !item.article.hidden) groupStateUpdaters[id](open);
      });
    });
  });
  orderTabAndFilterListeners();
  render();

  function orderTabAndFilterListeners() {
    var orderTab = document.getElementById('tabContent-order');
    if (!orderTab) return;
    orderTab.querySelectorAll('.order-filter').forEach(function (button) { button.addEventListener('click', render); });
    var ended = document.getElementById('showEnded');
    if (ended) ended.addEventListener('change', render);
  }
}());
