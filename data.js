/* Sample data for design review only.
   Prices, distances, availability and contact details are placeholders and are NOT live information.
   true = stated as available, false = stated as not available, null = not stated by the dorm. */
window.DORMS = [
  { id: "A", name: "Sample Dorm A", kind: "Dorm room", area: "Khamriang", gate: 300, rent: 3500, deposit: 3000,
    power: 9, water: { type: "flat", amount: 150 }, contract: "1 year", ac: true, wifi: true, fridge: true, heater: true,
    parking: true, laundry: null, cctv: true, guard: null, pets: false, furniture: true, verified: "2026-12-01", rooms: 2, x: 72, y: 46 },
  { id: "B", name: "Sample Dorm B", kind: "Dorm room", area: "Front of university", gate: 200, rent: 4500, deposit: 5000,
    power: 9, water: { type: "flat", amount: 150 }, contract: "Per semester", ac: true, wifi: true, fridge: true, heater: true,
    parking: null, laundry: null, cctv: null, guard: null, pets: false, furniture: true, verified: "2026-11-15", rooms: 1, x: 40, y: 20 },
  { id: "C", name: "Sample Dorm C", kind: "Dorm room", area: "Tha Khon Yang", gate: 2500, rent: 2800, deposit: 2000,
    power: 8, water: null, contract: "Per semester", ac: false, wifi: true, fridge: null, heater: null,
    parking: true, laundry: true, cctv: null, guard: null, pets: null, furniture: true, verified: "2026-10-20", rooms: 2, x: 55, y: 84 },
  { id: "D", name: "Sample Dorm D", kind: "Dorm room", area: "Khamriang", gate: 450, rent: 3200, deposit: 3000,
    power: 8, water: { type: "unit", amount: 25, min: 50 }, contract: "Per semester", ac: true, wifi: true, fridge: true, heater: null,
    parking: true, laundry: true, cctv: true, guard: true, pets: false, furniture: true, verified: "2026-11-20", rooms: 1, x: 78, y: 32 },
  { id: "E", name: "Sample Dorm E", kind: "Dorm room", area: "Khamriang", gate: 600, rent: 3400, deposit: 3500,
    power: 9, water: null, contract: "1 year", ac: true, wifi: null, fridge: true, heater: true,
    parking: true, laundry: false, cctv: null, guard: null, pets: null, furniture: true, verified: "2026-10-03", rooms: 3, x: 84, y: 62 },
  { id: "F", name: "Sample Dorm F", kind: "Dorm room", area: "Khamriang", gate: 700, rent: 3500, deposit: 3000,
    power: 9, water: null, contract: "1 year", ac: true, wifi: true, fridge: true, heater: null,
    parking: true, laundry: null, cctv: null, guard: null, pets: null, furniture: true, verified: "2026-11-02", rooms: 0, x: 90, y: 44 },
  { id: "G", name: "Sample Condo G", kind: "Condo, 1 bedroom", area: "Front of university", gate: 300, rent: 7900, deposit: 7900,
    power: 9, water: null, contract: "1 year", ac: true, wifi: null, fridge: true, heater: true,
    parking: true, laundry: null, cctv: true, guard: true, pets: null, furniture: true, verified: "2026-11-28", rooms: 1, x: 27, y: 22 },
  { id: "H", name: "Sample Dorm H", kind: "Dorm room", area: "City center", gate: 4000, rent: 3500, deposit: 4000,
    power: 8, water: { type: "unit", amount: 25, min: 100 }, contract: "Per month", ac: true, wifi: true, fridge: true, heater: true,
    parking: true, laundry: null, cctv: true, guard: null, pets: null, furniture: true, verified: "2026-12-05", rooms: 4, x: 12, y: 74 }
];
