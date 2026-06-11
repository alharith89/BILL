const $ = id => document.getElementById(id);
let rows = [];

const defaultWarrantyDetails =
  'ضمان تشغيلي على المنتج ضد الأعطال المصنعية وسوء الأداء الناتج عن الاستخدام الطبيعي، ولا يشمل سوء الاستخدام أو الكسر أو التلف الخارجي.';

function formatDateDMY(value) {
  if (!value) return '';
  const parts = value.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return value;
}

$('date').valueAsDate = new Date();

function addRow(v = {}) {
  rows.push(v);
  renderRows();
}

function renderRows() {
  items.innerHTML = '';
  rows.forEach((r, i) => {
    items.insertAdjacentHTML('beforeend',
      `<tr>${
        ['name','origin','qty','price','serial','del'].map(k =>
          `<td><input value="${r[k] || ''}" oninput="rows[${i}].${k}=this.value;update()" ${k == 'qty' || k == 'price' ? 'type="number"' : ''}></td>`
        ).join('')
      }<td><button onclick="rows.splice(${i},1);renderRows();update()">×</button></td></tr>`
    );
  });
  update();
}

function update() {
  paperType.textContent = $('docType').value.includes('QUOTATION') ? 'QUOTATION' : 'CASH INVOICE';
  pDocNo.textContent = pNo.textContent = $('docNo').value;
  pDate.textContent = formatDateDMY($('date').value);
  pCustomer.textContent = $('customer').value;
  pPhone.textContent = $('phone').value;
  pPay.textContent = $('payType').value;
  pWarranty.textContent = $('warranty').value;
  pWarrantyDetails.textContent = $('warrantyDetails').value || defaultWarrantyDetails;

  pItems.innerHTML = '';
  let sub = 0;
  for (let i = 0; i < 7; i++) {
    let r = rows[i] || {};
    let qty = +r.qty || 0;
    let price = +r.price || 0;
    let total = qty * price;
    sub += total;
    pItems.insertAdjacentHTML('beforeend',
      `<tr>
        <td>${i + 1}</td>
        <td>${r.name || ''}</td>
        <td>${r.origin || ''}</td>
        <td>${r.qty || ''}</td>
        <td>${r.price || ''}</td>
        <td>${r.serial || ''}</td>
        <td>${formatDateDMY(r.del || '')}</td>
        <td>${total ? total.toFixed(3) : ''}</td>
      </tr>`
    );
  }

  let tax = sub * ((+$('tax').value || 0) / 100);
  pTax.textContent = tax.toFixed(3) + ' OMR';
  pTotal.textContent = (sub + tax).toFixed(3) + ' OMR';
}

document.querySelectorAll('input, select, textarea').forEach(e => e.addEventListener('input', update));

function saveDoc() {
  let docs = JSON.parse(localStorage.docs || '[]');
  docs.unshift({
    docNo: docNo.value,
    type: docType.value,
    date: date.value,
    customer: customer.value,
    phone: phone.value,
    payType: payType.value,
    warranty: warranty.value,
    warrantyDetails: warrantyDetails.value,
    tax: tax.value,
    rows
  });
  localStorage.docs = JSON.stringify(docs);
  renderArchive();
  alert('تم الحفظ');
}

function renderArchive() {
  let docs = JSON.parse(localStorage.docs || '[]');
  archive.innerHTML = docs.map((d, i) =>
    `<div class="archive-item" onclick="loadDoc(${i})">${d.docNo} - ${d.customer || 'بدون اسم'} - ${formatDateDMY(d.date)}</div>`
  ).join('');
}

function loadDoc(i) {
  let d = JSON.parse(localStorage.docs || '[]')[i];
  ['docNo', 'docType', 'date', 'customer', 'phone', 'payType', 'warranty', 'tax'].forEach(k => $(k).value = d[k] || '');
  $('warrantyDetails').value = d.warrantyDetails || defaultWarrantyDetails;
  rows = d.rows || [];
  renderRows();
}

function newDoc() {
  document.querySelectorAll('input').forEach(i => i.value = '');
  $('warrantyDetails').value = defaultWarrantyDetails;
  $('date').valueAsDate = new Date();
  $('docNo').value = 'INV-' + Math.floor(1000 + Math.random() * 9000);
  rows = [];
  addRow();
}

addRow();
renderArchive();
update();
