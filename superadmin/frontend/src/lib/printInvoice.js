function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function printOrderInvoice(order, brand = {}) {
  if (!order) return;
  const brandName = brand.brandName || 'Aud';
  const supportEmail = brand.supportEmail || 'support@aud-audio.com';
  const supportPhone = brand.supportPhone || '1800-267-6621';

  const orderDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  const rowsHtml = (order.items || [])
    .map(
      (item, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>
          <strong>${esc(item.name)}</strong>
          <div class="sub">Finish: ${esc(item.selectedColor || 'Default')}${
        item.engravingText ? ` • Engraving: "${esc(item.engravingText)}"` : ''
      }</div>
        </td>
        <td class="num">${Number(item.quantity || 1)}</td>
        <td class="num">₹${Number(item.price || 0).toLocaleString('en-IN')}</td>
        <td class="num"><strong>₹${(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString('en-IN')}</strong></td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice - ${esc(order.orderId)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #111113; margin: 0; padding: 32px; background: #fff; }
    .wrap { max-width: 780px; margin: 0 auto; border: 1px solid #e4e4e7; border-radius: 14px; padding: 28px; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111113; padding-bottom: 18px; margin-bottom: 20px; }
    .brand { font-size: 24px; font-weight: 800; letter-spacing: -0.03em; }
    .brand span { color: #e11d1d; }
    .tag { font-size: 11px; color: #52525b; text-transform: uppercase; letter-spacing: 0.16em; margin-top: 2px; }
    .inv-title { text-align: right; }
    .inv-title h1 { margin: 0; font-size: 18px; letter-spacing: 0.06em; text-transform: uppercase; }
    .inv-title p { margin: 4px 0 0; font-size: 12px; color: #52525b; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 22px; font-size: 12.5px; line-height: 1.55; }
    .box { background: #f6f6f7; border: 1px solid #e4e4e7; border-radius: 10px; padding: 12px 14px; }
    .box h3 { margin: 0 0 6px; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.12em; color: #52525b; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 12.5px; }
    th { text-align: left; background: #111113; color: #fff; padding: 10px 12px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; }
    td { padding: 10px 12px; border-bottom: 1px solid #e4e4e7; vertical-align: top; }
    .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .sub { font-size: 11px; color: #52525b; margin-top: 2px; }
    .totals { width: 280px; margin-left: auto; font-size: 13px; }
    .totals .row { display: flex; justify-content: space-between; padding: 5px 0; }
    .totals .grand { border-top: 2px solid #111113; margin-top: 6px; padding-top: 10px; font-size: 16px; font-weight: 800; }
    .foot { margin-top: 28px; padding-top: 14px; border-top: 1px solid #e4e4e7; font-size: 11px; color: #52525b; display: flex; justify-content: space-between; }
    @media print {
      body { padding: 0; }
      .wrap { border: none; padding: 0; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <div>
        <div class="brand">${esc(brandName)}<span>.</span></div>
        <div class="tag">Order Invoice &amp; Receipt</div>
      </div>
      <div class="inv-title">
        <h1>Tax Invoice</h1>
        <p><strong>Order ID:</strong> ${esc(order.orderId)}</p>
        <p><strong>Date:</strong> ${esc(orderDate)}</p>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <h3>Billed &amp; Shipped To</h3>
        <div><strong>${esc(order.customer?.firstName)} ${esc(order.customer?.lastName || '')}</strong></div>
        <div>${esc(order.shippingAddress?.address)}</div>
        <div>${esc(order.shippingAddress?.city)}${order.shippingAddress?.state ? `, ${esc(order.shippingAddress.state)}` : ''} - ${esc(order.shippingAddress?.pincode)}</div>
        <div>Phone: ${esc(order.customer?.phone)}</div>
        <div>Email: ${esc(order.customer?.email)}</div>
      </div>
      <div class="box">
        <h3>Payment &amp; Fulfillment</h3>
        <div><strong>Payment Method:</strong> ${esc((order.paymentMethod || 'upi').toUpperCase())}</div>
        <div><strong>Payment Status:</strong> ${esc((order.paymentStatus || 'pending').toUpperCase())}</div>
        <div><strong>Order Status:</strong> ${esc((order.status || 'confirmed').toUpperCase())}</div>
        ${order.promoCode ? `<div><strong>Promo Applied:</strong> ${esc(order.promoCode)}</div>` : ''}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:40px">#</th>
          <th>Item Description</th>
          <th class="num" style="width:60px">Qty</th>
          <th class="num" style="width:100px">Unit Price</th>
          <th class="num" style="width:110px">Total</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="totals">
      <div class="row"><span>Subtotal</span><span>₹${Number(order.subtotal ?? order.totalAmount ?? 0).toLocaleString('en-IN')}</span></div>
      ${
        Number(order.discountAmount || 0) > 0
          ? `<div class="row" style="color:#059669"><span>Discount (${esc(order.promoCode || 'PROMO')})</span><span>-₹${Number(order.discountAmount).toLocaleString('en-IN')}</span></div>`
          : ''
      }
      <div class="row"><span>Shipping</span><span>${Number(order.shippingCost || 0) > 0 ? `₹${Number(order.shippingCost).toLocaleString('en-IN')}` : 'FREE'}</span></div>
      <div class="row grand"><span>Grand Total</span><span>₹${Number(order.totalAmount || 0).toLocaleString('en-IN')}</span></div>
    </div>

    <div class="foot">
      <span>Support: ${esc(supportEmail)} | ${esc(supportPhone)}</span>
      <span>Computer-generated invoice • Thank you for choosing ${esc(brandName)}</span>
    </div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=720');
  if (!win) {
    alert('Please allow pop-ups in your browser to print the invoice.');
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}
