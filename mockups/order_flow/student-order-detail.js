(function () {
  'use strict';
  var query = new URLSearchParams(location.search), hasOrder = query.has('order'), orderId = query.get('order');
  if (!hasOrder) return;
  document.body.classList.add('sod-mode');
  var data = window.StudentOrderHistoryData || [], order = data.find(function (item) { return item.id === orderId; });
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c]; }); }
  function formatYen(v) { return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY', maximumFractionDigits: 0 }).format(Number(v) || 0); }
  function returnURL() { var p = ['product','course','collapsible'].indexOf(query.get('returnProducts')) >= 0 ? query.get('returnProducts') : 'product'; var b = ['flat','month'].indexOf(query.get('returnBilling')) >= 0 ? query.get('returnBilling') : 'flat'; return '../student-detail.html?tab=order&products='+encodeURIComponent(p)+'&billing='+encodeURIComponent(b); }
  function operation(op) { var cls = op === 'キャンセル' ? 'sod-cancel' : op === '変更' ? 'sod-change' : 'sod-new'; return '<span class="sod-badge '+cls+'">'+esc(op)+'</span>'; }
  function shell() { var name=document.querySelector('.highlights-panel__name'), title=document.querySelector('.record-tab'); if(name) name.textContent=order?order.id:'オーダーが見つかりません'; if(title) title.textContent=order?order.id+' | オーダー':'オーダーが見つかりません'; document.title=order?order.id+' | オーダー':'オーダーが見つかりません'; document.querySelectorAll('.path-step').forEach(function(s){s.classList.toggle('is-current',!!order&&s.textContent.trim()===order.status);}); var label=document.querySelector('.path-status-label'); if(label) label.textContent=order?'ステータス: '+order.status:''; }
  shell();
  document.querySelectorAll('.record-tab').forEach(function (tab, index) { if (index > 0) tab.hidden = true; });
  document.querySelectorAll('.hv-banner, .hv-nav, #included-products .hv-actions').forEach(function (element) { element.remove(); });
  var href = returnURL(), back = document.getElementById('btnBackToStudent');
  if (back) {
    var backAnchor = document.createElement('a');
    backAnchor.id = back.id;
    backAnchor.className = back.className;
    backAnchor.textContent = back.textContent;
    backAnchor.href = href;
    back.replaceWith(backAnchor);
  }
  document.querySelectorAll('.highlights-panel__actions button').forEach(function (button) {
    if (order) button.disabled = true;
    else button.remove();
  });
  var left=document.querySelector('.record-body__left'), right=document.querySelector('.record-body__right');
  if (!order) { if(left) left.innerHTML='<div class="sod-error"><h2>オーダーが見つかりません</h2><p>指定されたオーダーIDに対応するサンプルはありません。</p><a href="../student-detail.html?tab=order">生徒のオーダーへ戻る</a></div>'; if(right) right.hidden=true; document.querySelectorAll('.highlights-panel__fields,.path-container').forEach(function(e){e.innerHTML='';e.hidden=true;}); return; }
  var fields = document.querySelector('.highlights-panel__fields');
  if (fields) {
    fields.innerHTML = [
      ['生徒', '<a href="' + href + '" class="field-link">テスト 太郎</a>'],
      ['作成日', esc(order.createdDate)],
      ['提出日', esc(order.submittedDate || '未提出')],
      ['状態', esc(order.status)]
    ].map(function (field) {
      return '<div class="highlights-field"><div class="highlights-field__label">' + field[0] + '</div><div class="highlights-field__value">' + field[1] + '</div></div>';
    }).join('');
  }
  var products=order.products||[], children=products.reduce(function(n,p){return n+(p.children||[]).length;},0), cancelled=products.reduce(function(n,p){return n+(p.children||[]).filter(function(c){return c.operation==='キャンセル';}).length;},0);

  var inc=document.getElementById('included-products'); if(inc){var h=inc.querySelector('.section-header__title');if(h)h.textContent='含む商品 ('+(products.length+children)+') 親'+products.length+'件・付随'+children+'件'; var body=inc.querySelector('.hv-table-wrap, .sod-detail'); if(body) body.innerHTML='<div class="sod-table-wrap" tabindex="0" aria-label="含む商品テーブル（横スクロール）"><table class="sod-product-table"><thead><tr><th scope="col">商品</th><th scope="col">操作</th><th scope="col">受講期間</th><th scope="col">コース・クラス</th><th scope="col">割引</th></tr></thead><tbody>'+products.map(function(p){var date=p.operation==='キャンセル'?'キャンセル日':p.operation==='変更'?'変更日':'';return '<tr><td>'+esc(p.name)+'</td><td>'+operation(p.operation)+'</td><td>'+esc(p.period||'')+(p.changeDate?'<br><small>'+date+' '+esc(p.changeDate)+'</small>':'')+'</td><td>'+((p.courses||[]).map(esc).join('<br>')||'なし')+'<br>'+esc(p.detail||'')+'</td><td>'+((p.discounts||[]).map(esc).join('<br>')||'なし')+'</td></tr>'+(p.children||[]).map(function(c){var d=c.operation==='キャンセル'?'キャンセル日':c.operation==='変更'?'変更日':'';return '<tr class="sod-child"><td>↳ '+esc(c.name)+'</td><td>'+operation(c.operation)+'</td><td>'+esc(c.period||'')+(c.changeDate?'<br><small>'+d+' '+esc(c.changeDate)+'</small>':'')+'</td><td colspan="2">'+esc(c.detail||'')+'</td></tr>';}).join('');}).join('')+'</tbody></table></div>';}
  var bill=document.getElementById('body-invoice-items'), items=order.billItems||[]; if(bill){var title=bill.parentElement.querySelector('.section-header__title'), note=bill.parentElement.querySelector('.section-header__note'); if(title)title.textContent=items.length?'オーダーの請求項目 ('+items.length+')':'オーダーの請求項目（未設定）';if(note)note.textContent=items.length?'新規作成 '+items.filter(function(i){return i.operation!=='キャンセル';}).length+'件・キャンセル '+items.filter(function(i){return i.operation==='キャンセル';}).length+'件':'';bill.innerHTML=items.length?'<div class="sod-billing-wrap" tabindex="0" aria-label="オーダーの請求項目テーブル（横スクロール）"><table class="sod-billing"><thead><tr><th scope="col">商品名称</th><th scope="col">操作種別</th><th scope="col">請求月</th><th scope="col">割引</th><th scope="col">請求金額</th><th scope="col">拠点</th><th scope="col">年度</th></tr></thead><tbody>'+items.map(function(i){var c=i.operation==='キャンセル',disc=Number(i.discountAmount)||0;return '<tr class="'+(c?'sod-cancel-row':'')+'"><td>'+esc(i.name)+'</td><td>'+operation(i.operation)+'</td><td>'+esc(i.month)+'</td><td>'+((i.discounts||[]).map(esc).join('<br>')||'なし')+'</td><td>'+(c?'<del>':'')+formatYen(i.amount)+(c?'</del>':'')+'<br><small>'+'割引額 '+(disc?'-'+formatYen(disc):formatYen(0))+(c?'<br>請求対象外':'')+'</small></td><td>オーダーテスト用教室</td><td>2025</td></tr>';}).join('')+'</tbody></table></div>':'<div class="sod-error">このサンプルでは請求項目を設定していません</div>';}
  document.querySelectorAll('.slds-button').forEach(function(b){if(/提出|変更|キャンセル|作成/.test(b.textContent))b.disabled=true;});
  document.querySelectorAll('.sod-product-table tbody tr:not(.sod-child)').forEach(function (row, index) {
    row.classList.add('sod-parent');
    var count = document.createElement('small');
    count.className = 'sod-child-count';
    count.textContent = '付随商品 ' + (products[index].children || []).length + '件';
    row.cells[0].appendChild(count);
  });
  var headers = document.querySelectorAll('.sod-product-table th');
  if (headers.length) { headers[1].textContent = '操作種別'; headers[4].textContent = '割引・適用期間'; }
}());
