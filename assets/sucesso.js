/* Sabor Brasil Market — confirmação demonstrativa */

(function () {
  'use strict';
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('pedido');
  const orders = readJSON(STORAGE.orders, []);
  const found = requestedId ? orders.find(function (order) { return order.id === requestedId; }) : null;
  const order = found || {
    id: requestedId || makeOrderId(),
    createdAt: new Date().toISOString(),
    status: 'PAGO',
    channel: 'Exemplo de confirmação',
    items: [
      { name: 'Picanha maturada, peça 1,1 kg', qty: 1, price: 18.90 },
      { name: 'Pão de queijo congelado', qty: 1, price: 8.50 }
    ],
    subtotal: 27.40,
    shipping: 4.99,
    total: 32.39,
    delivery: 'Motoboy — Dublin',
    customer: { name: 'Cliente de demonstração', eircode: STORE.eircode, address: STORE.address }
  };

  document.getElementById('resultMark').innerHTML = icon('check', 22);
  if (!found) {
    document.getElementById('resultIntro').textContent =
      'Abertura direta desta página: os dados abaixo são um exemplo. Para ver um pedido real do modelo, finalize o checkout na loja.';
  }

  const items = order.items.map(function (item) {
    return '<div class="receipt-row"><span>' + item.qty + '× ' + item.name + '</span>' +
      '<span class="mono">' + formatEuro(item.price * item.qty) + '</span></div>';
  }).join('');

  document.getElementById('receipt').innerHTML =
    '<div class="receipt-row"><span>Pedido</span><span class="mono">' + order.id + '</span></div>' +
    '<div class="receipt-row"><span>Status</span><span class="mono">' +
      (order.paymentStatus || order.status) + ' (simulação)</span></div>' +
    '<div class="receipt-row"><span>Data</span><span class="mono">' + new Date(order.createdAt).toLocaleString('pt-BR') + '</span></div>' +
    '<div class="receipt-row"><span>Cliente</span><span>' + order.customer.name + '</span></div>' +
    '<div class="receipt-row"><span>Eircode</span><span class="mono">' + order.customer.eircode + '</span></div>' +
    '<div class="receipt-row"><span>Entrega</span><span>' + order.delivery + '</span></div>' +
    '<div style="border-top:1px solid var(--line);margin:8px 0"></div>' + items +
    '<div class="receipt-row"><span>Subtotal</span><span class="mono">' + formatEuro(order.subtotal) + '</span></div>' +
    '<div class="receipt-row"><span>Entrega</span><span class="mono">' +
      (order.shipping === 0 ? 'Grátis' : formatEuro(order.shipping)) + '</span></div>' +
    '<div class="receipt-row total"><span>Total</span><span class="mono">' + formatEuro(order.total) + '</span></div>';
})();
