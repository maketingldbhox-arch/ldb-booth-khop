/**
 * LDB Booth 2026 — ລົງການຕະຫຼາດ ມ.ຄອບ (ງານສົມໂພດພຣະພຸດທະຣັດຕະນະມິ່ງ)
 * Google Apps Script backend
 *
 * - ໜ້າ Web App: HtmlService (ໄຟລ໌ index.html)
 * - API ສຳລັບ GitHub Pages: doGet(?action=init) / doPost({action, payload, pin})
 * - ຂຽນສະເພາະຖັນ A–Q ຂອງແຖບ 2026 (ຖັນ R–T ເປັນ ARRAYFORMULA ຫ້າມແຕະ)
 */

const CFG = {
  SHEET_ID: '',   // ວ່າງ = ໃຊ້ Sheet ທີ່ຜູກກັບ Script ນີ້ (ແນະນຳ). ໃສ່ ID ຖ້າເປັນ Script ແຍກ
  DATA: '2026',
  SUMMARY: 'ສະຫຼຸບ 2026',
  LISTS: 'ລາຍການ 2026',
  INPUT_COLS: 17, // A..Q
  PIN: ''          // ໃສ່ລະຫັດ ເຊັ່ນ '2026' ຖ້າຢາກໃຫ້ຕ້ອງໃສ່ PIN ກ່ອນໃຊ້. ວ່າງ = ບໍ່ລັອກ
};

/* ------------------------------------------------------------------ */
/* Entry points                                                         */
/* ------------------------------------------------------------------ */

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action) return json_(route_(p.action, p, p.pin));
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('LDB Booth 2026 · ມ.ຄອບ')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function doPost(e) {
  let body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return json_({ error: 'ຂໍ້ມູນທີ່ສົ່ງມາບໍ່ຖືກຕ້ອງ' }); }
  return json_(route_(body.action, body.payload || {}, body.pin));
}

/** ເອີ້ນຈາກ google.script.run (ເມື່ອເປີດຜ່ານ /exec ຂອງ GAS) */
function api(action, payload, pin) {
  const r = route_(action, payload || {}, pin);
  if (r.error) throw new Error(r.error);
  return r.data;
}

