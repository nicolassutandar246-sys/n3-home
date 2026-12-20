// N3 Home: mode latihan. Data contoh yang hanya ada di HP ini dan hilang saat keluar.
// Tidak ada yang dikirim ke server atau Google Sheets.
window.N3Demo = (() => {
  const pad = n => String(n).padStart(2, "0");
  const now = new Date();
  const Y = now.getFullYear(), M = now.getMonth() + 1, T = now.getDate();
  const ym = (y, m) => { const d = new Date(y, m - 1, 1); return d.getFullYear() + "-" + pad(d.getMonth() + 1); };
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const dayIso = k => iso(new Date(Y, M - 1, T + k));
  const month = ym(Y, M), prev = ym(Y, M - 1);
  const dim = new Date(Y, M, 0).getDate();
  const dueIn = k => Math.min(Math.max(T + k, 1), dim);
  const clone = o => JSON.parse(JSON.stringify(o));
  let seq = 0;
  const uid = () => "demo-" + (++seq);

  // kode, lantai, kamar, penghuni, harga, jatuh tempo (selisih hari dari hari ini), deposit, check-out (hari lagi), sudah bayar bulan ini, tunggak bulan lalu
  const LIST = [
    ["B1", "Basement", "B1", "Budi", 2250000, -3, 1000000, null, false, true],
    ["B2", "Basement", "B2", "Sari", 2700000, 2, 1000000, 12, false],
    ["L1 K1", "Lantai 1", "K1", "Andre", 2700000, -10, 1000000, null, true],
    ["L1 K2", "Lantai 1", "K2"], ["L1 K3", "Lantai 1", "K3"],
    ["L1 K41", "Lantai 1", "K41", "Maya", 2800000, 0, 1000000, null, false],
    ["L1 K5", "Lantai 1", "K5"], ["L1 K6", "Lantai 1", "K6"],
    ["L1 K7", "Lantai 1", "K7", "Kevin", 2700000, 5, 1500000, null, false],
    ["L1 K8", "Lantai 1", "K8"],
    ["L1 K9", "Lantai 1", "K9", "Rina", 2500000, -6, 2300000, null, false],
    ["L2 K9", "Lantai 2", "K9", "Tono", 3000000, -15, 1500000, null, true],
    ["L2 K8", "Lantai 2", "K8", "Lia", 2500000, 9, 2300000, 40, false],
    ["L2 K7", "Lantai 2", "K7", "Dimas", 0, null, "", null, false],
    ["L2 K6", "Lantai 2", "K6", "Grace", 3000000, 1, 1500000, null, false],
    ["L2 K5", "Lantai 2", "K5", "Yoga", 3000000, 6, 1500000, null, false],
    ["L2 K42", "Lantai 2", "K42"],
    ["L2 K3", "Lantai 2", "K3", "Putri", 2500000, -1, 2300000, null, false],
    ["L2 K2", "Lantai 2", "K2"], ["L2 K1", "Lantai 2", "K1"],
  ];

  let S, prefs;
  function reset(p) {
    prefs = { theme: (p && p.theme) || "auto", big: true, simple: true, guided: false, owner: true, name: "" };
    const rooms = LIST.map((r, i) => {
      const full = !!r[3];
      return {
        row: 8 + i, code: r[0], floor: r[1], room: r[2], status: full ? "Terisi" : "Kosong",
        tenant: full ? r[3] : "", price: full ? r[4] : (r[0].indexOf("L2") === 0 ? 2800000 : 2500000),
        due: full && r[5] !== null ? dueIn(r[5]) : "", note: full && r[4] === 0 ? "Contoh kamar gratis" : "",
        wa: "", since: full ? iso(new Date(Y, M - 9 + (i % 5), 5)) : "",
        contractEnd: full && r[7] ? dayIso(r[7]) : "", deposit: full ? r[6] : "", depositIn: full && !!r[6],
      };
    });
    const history = [];
    const pay = (code, tenant, amount, m, date) => {
      const n = history.filter(h => h.month === m).length + 1;
      history.push({ date, code, month: m, tenant, amount, method: n % 3 ? "Transfer" : "Tunai", by: "Contoh", id: uid(), receipt: "N3-" + m.replace("-", "") + "-" + pad(n).padStart(4, "0") });
    };
    for (let k = 5; k >= 1; k--) {
      const m = ym(Y, M - k);
      LIST.forEach(r => {
        if (!r[3] || !r[4]) return;
        if (k === 1 && r[9]) return;
        pay(r[0], r[3], r[4], m, m + "-" + pad(Math.min(28, 2 + (r[0].length * 3) % 20)));
      });
    }
    LIST.forEach(r => { if (r[3] && r[4] && r[8]) pay(r[0], r[3], r[4], month, dayIso(-Math.min(T - 1, 3))); });
    const expenses = [];
    for (let k = 5; k >= 0; k--) {
      const m = ym(Y, M - k);
      expenses.push({ date: m + "-05", category: "Listrik", desc: "Token listrik gedung", room: "", amount: 2400000 + k * 90000, by: "Contoh", id: uid() });
      expenses.push({ date: m + "-07", category: "Wifi", desc: "Internet bulanan", room: "", amount: 650000, by: "Contoh", id: uid() });
      expenses.push({ date: m + "-10", category: "Kebersihan", desc: "Petugas kebersihan", room: "", amount: 1500000, by: "Contoh", id: uid() });
    }
    S = {
      rooms, history, expenses,
      deposits: [{ date: dayIso(-8), code: "L2 K1", tenant: "Rudi", deposit: 1500000, refund: 1300000, cut: 200000, reason: "Kunci hilang" }],
      repairs: [
        { date: dayIso(-2), room: "L1 K7", issue: "AC kurang dingin", status: "Dilaporkan", cost: "", done: "", by: "Contoh", id: uid() },
        { date: dayIso(-5), room: "L2 K5", issue: "Keran kamar mandi bocor", status: "Dikerjakan", cost: "", done: "", by: "Contoh", id: uid() },
      ],
      leads: [{ date: dayIso(-1), name: "Dewi", wa: "", source: "Instagram", room: "L1 K2", moveIn: dayIso(10), status: "Survei", note: "Mau lihat kamar hari Sabtu", id: uid() }],
    };
  }

  function data() {
    const keys = new Set(S.history.map(h => h.code + "|" + h.month));
    const rooms = S.rooms.map(r => {
      const full = r.status === "Terisi";
      const free = full && r.price === 0;
      const arrears = full && !free && (!r.since || r.since.slice(0, 7) <= prev) && !keys.has(r.code + "|" + prev) ? [{ month: prev, amount: Number(r.price) || 0 }] : [];
      return { ...r, paid: full && (free || keys.has(r.code + "|" + month)), free, arrears };
    });
    return clone({
      rooms, history: S.history.slice().reverse(), expenses: S.expenses.slice().reverse(), deposits: S.deposits.slice().reverse(),
      repairs: S.repairs.slice().reverse(), leads: S.leads.slice().reverse(), prefs,
      categories: ["Listrik", "Air", "Wifi", "Kebersihan", "Perbaikan", "Gaji", "Pajak", "Lainnya"],
      sources: ["Instagram", "WhatsApp", "Teman", "Lainnya"],
      month, today: T, todayIso: iso(now), daysInMonth: dim, me: "Latihan", owner: true, sheetUrl: "",
    });
  }

  const del = (list, id) => { const i = list.findIndex(x => x.id === id); if (i >= 0) list.splice(i, 1); };
  const A = {
    getData: () => data(),
    setPrefs: o => { ["theme", "big", "simple", "guided", "name"].forEach(k => { if (o[k] !== undefined) prefs[k] = o[k]; }); return clone(prefs); },
    logout: () => ({}),
    addPayment: p => {
      const r = S.rooms.find(x => x.code === p.code);
      if (!r) throw new Error("Kamar tidak ditemukan.");
      if (!(Number(p.amount) > 0)) throw new Error("Jumlah pembayaran harus lebih dari 0.");
      const n = S.history.filter(h => h.month === p.month).length + 1;
      const id = uid();
      S.history.push({ date: p.date || iso(now), code: r.code, month: p.month, tenant: r.tenant, amount: Number(p.amount), method: p.method || "Transfer", by: "Latihan", id, receipt: "N3-" + p.month.replace("-", "") + "-" + String(n).padStart(4, "0") });
      return { data: data(), id };
    },
    deletePayment: a => { del(S.history, a.id); return data(); },
    addExpense: e => {
      if (!(Number(e.amount) > 0)) throw new Error("Jumlah pengeluaran harus lebih dari 0.");
      S.expenses.push({ date: e.date || iso(now), category: e.category || "Lainnya", desc: e.desc || "", room: e.room || "", amount: Number(e.amount), by: "Latihan", id: uid() });
      return data();
    },
    deleteExpense: a => { del(S.expenses, a.id); return data(); },
    addRepair: o => {
      if (!String(o.issue || "").trim()) throw new Error("Tulis dulu masalahnya.");
      S.repairs.push({ date: o.date || iso(now), room: o.room || "", issue: o.issue.trim(), status: "Dilaporkan", cost: "", done: "", by: "Latihan", id: uid() });
      return data();
    },
    updateRepair: o => {
      const x = S.repairs.find(y => y.id === o.id); if (!x) throw new Error("Data perbaikan tidak ditemukan.");
      if (o.status) x.status = o.status;
      if (o.status === "Selesai") {
        x.done = iso(now); x.cost = o.cost === "" || o.cost === undefined ? "" : Number(o.cost);
        if (Number(x.cost) > 0) S.expenses.push({ date: iso(now), category: "Perbaikan", desc: x.issue, room: x.room, amount: Number(x.cost), by: "Latihan", id: uid() });
      }
      return data();
    },
    deleteRepair: a => { del(S.repairs, a.id); return data(); },
    saveLead: o => {
      if (!String(o.name || "").trim()) throw new Error("Nama calon penghuni wajib diisi.");
      const x = S.leads.find(y => y.id === o.id);
      const v = { name: o.name.trim(), wa: o.wa || "", source: o.source || "Lainnya", room: o.room || "", moveIn: o.moveIn || "", status: o.status || "Baru", note: o.note || "" };
      if (x) Object.assign(x, v); else S.leads.push({ date: iso(now), id: uid(), ...v });
      return data();
    },
    deleteLead: a => { del(S.leads, a.id); return data(); },
    saveRoom: o => {
      const r = S.rooms.find(x => x.row === o.row && x.code === o.code); if (!r) throw new Error("Kamar tidak ditemukan.");
      const full = o.status === "Terisi";
      if (r.status === "Terisi" && !full) {
        const held = r.depositIn ? Number(r.deposit) || 0 : 0;
        const refund = o.vacate ? Math.min(held, Math.max(0, Number(o.vacate.refund) || 0)) : held;
        S.deposits.push({ date: iso(now), code: r.code, tenant: r.tenant, deposit: held, refund, cut: held - refund, reason: (o.vacate && o.vacate.reason) || "" });
      }
      const num = v => v === "" || v === null || v === undefined ? "" : Math.max(0, Number(v) || 0);
      Object.assign(r, {
        status: full ? "Terisi" : "Kosong", tenant: full ? String(o.tenant || "") : "", price: num(o.price),
        due: full && o.due ? Math.min(Math.max(Number(o.due), 1), 31) : "", note: String(o.note || ""),
        wa: full ? String(o.wa || "").replace(/[^\d+]/g, "") : "", since: full ? o.since || "" : "", contractEnd: full ? o.contractEnd || "" : "",
        deposit: full ? num(o.deposit) : "", depositIn: full && !!o.depositIn,
      });
      return data();
    },
    moveTenant: o => {
      const a = S.rooms.find(x => x.row === o.fromRow), b = S.rooms.find(x => x.row === o.toRow);
      if (!a || !b || b.status === "Terisi") throw new Error("Kamar tujuan harus kosong.");
      ["status", "tenant", "price", "due", "note", "wa", "since", "contractEnd", "deposit", "depositIn"].forEach(k => { b[k] = a[k]; });
      S.history.forEach(h => { if (h.code === a.code && h.tenant === a.tenant) h.code = b.code; });
      Object.assign(a, { status: "Kosong", tenant: "", due: "", note: "", wa: "", since: "", contractEnd: "", deposit: "", depositIn: false });
      return data();
    },
  };

  return {
    start: p => reset(p),
    call: (fn, args) => new Promise((ok, no) => setTimeout(() => {
      try { if (!S) reset(); const f = A[fn]; if (!f) throw new Error("Tidak tersedia di mode latihan."); ok(f(args || {})); } catch (e) { no(e); }
    }, 160)),
  };
})();
