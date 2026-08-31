(function () {
  'use strict';
  function init() {
    var section = document.getElementById('student-orders'), data = window.StudentOrderHistoryData;
    if (!section || !Array.isArray(data)) return;
    var wrap = document.createElement('div'); wrap.id = 'sov-table'; wrap.className = 'sov-table-wrap'; wrap.tabIndex = 0; wrap.setAttribute('aria-label', 'オーダー履歴テーブル（横スクロール）');
    var table = document.createElement('table'); table.className = 'sov-table'; table.innerHTML = '<caption>付随商品は件数のみ表示。詳細はオーダー番号から確認できます。</caption><thead><tr><th scope="col">オーダー番号</th><th scope="col">商品・操作</th><th scope="col">作成日</th><th scope="col">提出日</th><th scope="col">状態</th></tr></thead><tbody></tbody>'; wrap.appendChild(table); section.appendChild(wrap);
    var rows = {};
    function updateLinks() {
      var query = new URLSearchParams(window.location.search);
      var products = ['product', 'course', 'collapsible'].indexOf(query.get('products')) >= 0 ? query.get('products') : 'product';
      var billing = ['flat', 'month'].indexOf(query.get('billing')) >= 0 ? query.get('billing') : 'flat';
      table.querySelectorAll('.sov-order-link').forEach(function (link) { var id = link.textContent; link.href = 'history-variants/table.html?order=' + encodeURIComponent(id) + '&returnProducts=' + encodeURIComponent(products) + '&returnBilling=' + encodeURIComponent(billing); });
    }
    data.forEach(function (order) {
      var row = document.createElement('tr'); row.id = 'order-' + order.id; row.dataset.orderId = order.id;
      row.innerHTML = '<td><a class="sov-order-link" href="history-variants/table.html?order=' + encodeURIComponent(order.id) + '">' + order.id + '</a></td><td class="sov-products-cell"></td><td>' + (order.createdDate || '') + '</td><td>' + (order.submittedDate || '未提出') + '</td><td><span class="order-status ' + (order.statusClass || '') + '">' + (order.status || '') + '</span></td>';
      var list = document.createElement('ul'); list.className = 'sov-products';
      (order.products || []).forEach(function (product) { var li = document.createElement('li'); li.textContent = product.name + ' '; var badge = document.createElement('span'); badge.className = 'order-status ' + (product.operationClass || ''); badge.textContent = product.operation || ''; li.appendChild(badge); if (product.children && product.children.length) { var cancelled = product.children.filter(function (child) { return child.operationClass === 'status-cancel'; }).length; var note = document.createElement('small'); note.textContent = '（付随商品 ' + product.children.length + '件' + (cancelled ? '・うちキャンセル' + cancelled + '件' : '') + '）'; li.appendChild(note); } list.appendChild(li); });
      row.querySelector('.sov-products-cell').appendChild(list); table.querySelector('tbody').appendChild(row); rows[order.id] = row;
    });
    updateLinks();
    document.addEventListener('click', function (event) {
      if (event.target.closest('.spv-mode, .sbv-switcher button')) updateLinks();
    });
    window.StudentOrderVariants = { openOrder: function (id) { var row = rows[id.replace(/^order-/, '')] || document.getElementById(id); if (!row) return; row.scrollIntoView({ behavior: 'smooth', block: 'center' }); var link = row.querySelector('.sov-order-link'); if (link) link.focus({ preventScroll: true }); } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}());
