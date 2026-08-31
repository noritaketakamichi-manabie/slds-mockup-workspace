(function () {
  'use strict';
  var orderTab = document.getElementById('tabContent-order');
  if (!orderTab) return;
  var productCard = document.getElementById('student-products');
  var filters = orderTab.querySelectorAll('.order-filter');
  var products = orderTab.querySelectorAll('.student-product');
  var showEnded = document.getElementById('showEnded');
  var count = productCard.querySelector('.order-list-head h2 span');
  var empty = document.createElement('p');
  empty.className = 'empty-state';
  empty.textContent = '条件に一致する商品はありません。';
  productCard.appendChild(empty);
  function applyFilter() {
    var active = orderTab.querySelector('.order-filter.is-active');
    var kind = active ? active.dataset.filter : 'continued';
    var parents = 0, children = 0;
    products.forEach(function (product) {
      var matches = kind === 'all' || product.dataset.kind === kind;
      var visible = matches && (product.dataset.ended !== 'true' || showEnded.checked);
      product.hidden = !visible;
      if (visible) {
        parents += 1;
        product.querySelectorAll('.child-product').forEach(function (child) {
          var childVisible = child.dataset.ended !== 'true' || showEnded.checked;
          child.hidden = !childVisible;
          if (childVisible) children += 1;
        });
      } else product.querySelectorAll('.child-product').forEach(function (child) { child.hidden = true; });
    });
    count.textContent = '親商品' + parents + '件・付随商品' + children + '件';
    empty.hidden = parents !== 0;
    filters.forEach(function (button) { button.setAttribute('aria-pressed', String(button.classList.contains('is-active'))); });
  }
  filters.forEach(function (button) { button.addEventListener('click', function () {
    filters.forEach(function (item) { item.classList.remove('is-active'); });
    button.classList.add('is-active');
    showEnded.checked = button.dataset.filter === 'single' || button.dataset.filter === 'all';
    applyFilter();
  }); });
  showEnded.addEventListener('change', applyFilter);
  applyFilter();

  var invoiceTabs = orderTab.querySelectorAll('.invoice-tab');
  var upcoming = document.getElementById('invoice-upcoming');
  var history = document.getElementById('invoice-history');
  var billingHeading = document.querySelector('#student-billing .order-list-head h2 span');
  invoiceTabs.forEach(function (button) { button.addEventListener('click', function () {
    invoiceTabs.forEach(function (item) { item.classList.remove('is-active'); item.setAttribute('aria-pressed', 'false'); });
    button.classList.add('is-active'); button.setAttribute('aria-pressed', 'true');
    var isUpcoming = button.dataset.invoice === 'upcoming';
    upcoming.style.display = isUpcoming ? '' : 'none'; history.style.display = isUpcoming ? 'none' : '';
    billingHeading.textContent = isUpcoming ? '(請求予定4件・取消1件)' : '(請求履歴3件・取消2件)';
  }); });
  orderTab.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="#order-"]');
    if (!link || !orderTab.contains(link)) return;
    var id = link.getAttribute('href').slice(1);
    var target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    if (window.StudentOrderVariants) {
      window.StudentOrderVariants.openOrder(id);
    } else {
      target.open = true;
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.querySelector('summary').focus();
    }
  });
  if (new URLSearchParams(window.location.search).get('tab') === 'order') {
    var orderButton = document.querySelector('[data-tab="order"]'); if (orderButton) orderButton.click();
  }
}());
