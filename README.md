<p align="center"><img src="logo.svg" width="128" alt="LDB Booth logo"></p>

<h1 align="center">LDB Booth 2026 · ລົງການຕະຫຼາດ ມ.ຄອບ</h1>

<p align="center"><a href="https://maketingldbhox-arch.github.io/ldb-booth-khop/"><b>▶ ເປີດແອັບ</b></a></p>

Web App ສຳລັບບັນທຶກຂໍ້ມູນລູກຄ້າ ງານສົມໂພດພຣະພຸດທະຣັດຕະນະມິ່ງ ມ.ຄອບ (18–20/12/2026)
ເຊື່ອມກັບ Google Sheet **LDB Booth Data ລົງການຕະຫຼາດ ມ.ຄອບ ພະເຈົ້າໃຫຍ່** (ແຖບ `2026`, `ສະຫຼຸບ 2026`, `ລາຍການ 2026`).

- ຟອມເຕີມຂໍ້ມູນແບບ popup 3 ຂັ້ນຕອນ (ທົ່ວໄປ → ບັນຊີ & ເງິນ → ລູກຄ້າ), ມີ animation
- ແນະນຳເຄື່ອງຊຳລ້ວຍຕາມເກນອັດຕະໂນມັດ, ຄິດໄລ່ທຽບເທົ່າກີບ
- ໜ້າຫຼັກ: ຜົນງານທຽບເປົ້າໝາຍ (ລວມ/ລາຍວັນ), ອັນດັບພະນັກງານ, ເຄື່ອງຊຳລ້ວຍຄົງເຫຼືອ
- ສະແດງແຖບ `ສະຫຼຸບ 2026` ທັງໝົດ + ຂໍ້ຄວາມລາຍງານປະຈຳວັນ (ສຳເນົາ / ສົ່ງ WhatsApp)
- ໃຊ້ໄດ້ທັງຄອມພິວເຕີ ແລະ ມືຖື

ຂຽນສະເພາະຖັນ A–Q ຂອງແຖບ 2026; ຖັນ R–T (ສູດອັດຕະໂນມັດ) ບໍ່ຖືກແຕະ.

## ໄຟລ໌

| ໄຟລ໌ | ໜ້າທີ່ |
|---|---|
| `Code.gs` | Backend Google Apps Script (API + ໜ້າ Web App) |
| `index.html` | ໜ້າຈໍທັງໝົດ (ໃຊ້ໄດ້ທັງໃນ Apps Script ແລະ GitHub Pages) |
| `appsscript.json` | ຕັ້ງຄ່າ Web App (ໂຊນເວລາ ວຽງຈັນ) |

## ຕິດຕັ້ງ (Apps Script)

1. ເປີດ Google Sheet → **ສ່ວນຂະຫຍາຍ (Extensions) → Apps Script**
2. ວາງໂຄດ `Code.gs` ທັງໝົດແທນໂຄດເດີມ
3. ກົດ **+ → HTML** ຕັ້ງຊື່ `index` (ໂຕນ້ອຍ) ແລ້ວວາງໂຄດ `index.html`
4. ເລືອກຟັງຊັນ `testSetup` → **Run** → ອະນຸຍາດສິດ
5. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. ສຳເນົາ URL ທີ່ລົງທ້າຍດ້ວຍ `/exec` — ເປີດ URL ນີ້ໃຊ້ງານໄດ້ທັນທີ

> ເມື່ອແກ້ໂຄດ ໃຫ້ໃຊ້ **Deploy → Manage deployments → ✏️ → Version: New version** ເພື່ອໃຫ້ URL ເດີມບໍ່ປ່ຽນ.

## ໃຊ້ຜ່ານ GitHub Pages

ເປີດ `https://<username>.github.io/ldb-booth-khop/?api=<URL /exec>` ເທື່ອທຳອິດ — ລະບົບຈະຈື່ URL ໄວ້ໃນເຄື່ອງ.
ຫຼື ແກ້ຄ່າ `const API_URL = ''` ໃນ `index.html` ແລ້ວ push ຂຶ້ນໃໝ່ (ທຸກເຄື່ອງໃຊ້ໄດ້ທັນທີ ບໍ່ຕ້ອງໃສ່ URL).

ເບິ່ງຕົວຢ່າງ (ບໍ່ບັນທຶກລົງ Sheet): ເພີ່ມ `?demo=1` ທ້າຍ URL.

## PIN (ທາງເລືອກ)

ໃສ່ `PIN: '2026'` ໃນ `CFG` ຂອງ `Code.gs` ແລ້ວ deploy ໃໝ່ — ທຸກຄົນຕ້ອງໃສ່ PIN ເທື່ອທຳອິດກ່ອນໃຊ້.
