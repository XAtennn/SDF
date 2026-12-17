# MSU Dorm Finder

A static website concept for finding and comparing dorms near Mahasarakham University (MSU), designed for first-year students and parents. Plain HTML, CSS and JavaScript. No build step, no framework, no external libraries.

> **Design concept with sample data.** Every dorm name, price, distance, review and contact detail is a placeholder in `assets/js/data.js`. Nothing here is live or official university information.

## Pages

| File | Page |
|---|---|
| `index.html` | Home: search card, sample first-month cost, featured dorms, how it works |
| `find-dorm.html` | Find Dorm: filters, sorting, results, compare tray |
| `compare.html` | Compare up to 3 dorms, differences-only toggle, share link |
| `map.html` | Map: schematic campus map with price pins |
| `dorm.html?id=A` | Dorm detail: cost summary, facilities, rules, location, reviews |
| `service.html` | Service details, For parents (`#parents`), FAQ (`#faq`) |
| `contact.html` | Contact form (demo: validates but sends nothing) |

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Publish on GitHub Pages

```bash
git init -b main            # skip if the .git folder from the zip is present
git add .
git commit -m "MSU Dorm Finder static site"
git remote add origin https://github.com/<your-username>/msu-dorm-finder.git
git push -u origin main
```

Then on GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save**.
The site appears at `https://<your-username>.github.io/msu-dorm-finder/` after about a minute.

## Edit the content

- **Dorms:** edit `assets/js/data.js`. Use `true` (stated as available), `false` (stated as not available) or `null` (not stated). `null` is shown as "Not stated", never as "No".
- **Colours and type:** CSS variables at the top of `assets/css/styles.css`.
- **Contact details:** search for `043-XXX-XXX`, `@placeholder` and `hello@example.com` and replace them.
- **Form:** `contact.html` has no backend. Connect it to a form service or your own endpoint before launch.

## Design notes

- Palette: charcoal `#212327`, greys, white and yellow `#FFC72C`. Yellow carries actions with charcoal text (10.1:1). White text on yellow is never used.
- Typeface: Inter, with Noto Sans Thai in the font stack for Thai text. Labels are in English; add Thai copy before launch.
- No animations. Keyboard focus is visible, tap targets are at least 44 px, and the layout is responsive from phone to desktop.
- The compare list is stored in the browser (`localStorage`) and the comparison page can be shared with `?ids=A,D,E`.
- The map is a schematic placeholder. For production use OpenStreetMap or Google Maps and add real coordinates.

## Before launch

Confirm with the university or dorm authority: live prices and availability, official policies, verified safety arrangements, brand and identity requirements, and PDPA consent wording for the contact form.

---

## สรุปภาษาไทย

เว็บไซต์ตัวอย่างสำหรับค้นหาและเปรียบเทียบหอพักรอบ มมส. ใช้ HTML, CSS และ JavaScript ล้วน ไม่ต้องติดตั้งอะไร

- ข้อมูลหอพักทั้งหมดเป็นข้อมูลตัวอย่างในไฟล์ `assets/js/data.js` ต้องแทนที่ด้วยข้อมูลจริงที่ได้รับการยืนยันก่อนเปิดใช้
- ฟอร์มติดต่อยังไม่ส่งข้อมูลไปที่ไหน (เป็นเดโม)
- วิธีเผยแพร่: สร้าง repository ชื่อ `msu-dorm-finder` บน GitHub แล้วรันคำสั่งในหัวข้อ "Publish on GitHub Pages" จากนั้นเปิด Settings → Pages → เลือก branch `main`
