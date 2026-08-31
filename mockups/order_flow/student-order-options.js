(function () {
  'use strict';
  function init() {
    var section = document.getElementById('student-orders');
    if (!section) return;
    var header = section.querySelector('.order-list-head');
    var details = Array.prototype.slice.call(section.querySelectorAll('details.order-history'));
    var controls = document.createElement('div');
    controls.className = 'sov-controls';
    controls.innerHTML = '<button type="button" class="sov-button is-active" data-view="table" aria-pressed="true" aria-controls="sov-table">A テーブル</button><button type="button" class="sov-button" data-view="list" aria-pressed="false" aria-controls="sov-list">B 展開式リスト</button><span class="sov-help">商品と操作を常時表示する比較パターン</span>';
    header.insertAdjacentElement('afterend', controls);
    var tableWrap = document.createElement('div');
    tableWrap.className = 'sov-table-wrap'; tableWrap.id = 'sov-table'; tableWrap.tabIndex = 0; tableWrap.setAttribute('aria-label', 'オーダー履歴テーブル（横スクロール）');
    var table = document.createElement('table'); table.className = 'sov-table';
    table.innerHTML = '<thead><tr><th>商品・操作</th><th>オーダー</th><th>日時</th><th>状態</th><th>詳細</th></tr></thead><tbody></tbody>';
    tableWrap.appendChild(table); section.appendChild(tableWrap);
    var list = document.createElement('div'); list.className = 'sov-list'; list.id = 'sov-list'; list.hidden = true; details.forEach(function (detail) { list.appendChild(detail); }); section.appendChild(list);
    var rows = [];
    details.forEach(function (detail) {
      var summary = detail.querySelector('summary');
      var product = summary.querySelector('.order-summary-products');
      var directStatus = Array.prototype.find.call(summary.children, function (child) { return child.classList.contains('order-status'); });
      var text = Array.prototype.filter.call(summary.childNodes, function (node) { return node.nodeType === 3; }).map(function (node) { return node.nodeValue; }).join(' ');
      var match = text.match(/(ODG-\d+)\s+([0-9]{4}\/\d{2}\/\d{2})/);
      var id = match ? match[1] : detail.id.replace('order-', '');
      var date = match ? match[2] : '';
      var row = document.createElement('tr'); row.id = 'order-row-' + id; row.dataset.orderId = id;
      var detailId = 'order-detail-' + id;
      row.innerHTML = '<td class="sov-products"></td><td>' + id + '</td><td>' + date + '</td><td class="sov-status"></td><td><button type="button" class="sov-detail-button" aria-expanded="false" aria-controls="' + detailId + '">詳細</button></td>';
      if (product) row.querySelector('.sov-products').appendChild(product.cloneNode(true));
      if (directStatus) row.querySelector('.sov-status').innerHTML = directStatus.outerHTML;
      var detailRow = document.createElement('tr'); detailRow.id = detailId; detailRow.className = 'sov-detail-row'; detailRow.hidden = true;
      detailRow.innerHTML = '<td colspan="5"></td>'; detailRow.querySelector('td').appendChild(detail.querySelector('dl').cloneNode(true));
      table.querySelector('tbody').appendChild(row); table.querySelector('tbody').appendChild(detailRow);
      rows.push({ id: id, row: row, detailRow: detailRow, detail: detail });
      row.querySelector('.sov-detail-button').addEventListener('click', function () { openTable(id); });
    });
    function openTable(id) {
      var item = rows.find(function (entry) { return entry.id === id; }); if (!item) return;
      var button = item.row.querySelector('.sov-detail-button'); var expanded = !item.detailRow.hidden;
      item.detailRow.hidden = expanded; button.setAttribute('aria-expanded', String(!expanded));
      if (!expanded) { button.focus(); item.row.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    }
    function setView(view, updateUrl) {
      var tableView = view === 'table'; tableWrap.hidden = !tableView; list.hidden = tableView;
      controls.querySelectorAll('.sov-button').forEach(function (button) { var active = button.dataset.view === view; button.classList.toggle('is-active', active); button.setAttribute('aria-pressed', String(active)); });
      if (updateUrl) { var params = new URLSearchParams(window.location.search); params.set('tab', 'order'); params.set('orders', view); history.replaceState(null, '', window.location.pathname + '?' + params.toString() + window.location.hash); }
    }
    controls.querySelectorAll('.sov-button').forEach(function (button) { button.addEventListener('click', function () { setView(button.dataset.view, true); }); });
    window.StudentOrderVariants = { openOrder: function (id) {
      var item = rows.find(function (entry) { return entry.detail.id === id; }); if (!item) return;
      var view = controls.querySelector('.sov-button.is-active').dataset.view;
      if (view === 'table') { if (item.detailRow.hidden) openTable(item.id); else { item.row.querySelector('.sov-detail-button').focus(); item.row.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
      else { item.detail.open = true; item.detail.querySelector('summary').focus(); item.detail.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    } };
    var requested = new URLSearchParams(window.location.search).get('orders'); setView(requested === 'list' ? 'list' : 'table', false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}());