function route_(action, p, pin) {
  try {
    if (CFG.PIN && String(pin || '') !== String(CFG.PIN)) return { error: 'PIN' };
    switch (action) {
      case 'ping':   return { data: 'ok' };
      case 'init':   return { data: bundle_() };
      case 'save':   { const row = save_(p); return { data: Object.assign({ saved: row }, bundle_()) }; }
      case 'remove': { remove_(p.row); return { data: bundle_() }; }
      default:       return { error: 'ບໍ່ຮູ້ຈັກຄຳສັ່ງ: ' + action };
    }
  } catch (err) {
    return { error: String((err && err.message) || err) };
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ------------------------------------------------------------------ */
/* Read                                                                 */
/* ------------------------------------------------------------------ */

function ss_() { return CFG.SHEET_ID ? SpreadsheetApp.openById(CFG.SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet(); }

function bundle_() {
  const ss = ss_();
  return {
    config: config_(ss),
    records: records_(ss),
    summary: ss.getSheetByName(CFG.SUMMARY).getRange('A1:J80').getDisplayValues(),
    serverTime: new Date().toISOString()
  };
}

function num_(x) {
  if (typeof x === 'number') return x;
  const n = Number(String(x || '').replace(/[,\s]/g, ''));
  return isNaN(n) ? 0 : n;
}

function config_(ss) {
  const sh = ss.getSheetByName(CFG.LISTS);
  const v = sh.getRange('A1:H45').getValues();
  const d = sh.getRange('A1:H45').getDisplayValues();
  const s = (r, c) => String(d[r - 1][c] || '').trim();
  const list = (r1, r2, c) => { const o = []; for (let r = r1; r <= r2; r++) { if (s(r, c)) o.push(s(r, c)); } return o; };
  const kpiRow = r => ({ newAcc: num_(v[r - 1][1]), qr: num_(v[r - 1][2]), trust: num_(v[r - 1][3]), casaOld: num_(v[r - 1][4]), casaNew: num_(v[r - 1][5]), atm: num_(v[r - 1][6]) });

  const days = [];
  for (let r = 7; r <= 9; r++) if (s(r, 0)) days.push(Object.assign({ label: s(r, 0) }, { target: kpiRow(r) }));

  const currencies = [];
  for (let r = 15; r <= 18; r++) if (s(r, 0)) currencies.push({ code: s(r, 0), rate: num_(v[r - 1][1]) });

  const gifts = [];
  for (let r = 22; r <= 26; r++) if (s(r, 0)) gifts.push({ name: s(r, 0), unit: s(r, 1), qty: num_(v[r - 1][2]) });

  const tiersPerson = [], tiersShop = [];
  for (let r = 31; r <= 35; r++) {
    if (s(r, 1)) tiersPerson.push({ min: num_(v[r - 1][0]), gift: s(r, 1) });
    if (s(r, 4)) tiersShop.push({ min: num_(v[r - 1][3]), gift: s(r, 4) });
  }

  return {
    title: s(1, 0).replace(/^ລາຍການອ້າງອີງ ແລະ ຄ່າປ້ອນເຂົ້າ:\s*/, ''),
    days: days,
    targetTotal: kpiRow(10),
    result2025: kpiRow(11),
    currencies: currencies,
    gifts: gifts,
    tiers: { person: tiersPerson, shop: tiersShop },
    periods: list(39, 41, 0),
    staff: list(39, 42, 1),
    txnTypes: list(39, 42, 2),   // [0]=ເປີດບັນຊີໃໝ່ [1]=ມອບເງິນເຂົ້າບັນຊີເກົ່າ [2]=Trust ຢ່າງດຽວ [3]=QR ຢ່າງດຽວ
    custTypes: list(39, 40, 3),  // [0]=ບຸກຄົນ [1]=ຮ້ານຄ້າ
    accTypes: list(39, 41, 4)
  };
}

function records_(ss) {
  const sh = ss.getSheetByName(CFG.DATA);
  const last = sh.getLastRow();
  if (last < 2) return [];
  const rng = sh.getRange(2, 1, last - 1, 20);
  const v = rng.getValues(), d = rng.getDisplayValues();
  const out = [];
  for (let i = 0; i < v.length; i++) {
    if (isEmptyRow_(v[i])) continue;
    out.push({
      row: i + 2,
      date: d[i][0], period: d[i][1], staff: d[i][2], txn: d[i][3],
      custType: d[i][4], accType: d[i][5], cur: d[i][6],
      amount: v[i][7] === '' ? '' : num_(v[i][7]),
      atm: v[i][8] === true, trust: v[i][9] === true, qr: v[i][10] === true,
      gift: d[i][11], name: d[i][12], phone: d[i][13], acc: d[i][14],
      village: d[i][15], note: d[i][16],
      rate: num_(v[i][17]), kip: num_(v[i][18]), giftRule: d[i][19]
    });
  }
  return out;
}

/** ແຖວວ່າງ = ບໍ່ມີຂໍ້ມູນໃນ A–H ແລະ L–Q (ບໍ່ນັບ checkbox I–K) */
function isEmptyRow_(r) {
  for (let c = 0; c < 17; c++) {
    if (c >= 8 && c <= 10) continue;
    if (String(r[c]).trim() !== '') return false;
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Write                                                                */
/* ------------------------------------------------------------------ */

function save_(p) {
  if (!p.date) throw new Error('ກະລຸນາເລືອກວັນທີ');
  if (!p.staff) throw new Error('ກະລຸນາເລືອກພະນັກງານ');
  if (!p.txn) throw new Error('ກະລຸນາເລືອກລາຍການ');

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = ss_().getSheetByName(CFG.DATA);
    let row = Number(p.row) || 0;

    if (row) {
      if (row < 2) throw new Error('ແຖວບໍ່ຖືກຕ້ອງ');
    } else {
      const last = Math.max(sh.getLastRow(), 2);
      const v = sh.getRange(2, 1, last - 1, CFG.INPUT_COLS).getValues();
      for (let i = 0; i < v.length; i++) { if (isEmptyRow_(v[i])) { row = i + 2; break; } }
      if (!row) row = last + 1;
      if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 50);
    }

    const amount = (p.amount === '' || p.amount == null) ? '' : num_(p.amount);
    const vals = [[
      p.date || '', p.period || '', p.staff || '', p.txn || '',
      p.custType || '', p.accType || '', p.cur || '', amount,
      !!p.atm, !!p.trust, !!p.qr,
      p.gift || '', p.name || '', String(p.phone || ''), String(p.acc || ''),
      p.village || '', p.note || ''
    ]];
    sh.getRange(row, 14, 1, 2).setNumberFormat('@'); // ເບີໂທ, ເລກບັນຊີ ເປັນຂໍ້ຄວາມ (ຮັກສາເລກ 0 ຂ້າງໜ້າ)
    sh.getRange(row, 1, 1, CFG.INPUT_COLS).setValues(vals);
    SpreadsheetApp.flush();
    return row;
  } finally {
    lock.releaseLock();
  }
}

function remove_(row) {
  row = Number(row);
  if (!row || row < 2) throw new Error('ແຖວບໍ່ຖືກຕ້ອງ');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = ss_().getSheetByName(CFG.DATA);
    sh.getRange(row, 1, 1, 8).clearContent();
    sh.getRange(row, 9, 1, 3).setValues([[false, false, false]]);
    sh.getRange(row, 12, 1, 6).clearContent();
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

/** ກົດ Run ຟັງຊັນນີ້ 1 ເທື່ອ ເພື່ອອະນຸຍາດສິດ ແລະ ກວດວ່າອ່ານ Sheet ໄດ້ */
function testSetup() {
  const b = bundle_();
  Logger.log('ພະນັກງານ: ' + b.config.staff.join(', '));
  Logger.log('ລາຍການທີ່ບັນທຶກແລ້ວ: ' + b.records.length);
}
