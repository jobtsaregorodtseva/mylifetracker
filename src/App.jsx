import { useState, useMemo, useCallback, useEffect } from "react";

const load = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const useP = (k, init) => {
  const [s, setS] = useState(() => { const sv = load(k, null); return sv !== null ? sv : (typeof init === "function" ? init() : init); });
  useEffect(() => { save(k, s); }, [k, s]);
  return [s, setS];
};

const C = {
  bg: "#0f0f0e", bg2: "#161615", sf: "#1c1c1b", sfA: "#232322",
  bd: "#2e2e2c", bdL: "#3d3d3a",
  gold: "#c9a84c", goldS: "rgba(201,168,76,0.10)",
  grn: "#5cb87a", grnS: "rgba(92,184,122,0.10)",
  blu: "#5b9bd5", bluS: "rgba(91,155,213,0.10)",
  ros: "#c97b8b", rosS: "rgba(201,123,139,0.10)",
  org: "#d49a53", orgS: "rgba(212,154,83,0.10)",
  cyn: "#53b8b8", cynS: "rgba(83,184,184,0.10)",
  txt: "#e5e3df", txS: "#a09d96", txD: "#6b6862",
};
const F = { d: "'Cormorant Garamond',Georgia,serif", b: "'Outfit','Segoe UI',sans-serif", m: "'JetBrains Mono',monospace" };

const woMap = { 1: "силовая", 2: "кардио", 3: "растяжка", 4: "кардио", 5: "силовая" };
const baseH = [
  { key: "sleep", text: "Сон 9ч по режиму", cat: "сон" },
  { key: "charge", text: "Утренняя зарядка", cat: "движение" },
  { key: "steps", text: "10 000 шагов", cat: "движение" },
  { key: "care", text: "Уход (лицо + тело)", cat: "уход" },
];

const fbEx = [
  { name: "Приседания (Смит/гоблет)", dR: 12 }, { name: "Жим гантелей лёжа", dR: 12 },
  { name: "Румынская тяга", dR: 12 }, { name: "Тяга верхнего блока", dR: 12 },
  { name: "Жим гантелей сидя", dR: 12 }, { name: "Выпады с гантелями", dR: 10 },
  { name: "Ягодичный мостик", dR: 15 }, { name: "Планка (сек)", dR: 30 },
  { name: "Скручивания", dR: 15 },
];

const pCol = {
  работа: { c: C.blu, bg: C.bluS }, осколки: { c: C.ros, bg: C.rosS },
  кодинг: { c: C.gold, bg: C.goldS }, личное: { c: C.cyn, bg: C.cynS },
  салон: { c: C.ros, bg: C.rosS }, питание: { c: C.grn, bg: C.grnS },
  здоровье: { c: C.grn, bg: C.grnS }, ревью: { c: C.org, bg: C.orgS },
  финансы: { c: C.gold, bg: C.goldS }, психотерапия: { c: C.cyn, bg: C.cynS },
};

// Only user-specified prefilled tasks
const preTasks = {};

// Helper: salon schedule
const salonWeeklyMassage = (dateStr) => {
  const d = new Date(dateStr + "T12:00:00");
  // massage every wednesday-ish (spread across weeks)
  return d.getDay() === 3; // ср
};
const salonMonthlyManicure = (dateStr) => {
  const d = new Date(dateStr + "T12:00:00");
  return d.getDate() >= 10 && d.getDate() <= 14 && d.getDay() === 6; // ~2я сб месяца
};
const salonMonthlyLaser = (dateStr) => {
  const d = new Date(dateStr + "T12:00:00");
  return d.getDate() >= 24 && d.getDate() <= 28 && d.getDay() === 6; // ~4я сб
};

function genDays() {
  const days = {};
  let cur = new Date(2026, 2, 8);
  const end = new Date(2026, 3, 30);
  while (cur <= end) {
    const k = cur.toISOString().split("T")[0];
    const dow = cur.getDay();
    const dowRu = ["вс","пн","вт","ср","чт","пт","сб"][dow];
    const habits = baseH.map(h => ({ id: `${k}_${h.key}`, text: h.text, cat: h.cat, done: false }));
    if (cur >= new Date(2026, 3, 1)) habits.push({ id: `${k}_food`, text: "Питание по меню + КБЖУ", cat: "питание", done: false });
    if (cur >= new Date(2026, 3, 17)) habits.push({ id: `${k}_nosmoke`, text: "🚭 Без никотина", cat: "здоровье", done: false });
    const wo = woMap[dow] || null;

    // Prefilled tasks
    const tasks = [];

    // User-specified tasks
    if (k === "2026-03-08") {
      tasks.push({ text: "Воронка 3ст, сайт (sgpt, смыслы)", project: "работа", time: "16:00-18:00" });
      tasks.push({ text: "Сайт ОВ (диз, лого, видео)", project: "осколки", time: "18:00-01:00" });
    }
    if (k === "2026-03-09") {
      tasks.push({ text: "Claude Code проект #1 + база знаний", project: "кодинг", time: "14:00-22:00" });
      tasks.push({ text: "Степа распаковка, ТТ КП, ком по базе; свой канал", project: "работа", time: "22:00-01:00" });
    }

    // Claude Code projects on weekends (sat-sun) starting from week 2
    if (dow === 0 && cur >= new Date(2026, 2, 15) && cur <= new Date(2026, 3, 5)) {
      const weekNum = Math.floor((cur - new Date(2026, 2, 15)) / (7 * 86400000)) + 2;
      tasks.push({ text: `Claude Code проект #${weekNum} — деплой`, project: "кодинг" });
    }
    if (dow === 6 && cur >= new Date(2026, 2, 14) && cur <= new Date(2026, 3, 4)) {
      const weekNum = Math.floor((cur - new Date(2026, 2, 14)) / (7 * 86400000)) + 2;
      tasks.push({ text: `Claude Code проект #${weekNum}`, project: "кодинг" });
    }

    // Oskolki: every saturday 3h
    if (dow === 6 && cur >= new Date(2026, 2, 14)) {
      tasks.push({ text: "Осколки: контент-планы + аналитика (3ч)", project: "осколки" });
    }

    // Salon
    if (salonWeeklyMassage(k)) tasks.push({ text: "Салон: массаж", project: "салон" });
    if (salonMonthlyManicure(k)) tasks.push({ text: "Салон: маникюр", project: "салон" });
    if (salonMonthlyLaser(k)) tasks.push({ text: "Салон: лазерная эпиляция", project: "салон" });

    // Smoking
    if (k === "2026-04-17") tasks.push({ text: "🚭 ДЕНЬ БЕЗ КУРЕНИЯ #1", project: "здоровье" }, { text: "Свидание ❤️", project: "личное" });

    // Psychotherapy weekly from late april (saturdays)
    if (cur >= new Date(2026, 3, 25) && dow === 6) {
      tasks.push({ text: "Психотерапия", project: "психотерапия" });
    }

    days[k] = {
      date: k, dow: dowRu, habits, workout: wo,
      tasks: tasks.map((t, i) => ({ ...t, id: `${k}_t${i}`, done: false, prefilled: true })),
    };
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}

// ─── Year goals ───
const yearGoals = [
  { sphere: "Здоровье + Красота", color: C.grn, cats: [
    { n: "Питание", items: [{ t: "Еда 3+2р/день по расписанию", m: "апрель →" },{ t: "400-500г овощей/фруктов", m: "апрель →" },{ t: "КБЖУ по меню", m: "апрель →" },{ t: "Готовка 3р/нед", m: "апрель →" }]},
    { n: "Движение", items: [{ t: "10к шагов", m: "март →" },{ t: "2 силовые фулбади (пн,пт)", m: "март →" },{ t: "2 кардио (вт,чт)", m: "март →" },{ t: "1 растяжка (ср)", m: "март →" },{ t: "Зарядка", m: "март →" }]},
    { n: "Сон", items: [{ t: "Режим 9ч", m: "март →" },{ t: "Гигиена сна", m: "март →" }]},
    { n: "Врачи", items: [{ t: "Стоматолог ~50-60к", m: "лето" },{ t: "Психотерапия 1р/нед", m: "конец апреля →" }]},
    { n: "Уход", items: [{ t: "Ежедневный уход", m: "март →" },{ t: "Салицилка → ретинол", m: "март →" }]},
    { n: "Салон", items: [{ t: "Лазерная эпиляция 1р/мес", m: "март →" },{ t: "Массаж 1р/нед", m: "март →" },{ t: "Маникюр 1р/мес", m: "март →" }]},
  ]},
  { sphere: "Финансы + Карьера", color: C.gold, cats: [
    { n: "Карьера", items: [{ t: "Работать → повышение", m: "весь год" },{ t: "Конференция — ассистент", m: "2026" }]},
    { n: "Веб-кодинг", items: [{ t: "Портфолио 5+ проектов", m: "март" },{ t: "Сайт на Timeweb", m: "март" },{ t: "Доход +40к/мес", m: "апрель →" }]},
    { n: "Финансы", items: [{ t: "25% → комп (400-500к)", m: "апрель →" },{ t: "25% → отпуск Владивосток", m: "→ август" }]},
    { n: "Осколки", items: [{ t: "Контент-планы ТГ (сб 3ч)", m: "март →" },{ t: "Арт-директора", m: "апрель →" }]},
  ]},
  { sphere: "Личное", color: C.cyn, cats: [
    { n: "2026", items: [{ t: "Бросить курить", m: "17 апреля" },{ t: "Права А+Б+межд.", m: "лето" },{ t: "Сессия универа", m: "июнь" },{ t: "Владивосток", m: "август" }]},
    { n: "Будущее", items: [{ t: "Санаторий чекап ~100к", m: "2027" },{ t: "Мотоцикл", m: "после компа" },{ t: "Психотерапия маме", m: "после стаб. дохода" }]},
  ]},
];

const monthFocus = { 2: { n: "Март", f: "Спорт + Салон + Сон · Портфолио Claude Code · Осколки" }, 3: { n: "Апрель", f: "Питание · Бросить курить (17.04) · Психотерапия · Первый доход кодинг" }};

// ─── Components ───
const Chk = ({ on, set, c = C.gold }) => <button onClick={set} style={{ width: 20, height: 20, borderRadius: 6, flexShrink: 0, border: `2px solid ${on ? c : C.bd}`, background: on ? c : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s" }}>{on && <span style={{ color: C.bg, fontSize: 11, fontWeight: 700 }}>✓</span>}</button>;
const Bg = ({ t, c, bg }) => <span style={{ fontFamily: F.m, fontSize: 9, color: c, background: bg, padding: "2px 7px", borderRadius: 5, letterSpacing: .5, whiteSpace: "nowrap" }}>{t}</span>;
const Lb = ({ children }) => <div style={{ fontFamily: F.m, fontSize: 10, color: C.txD, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8, marginTop: 18 }}>{children}</div>;
const Bt = ({ children, on, click, c = C.gold }) => <button onClick={click} style={{ padding: "6px 13px", borderRadius: 8, border: "none", background: on ? `${c}18` : "transparent", color: on ? c : C.txD, fontFamily: F.b, fontSize: 12, fontWeight: on ? 600 : 400, cursor: "pointer", whiteSpace: "nowrap" }}>{children}</button>;
const Inp = ({ value, set, ph, style: s = {} }) => <input value={value} onChange={e => set(e.target.value)} placeholder={ph} style={{ background: C.sfA, border: `1px solid ${C.bd}`, borderRadius: 6, color: C.txt, fontFamily: F.b, fontSize: 13, padding: "8px 10px", outline: "none", width: "100%", ...s }} />;
const NInp = ({ value, set, w = 60, ph }) => <input type="number" value={value} onChange={e => set(e.target.value)} placeholder={ph} style={{ background: C.sfA, border: `1px solid ${C.bd}`, borderRadius: 6, color: C.txt, fontFamily: F.m, fontSize: 12, padding: "6px 8px", outline: "none", width: w, textAlign: "center" }} />;
const PBar = ({ val, max, c, label }) => { const p = max > 0 ? Math.min((val / max) * 100, 100) : 0; return <div style={{ marginBottom: 16 }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}><span style={{ fontFamily: F.b, fontSize: 13, color: C.txt }}>{label}</span><span style={{ fontFamily: F.m, fontSize: 12, color: c }}>{Math.round(val).toLocaleString()} / {max.toLocaleString()} ₽</span></div><div style={{ height: 8, background: C.bd, borderRadius: 4, overflow: "hidden" }}><div style={{ height: "100%", width: `${p}%`, background: c, borderRadius: 4, transition: "width .4s" }} /></div><div style={{ fontFamily: F.m, fontSize: 10, color: C.txD, marginTop: 2, textAlign: "right" }}>{Math.round(p)}%</div></div>; };
const SliderRow = ({ label, value, set, c }) => <div style={{ marginBottom: 12 }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}><span style={{ fontFamily: F.b, fontSize: 13, color: C.txt }}>{label}</span><span style={{ fontFamily: F.m, fontSize: 14, fontWeight: 600, color: c }}>{value || "—"}</span></div><input type="range" min={1} max={10} value={value || 5} onChange={e => set(Number(e.target.value))} style={{ width: "100%", accentColor: c }} /></div>;

// ─── MAIN ───
export default function App() {
  const [days, setDays] = useP("lt4_days", genDays);
  const [userTasks, setUserTasks] = useP("lt4_utasks", {});
  const [sel, setSel] = useState("2026-03-08");
  const [topTab, setTopTab] = useState("plan");
  const [planSub, setPlanSub] = useState("day");

  const [finE, setFinE] = useP("lt4_fin", []);
  const [finF, setFinF] = useState({ type: "income", amount: "", category: "", note: "" });
  const finCats = { income: ["ЗП основная", "Веб-кодинг", "Другое"], expense: ["Здоровье и красота", "Claude", "Доп. расходы", "Трава", "Еда", "Транспорт", "Другое"] };

  const [woLog, setWoLog] = useP("lt4_wo", {});
  const [spDate, setSpDate] = useState("2026-03-09");
  const [spSub, setSpSub] = useState("log");

  const [reports, setReports] = useP("lt4_rep", {});
  const [thoughts, setThoughts] = useP("lt4_tho", {});
  const [dDate, setDDate] = useState("2026-03-08");
  const [dSub, setDSub] = useState("report");
  const [thoInp, setThoInp] = useState("");

  // Task add/edit state
  const [addingTask, setAddingTask] = useState(false);
  const [newTask, setNewTask] = useState({ text: "", project: "работа", time: "" });
  const [editingTask, setEditingTask] = useState(null);

  const allDates = useMemo(() => Object.keys(days).sort(), [days]);
  const dObj = new Date(sel + "T12:00:00");
  const mN = { 2: "Март", 3: "Апрель" };

  const getWeek = useCallback((ds) => {
    const d = new Date(ds + "T12:00:00"); const dow = d.getDay();
    const mon = new Date(d); mon.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1));
    return Array.from({ length: 7 }, (_, i) => { const dd = new Date(mon); dd.setDate(mon.getDate() + i); return dd.toISOString().split("T")[0]; });
  }, []);
  const wkDates = useMemo(() => getWeek(sel), [sel, getWeek]);
  const nav = (dir) => { const i = allDates.indexOf(sel); if (allDates[i + dir]) setSel(allDates[i + dir]); };

  const toggle = (type, id) => {
    setDays(p => { const nd = { ...p }, day = { ...nd[sel] };
      if (type === "habit") day.habits = day.habits.map(h => h.id === id ? { ...h, done: !h.done } : h);
      else day.tasks = day.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
      nd[sel] = day; return nd;
    });
  };
  const toggleUT = (id) => {
    setUserTasks(p => {
      const nd = { ...p }; const arr = [...(nd[sel] || [])];
      const idx = arr.findIndex(t => t.id === id);
      if (idx >= 0) { arr[idx] = { ...arr[idx], done: !arr[idx].done }; nd[sel] = arr; }
      return nd;
    });
  };

  const addUserTask = () => {
    if (!newTask.text.trim()) return;
    setUserTasks(p => {
      const nd = { ...p }; const arr = [...(nd[sel] || [])];
      arr.push({ ...newTask, id: `u_${Date.now()}`, done: false });
      nd[sel] = arr; return nd;
    });
    setNewTask({ text: "", project: "работа", time: "" }); setAddingTask(false);
  };
  const deleteUserTask = (id) => {
    setUserTasks(p => { const nd = { ...p }; nd[sel] = (nd[sel] || []).filter(t => t.id !== id); return nd; });
  };
  const allTasks = (date) => [...(days[date]?.tasks || []), ...(userTasks[date] || [])];

  // Finance
  const totI = finE.filter(e => e.type === "income").reduce((a, e) => a + +e.amount, 0);
  const totX = finE.filter(e => e.type === "expense").reduce((a, e) => a + +e.amount, 0);
  const bal = totI - totX;
  const compS = finE.filter(e => e.category === "→ Комп").reduce((a, e) => a + +e.amount, 0);
  const tripS = finE.filter(e => e.category === "→ Владивосток").reduce((a, e) => a + +e.amount, 0);

  // Sport dates
  const spAll = allDates.filter(d => { const dw = new Date(d + "T12:00:00").getDay(); return woMap[dw] === "силовая"; });

  const curReport = reports[dDate] || { mood: 5, energy: 5, anxiety: 5, sleep: 5, productivity: 5, good: "", summary: "" };
  const setReport = (field, val) => setReports(p => ({ ...p, [dDate]: { ...curReport, [field]: val } }));

  // Chart data for diary dashboard
  const reportDates = allDates.filter(d => reports[d]);

  const css = `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=Outfit:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
*{box-sizing:border-box;margin:0;padding:0}
::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:${C.bg}}::-webkit-scrollbar-thumb{background:${C.bd};border-radius:2px}
input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none}textarea::placeholder,input::placeholder{color:${C.txD}}
input[type=range]{height:6px;border-radius:3px}`;

  // ─── PLAN: DAY ───
  const renderDay = () => {
    const dayD = days[sel]; if (!dayD) return null;
    const uT = userTasks[sel] || [];
    const allT = [...dayD.tasks, ...uT];
    const hD = dayD.habits.filter(h => h.done).length;
    const tD = allT.filter(t => t.done).length;
    const tot = dayD.habits.length + allT.length;
    const dn = hD + tD;
    const pct = tot > 0 ? Math.round((dn / tot) * 100) : 0;
    const projKeys = ["работа","кодинг","осколки","салон","питание","здоровье","личное","ревью","финансы","психотерапия"];

    return <div style={{ animation: "fadeIn .3s" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <span style={{ fontFamily: F.m, fontSize: 11, color: C.txS }}>{dn}/{tot}</span>
        <span style={{ fontFamily: F.m, fontSize: 11, color: pct === 100 ? C.grn : C.gold }}>{pct}%</span>
      </div>
      <div style={{ height: 5, background: C.bd, borderRadius: 3, overflow: "hidden", marginBottom: 4 }}>
        <div style={{ height: "100%", width: `${pct}%`, borderRadius: 3, transition: "width .4s", background: pct === 100 ? C.grn : C.gold }} />
      </div>

      <Lb>привычки · {hD}/{dayD.habits.length}</Lb>
      {dayD.habits.map(h => <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 10px", background: h.done ? C.grnS : "transparent", borderRadius: 7, marginBottom: 2 }}>
        <Chk on={h.done} set={() => toggle("habit", h.id)} c={C.grn} />
        <span style={{ fontFamily: F.b, fontSize: 13, flex: 1, color: h.done ? C.txD : C.txt, textDecoration: h.done ? "line-through" : "none" }}>{h.text}</span>
        <Bg t={h.cat} c={C.txD} bg={C.sfA} />
      </div>)}

      {dayD.workout && <>
        <Lb>тренировка — {dayD.workout}</Lb>
        <div style={{ fontFamily: F.b, fontSize: 13, color: C.txS, padding: "10px 12px", background: C.sfA, borderRadius: 8, border: `1px solid ${C.bd}` }}>
          {dayD.workout === "силовая" ? "🏋️ Силовая фулбади → записать в Спорт" : dayD.workout === "кардио" ? "🏃 Кардио 30-40 мин" : "🧘 Растяжка 30-40 мин"}
        </div>
      </>}

      <Lb>задачи · {tD}/{allT.length}</Lb>
      {allT.map(t => {
        const pc = pCol[t.project] || { c: C.txS, bg: C.sfA };
        const isUser = t.id?.startsWith("u_");
        return <div key={t.id} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "9px 10px", borderLeft: `3px solid ${pc.c}`, borderRadius: 7, marginBottom: 3, background: t.done ? `${pc.c}06` : "transparent" }}>
          <Chk on={t.done} set={() => isUser ? toggleUT(t.id) : toggle("task", t.id)} c={pc.c} />
          <div style={{ flex: 1 }}>
            <span style={{ fontFamily: F.b, fontSize: 13, color: t.done ? C.txD : C.txt, textDecoration: t.done ? "line-through" : "none" }}>{t.text}</span>
            {t.time && <div style={{ fontFamily: F.m, fontSize: 10, color: C.txD, marginTop: 2 }}>⏰ {t.time}</div>}
          </div>
          <Bg t={t.project} c={pc.c} bg={pc.bg} />
          {isUser && <button onClick={() => deleteUserTask(t.id)} style={{ background: "transparent", border: "none", color: C.txD, cursor: "pointer", fontSize: 14, padding: "0 4px" }}>×</button>}
        </div>;
      })}

      {/* Add task */}
      {!addingTask ? (
        <button onClick={() => setAddingTask(true)} style={{ fontFamily: F.m, fontSize: 12, color: C.gold, background: "transparent", border: `1px dashed ${C.bd}`, borderRadius: 8, padding: "10px", width: "100%", cursor: "pointer", marginTop: 8 }}>+ Добавить задачу</button>
      ) : (
        <div style={{ background: C.sf, borderRadius: 10, padding: 14, border: `1px solid ${C.bd}`, marginTop: 8 }}>
          <Inp value={newTask.text} set={v => setNewTask(p => ({ ...p, text: v }))} ph="Что сделать?" />
          <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
            {projKeys.map(pk => <Bt key={pk} on={newTask.project === pk} click={() => setNewTask(p => ({ ...p, project: pk }))} c={(pCol[pk]||{}).c || C.gold}>{pk}</Bt>)}
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
            <Inp value={newTask.time} set={v => setNewTask(p => ({ ...p, time: v }))} ph="Время (необяз.)" style={{ flex: 1 }} />
            <button onClick={addUserTask} style={{ background: C.gold, color: C.bg, border: "none", borderRadius: 6, padding: "8px 16px", fontFamily: F.b, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>+</button>
            <button onClick={() => setAddingTask(false)} style={{ background: "transparent", border: `1px solid ${C.bd}`, borderRadius: 6, padding: "8px 12px", color: C.txD, cursor: "pointer", fontFamily: F.b, fontSize: 13 }}>✕</button>
          </div>
        </div>
      )}
    </div>;
  };

  // ─── PLAN: WEEK ───
  const renderWeek = () => <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 6, animation: "fadeIn .3s" }}>
    {["пн","вт","ср","чт","пт","сб","вс"].map(d => <div key={d} style={{ fontFamily: F.m, fontSize: 10, color: C.txD, textAlign: "center", padding: 4 }}>{d}</div>)}
    {wkDates.map(date => {
      const d = days[date]; if (!d) return <div key={date} />;
      const dd = new Date(date + "T12:00:00");
      const aT = allTasks(date);
      const tot = d.habits.length + aT.length;
      const dn = d.habits.filter(h => h.done).length + aT.filter(t => t.done).length;
      const p = tot > 0 ? Math.round((dn / tot) * 100) : 0;
      return <button key={date} onClick={() => { setSel(date); setPlanSub("day"); }} style={{ background: date === sel ? C.goldS : C.sf, borderRadius: 10, padding: "12px 6px", textAlign: "center", border: `1px solid ${date === sel ? C.gold : p === 100 ? C.grn : C.bd}`, cursor: "pointer" }}>
        <div style={{ fontFamily: F.d, fontSize: 20, color: date === sel ? C.gold : C.txt, fontWeight: 700 }}>{dd.getDate()}</div>
        <div style={{ fontFamily: F.m, fontSize: 16, fontWeight: 600, marginTop: 4, color: p === 100 ? C.grn : p > 50 ? C.gold : C.txD }}>{p}%</div>
        <div style={{ fontFamily: F.m, fontSize: 9, color: C.txD, marginTop: 2 }}>{dn}/{tot}</div>
        {d.workout && <div style={{ fontFamily: F.m, fontSize: 8, color: C.gold, marginTop: 3, background: C.goldS, borderRadius: 3, padding: "1px 4px" }}>{d.workout}</div>}
      </button>;
    })}
  </div>;

  // ─── PLAN: MONTH ───
  const renderMonth = () => {
    const m = dObj.getMonth();
    const mD = monthFocus[m] || monthFocus[2];
    const monthDates = allDates.filter(d => new Date(d + "T12:00:00").getMonth() === m);
    const first = new Date(monthDates[0] + "T12:00:00");
    const off = first.getDay() === 0 ? 6 : first.getDay() - 1;
    return <div style={{ animation: "fadeIn .3s" }}>
      <div style={{ background: C.goldS, borderRadius: 10, padding: "14px 16px", border: `1px solid ${C.gold}20`, marginBottom: 20 }}>
        <div style={{ fontFamily: F.m, fontSize: 11, color: C.gold, marginBottom: 4 }}>ФОКУС {mD.n.toUpperCase()}</div>
        <div style={{ fontFamily: F.b, fontSize: 14, color: C.txt, lineHeight: 1.6 }}>{mD.f}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4 }}>
        {["пн","вт","ср","чт","пт","сб","вс"].map(d => <div key={d} style={{ fontFamily: F.m, fontSize: 9, color: C.txD, textAlign: "center", padding: 2 }}>{d}</div>)}
        {Array.from({ length: off }, (_, i) => <div key={`e${i}`} />)}
        {monthDates.map(date => {
          const d = days[date]; if (!d) return null;
          const dd = new Date(date + "T12:00:00");
          const aT = allTasks(date);
          const tot = d.habits.length + aT.length;
          const dn = d.habits.filter(h => h.done).length + aT.filter(t => t.done).length;
          const p = tot > 0 ? Math.round((dn / tot) * 100) : 0;
          return <button key={date} onClick={() => { setSel(date); setPlanSub("day"); }} style={{ background: C.sf, borderRadius: 8, padding: "8px 2px", textAlign: "center", border: `1px solid ${p === 100 ? C.grn : C.bd}`, cursor: "pointer", minHeight: 52 }}>
            <div style={{ fontFamily: F.b, fontSize: 13, color: C.txt, fontWeight: 600 }}>{dd.getDate()}</div>
            <div style={{ fontFamily: F.m, fontSize: 11, color: p === 100 ? C.grn : p > 0 ? C.gold : C.txD, marginTop: 2 }}>{p}%</div>
          </button>;
        })}
      </div>
    </div>;
  };

  // ─── PLAN: YEAR ───
  const renderYear = () => {
    const ms = [{ n: "Март", f: "Спорт + Салон + Сон, Портфолио Claude Code, Осколки", a: true },{ n: "Апрель", f: "Питание, Бросить курить (17.04), Психотерапия, Первый доход кодинг" },{ n: "Май", f: "Питание, Кодинг (клиенты), Психотерапия, Осколки" },{ n: "Июнь", f: "Сессия универа, Стоматолог, Кодинг (стаб. доход)" },{ n: "Июль-Август", f: "Автошкола, Стоматолог, Отпуск Владивосток (август)" },{ n: "Сент-Дек", f: "Стабилизация 100к, Конференция, Накопления на комп" }];
    return <div style={{ animation: "fadeIn .3s" }}>
      <div style={{ fontFamily: F.d, fontSize: 22, fontWeight: 700, marginBottom: 16 }}>2026 — Дорожная карта</div>
      <div style={{ position: "relative", paddingLeft: 24, marginBottom: 28 }}>
        <div style={{ position: "absolute", left: 8, top: 0, bottom: 0, width: 2, background: `linear-gradient(to bottom,${C.gold},${C.grn},${C.blu})` }} />
        {ms.map((m, i) => <div key={i} style={{ position: "relative", marginBottom: 16 }}>
          <div style={{ position: "absolute", left: -24, top: 4, width: 16, height: 16, borderRadius: "50%", background: m.a ? C.gold : C.sf, border: `2px solid ${m.a ? C.gold : C.bd}` }} />
          <div style={{ background: m.a ? C.goldS : C.sf, borderRadius: 8, padding: "12px 14px", border: `1px solid ${m.a ? C.gold : C.bd}` }}>
            <div style={{ fontFamily: F.m, fontSize: 10, color: m.a ? C.gold : C.txD, marginBottom: 3 }}>{m.n} {m.a && "← сейчас"}</div>
            <div style={{ fontFamily: F.b, fontSize: 13, color: C.txt, lineHeight: 1.5 }}>{m.f}</div>
          </div>
        </div>)}
      </div>
      <div style={{ fontFamily: F.d, fontSize: 20, fontWeight: 700, marginBottom: 14 }}>Цели Блок 1</div>
      {yearGoals.map((s, si) => <div key={si} style={{ marginBottom: 20 }}>
        <div style={{ fontFamily: F.b, fontSize: 14, fontWeight: 600, color: s.color, marginBottom: 8 }}><span style={{ width: 7, height: 7, borderRadius: "50%", background: s.color, display: "inline-block", marginRight: 6 }} />{s.sphere}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 8 }}>
          {s.cats.map((cat, ci) => <div key={ci} style={{ background: C.sf, borderRadius: 8, padding: "12px 14px", border: `1px solid ${C.bd}`, borderLeft: `3px solid ${s.color}` }}>
            <div style={{ fontFamily: F.b, fontSize: 12, fontWeight: 600, color: C.txt, marginBottom: 8 }}>{cat.n}</div>
            {cat.items.map((it, ii) => <div key={ii} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", gap: 6 }}>
              <span style={{ fontFamily: F.b, fontSize: 11, color: C.txS, flex: 1 }}>{it.t}</span>
              <Bg t={it.m} c={s.color} bg={`${s.color}15`} />
            </div>)}
          </div>)}
        </div>
      </div>)}
    </div>;
  };

  // ─── FINANCE ───
  const renderFin = () => <div style={{ animation: "fadeIn .3s" }}>
    <div style={{ fontFamily: F.d, fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Финансы</div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 20 }}>
      {[{ l: "Доход", v: totI, c: C.grn },{ l: "Расход", v: totX, c: C.ros },{ l: "Баланс", v: bal, c: bal >= 0 ? C.gold : C.ros }].map((x, i) => <div key={i} style={{ background: C.sf, borderRadius: 10, padding: 14, textAlign: "center", border: `1px solid ${C.bd}` }}>
        <div style={{ fontFamily: F.m, fontSize: 18, fontWeight: 600, color: x.c }}>{x.v.toLocaleString()}₽</div>
        <div style={{ fontFamily: F.b, fontSize: 11, color: C.txD, marginTop: 3 }}>{x.l}</div>
      </div>)}
    </div>
    <Lb>цели накоплений</Lb>
    <div style={{ background: C.sf, borderRadius: 10, padding: 16, border: `1px solid ${C.bd}`, marginBottom: 20 }}>
      <PBar val={compS} max={450000} c={C.gold} label="💻 Комп (400-500к)" />
      <PBar val={tripS} max={100000} c={C.cyn} label="✈️ Владивосток (август)" />
    </div>
    <Lb>добавить</Lb>
    <div style={{ background: C.sf, borderRadius: 10, padding: 14, border: `1px solid ${C.bd}`, marginBottom: 16 }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        <Bt on={finF.type === "income"} click={() => setFinF(p => ({ ...p, type: "income", category: "" }))} c={C.grn}>+ Доход</Bt>
        <Bt on={finF.type === "expense"} click={() => setFinF(p => ({ ...p, type: "expense", category: "" }))} c={C.ros}>− Расход</Bt>
        <Bt on={finF.type === "saving"} click={() => setFinF(p => ({ ...p, type: "saving", category: "" }))} c={C.gold}>→ Накопление</Bt>
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
        <NInp value={finF.amount} set={v => setFinF(p => ({ ...p, amount: v }))} w={100} ph="Сумма" />
        {finF.type === "saving" ? <div style={{ display: "flex", gap: 4 }}>{["→ Комп","→ Владивосток"].map(c => <Bt key={c} on={finF.category === c} click={() => setFinF(p => ({ ...p, category: c }))} c={C.gold}>{c}</Bt>)}</div>
        : <select value={finF.category} onChange={e => setFinF(p => ({ ...p, category: e.target.value }))} style={{ background: C.sfA, border: `1px solid ${C.bd}`, borderRadius: 6, color: C.txt, fontFamily: F.b, fontSize: 12, padding: "6px 8px" }}>
          <option value="">Категория</option>{(finCats[finF.type] || []).map(c => <option key={c} value={c}>{c}</option>)}</select>}
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        <Inp value={finF.note} set={v => setFinF(p => ({ ...p, note: v }))} ph="Заметка" style={{ flex: 1 }} />
        <button onClick={() => { if (!finF.amount) return; setFinE(p => [...p, { ...finF, id: Date.now(), date: new Date().toISOString().split("T")[0] }]); setFinF({ type: "income", amount: "", category: "", note: "" }); }} style={{ background: C.gold, color: C.bg, border: "none", borderRadius: 6, padding: "8px 16px", fontFamily: F.b, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>+</button>
      </div>
    </div>
    <Lb>история</Lb>
    {finE.length === 0 && <div style={{ fontFamily: F.b, fontSize: 13, color: C.txD, padding: 16, textAlign: "center" }}>Пока нет записей</div>}
    {[...finE].reverse().map(e => <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderBottom: `1px solid ${C.bd}20` }}>
      <span style={{ fontFamily: F.m, fontSize: 14, fontWeight: 600, color: e.type === "income" ? C.grn : e.type === "saving" ? C.gold : C.ros }}>{e.type === "income" ? "+" : e.type === "saving" ? "→" : "−"}{(+e.amount).toLocaleString()}₽</span>
      <span style={{ fontFamily: F.b, fontSize: 12, color: C.txS, flex: 1 }}>{e.category} {e.note && `· ${e.note}`}</span>
      <span style={{ fontFamily: F.m, fontSize: 10, color: C.txD }}>{e.date}</span>
    </div>)}
  </div>;

  // ─── SPORT ───
  const renderSport = () => {
    const log = woLog[spDate] || { exercises: fbEx.map(e => ({ name: e.name, sets: [{ weight: "", reps: e.dR, difficulty: "" }] })), note: "" };
    const spDObj = new Date(spDate + "T12:00:00");
    const spDow = spDObj.getDay();
    const woT = woMap[spDow] || null;
    const updEx = (ei, si, f, v) => { const nl = JSON.parse(JSON.stringify(log)); nl.exercises[ei].sets[si][f] = v; setWoLog(p => ({ ...p, [spDate]: nl })); };
    const addS = (ei) => { const nl = JSON.parse(JSON.stringify(log)); nl.exercises[ei].sets.push({ weight: "", reps: fbEx[ei]?.dR || 12, difficulty: "" }); setWoLog(p => ({ ...p, [spDate]: nl })); };
    const loggedDates = Object.keys(woLog).sort().reverse();

    return <div style={{ animation: "fadeIn .3s" }}>
      <div style={{ fontFamily: F.d, fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Спорт</div>
      <div style={{ display: "flex", gap: 4, marginBottom: 14 }}>
        <Bt on={spSub === "log"} click={() => setSpSub("log")}>Запись</Bt>
        <Bt on={spSub === "archive"} click={() => setSpSub("archive")}>Архив</Bt>
      </div>

      {spSub === "log" && <>
        <div style={{ display: "flex", gap: 4, overflowX: "auto", marginBottom: 14, paddingBottom: 4 }}>
          {spAll.map(d => { const dd = new Date(d + "T12:00:00"); const isSel = d === spDate; const has = !!woLog[d];
            return <button key={d} onClick={() => setSpDate(d)} style={{ padding: "6px 10px", borderRadius: 8, border: `1px solid ${isSel ? C.gold : C.bd}`, background: isSel ? C.goldS : has ? C.grnS : "transparent", cursor: "pointer", whiteSpace: "nowrap" }}>
              <div style={{ fontFamily: F.m, fontSize: 10, color: isSel ? C.gold : C.txD }}>{["вс","пн","вт","ср","чт","пт","сб"][dd.getDay()]}</div>
              <div style={{ fontFamily: F.b, fontSize: 13, fontWeight: 600, color: isSel ? C.gold : C.txt }}>{dd.getDate()}.{dd.getMonth() + 1}</div>
            </button>; })}
        </div>
        {woT === "силовая" && log.exercises.map((ex, ei) => <div key={ei} style={{ background: C.sf, borderRadius: 10, padding: 14, border: `1px solid ${C.bd}`, marginBottom: 8 }}>
          <div style={{ fontFamily: F.b, fontSize: 13, fontWeight: 600, color: C.txt, marginBottom: 8 }}>{ei + 1}. {ex.name}</div>
          <div style={{ display: "grid", gridTemplateColumns: "30px 65px 55px 1fr", gap: 4, marginBottom: 4 }}>
            <span style={{ fontFamily: F.m, fontSize: 9, color: C.txD }}>№</span>
            <span style={{ fontFamily: F.m, fontSize: 9, color: C.txD }}>Вес</span>
            <span style={{ fontFamily: F.m, fontSize: 9, color: C.txD }}>Повт</span>
            <span style={{ fontFamily: F.m, fontSize: 9, color: C.txD }}>Сложность</span>
          </div>
          {ex.sets.map((s, si) => <div key={si} style={{ display: "grid", gridTemplateColumns: "30px 65px 55px 1fr", gap: 4, marginBottom: 3, alignItems: "center" }}>
            <span style={{ fontFamily: F.m, fontSize: 12, color: C.txD, textAlign: "center" }}>{si + 1}</span>
            <NInp value={s.weight} set={v => updEx(ei, si, "weight", v)} w="100%" ph="—" />
            <NInp value={s.reps} set={v => updEx(ei, si, "reps", v)} w="100%" ph="12" />
            <div style={{ display: "flex", gap: 3 }}>{["легко","норм","тяжело"].map(d => <button key={d} onClick={() => updEx(ei, si, "difficulty", d)} style={{ flex: 1, padding: "4px 2px", borderRadius: 5, border: "none", cursor: "pointer", background: s.difficulty === d ? (d === "легко" ? C.grnS : d === "норм" ? C.goldS : C.rosS) : C.sfA, color: s.difficulty === d ? (d === "легко" ? C.grn : d === "норм" ? C.gold : C.ros) : C.txD, fontFamily: F.m, fontSize: 9 }}>{d}</button>)}</div>
          </div>)}
          <button onClick={() => addS(ei)} style={{ fontFamily: F.m, fontSize: 10, color: C.txD, background: "transparent", border: "none", cursor: "pointer", marginTop: 4 }}>+ подход</button>
        </div>)}
        {woT !== "силовая" && <div style={{ background: C.sf, borderRadius: 10, padding: 20, border: `1px solid ${C.bd}`, textAlign: "center", color: C.txS, fontFamily: F.b }}>{woT ? `${woT === "кардио" ? "🏃 Кардио" : "🧘 Растяжка"} — отметь в плане` : "Выходной 💛"}</div>}
      </>}

      {spSub === "archive" && <div>
        {loggedDates.length === 0 && <div style={{ fontFamily: F.b, fontSize: 13, color: C.txD, textAlign: "center", padding: 30 }}>Пока нет записей</div>}
        {loggedDates.map(date => {
          const lg = woLog[date]; const dd = new Date(date + "T12:00:00");
          return <div key={date} style={{ background: C.sf, borderRadius: 10, padding: 14, border: `1px solid ${C.bd}`, marginBottom: 10 }}>
            <div style={{ fontFamily: F.m, fontSize: 12, color: C.gold, marginBottom: 8 }}>{dd.getDate()}.{dd.getMonth() + 1}.{dd.getFullYear()} · {["вс","пн","вт","ср","чт","пт","сб"][dd.getDay()]}</div>
            {lg.exercises.map((ex, ei) => <div key={ei} style={{ marginBottom: 6 }}>
              <span style={{ fontFamily: F.b, fontSize: 12, color: C.txt }}>{ex.name}: </span>
              {ex.sets.map((s, si) => <span key={si} style={{ fontFamily: F.m, fontSize: 11, color: C.txS }}>{s.weight || "—"}кг×{s.reps}{s.difficulty ? ` (${s.difficulty})` : ""}{si < ex.sets.length - 1 ? " · " : ""}</span>)}
            </div>)}
          </div>;
        })}
      </div>}
    </div>;
  };

  // ─── DIARY ───
  const renderDiary = () => {
    const dDObj = new Date(dDate + "T12:00:00");
    const thoEntries = thoughts[dDate] || [];

    return <div style={{ animation: "fadeIn .3s" }}>
      <div style={{ fontFamily: F.d, fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Дневник</div>
      <div style={{ display: "flex", gap: 4, marginBottom: 14 }}>
        <Bt on={dSub === "report"} click={() => setDSub("report")}>Отчёт</Bt>
        <Bt on={dSub === "thoughts"} click={() => setDSub("thoughts")}>Мысли</Bt>
        <Bt on={dSub === "dashboard"} click={() => setDSub("dashboard")}>Аналитика</Bt>
      </div>

      {/* Date nav */}
      {(dSub === "report" || dSub === "thoughts") && <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <button onClick={() => { const i = allDates.indexOf(dDate); if (allDates[i - 1]) setDDate(allDates[i - 1]); }} style={{ background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 8, color: C.txt, padding: "6px 12px", cursor: "pointer", fontFamily: F.b }}>←</button>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: F.d, fontSize: 18, fontWeight: 700 }}>{dDObj.getDate()} {mN[dDObj.getMonth()] || ""}</div>
          <div style={{ fontFamily: F.m, fontSize: 10, color: C.txD }}>{["вс","пн","вт","ср","чт","пт","сб"][dDObj.getDay()]}</div>
        </div>
        <button onClick={() => { const i = allDates.indexOf(dDate); if (allDates[i + 1]) setDDate(allDates[i + 1]); }} style={{ background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 8, color: C.txt, padding: "6px 12px", cursor: "pointer", fontFamily: F.b }}>→</button>
      </div>}

      {dSub === "report" && <div style={{ background: C.sf, borderRadius: 10, padding: 16, border: `1px solid ${C.bd}` }}>
        <SliderRow label="😊 Настроение" value={curReport.mood} set={v => setReport("mood", v)} c={C.gold} />
        <SliderRow label="⚡ Энергия" value={curReport.energy} set={v => setReport("energy", v)} c={C.grn} />
        <SliderRow label="😰 Тревожность" value={curReport.anxiety} set={v => setReport("anxiety", v)} c={C.ros} />
        <SliderRow label="😴 Качество сна" value={curReport.sleep} set={v => setReport("sleep", v)} c={C.blu} />
        <SliderRow label="📈 Продуктивность" value={curReport.productivity} set={v => setReport("productivity", v)} c={C.org} />
        <Lb>что понравилось сегодня</Lb>
        <textarea value={curReport.good || ""} onChange={e => setReport("good", e.target.value)} placeholder="Что было хорошего?.." style={{ width: "100%", background: C.sfA, border: `1px solid ${C.bd}`, borderRadius: 8, color: C.txt, fontFamily: F.b, fontSize: 13, padding: "10px 12px", outline: "none", resize: "none", minHeight: 60, lineHeight: 1.5 }} />
        <Lb>итоги дня</Lb>
        <textarea value={curReport.summary || ""} onChange={e => setReport("summary", e.target.value)} placeholder="Что было, как прошёл день?.." style={{ width: "100%", background: C.sfA, border: `1px solid ${C.bd}`, borderRadius: 8, color: C.txt, fontFamily: F.b, fontSize: 13, padding: "10px 12px", outline: "none", resize: "none", minHeight: 80, lineHeight: 1.5 }} />
      </div>}

      {dSub === "thoughts" && <>
        <div style={{ minHeight: 200, marginBottom: 14 }}>
          {thoEntries.length === 0 && <div style={{ fontFamily: F.b, fontSize: 13, color: C.txD, textAlign: "center", padding: 30 }}>Напиши что-нибудь 💛</div>}
          {thoEntries.map(e => <div key={e.id} style={{ background: C.sf, borderRadius: 10, padding: "12px 14px", border: `1px solid ${C.bd}`, marginBottom: 8 }}>
            <div style={{ fontFamily: F.b, fontSize: 13, color: C.txt, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{e.text}</div>
            <div style={{ fontFamily: F.m, fontSize: 10, color: C.txD, marginTop: 6 }}>{e.time}</div>
          </div>)}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <textarea value={thoInp} onChange={e => setThoInp(e.target.value)} placeholder="Что на душе?.." onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!thoInp.trim()) return; setThoughts(p => ({ ...p, [dDate]: [...(p[dDate] || []), { id: Date.now(), text: thoInp, time: new Date().toLocaleTimeString("ru", { hour: "2-digit", minute: "2-digit" }) }] })); setThoInp(""); }}} style={{ flex: 1, background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 10, color: C.txt, fontFamily: F.b, fontSize: 13, padding: "10px 12px", outline: "none", resize: "none", minHeight: 44, lineHeight: 1.5 }} />
          <button onClick={() => { if (!thoInp.trim()) return; setThoughts(p => ({ ...p, [dDate]: [...(p[dDate] || []), { id: Date.now(), text: thoInp, time: new Date().toLocaleTimeString("ru", { hour: "2-digit", minute: "2-digit" }) }] })); setThoInp(""); }} style={{ background: C.gold, color: C.bg, border: "none", borderRadius: 10, padding: "0 18px", fontFamily: F.b, fontSize: 14, fontWeight: 600, cursor: "pointer", alignSelf: "flex-end" }}>→</button>
        </div>
      </>}

      {dSub === "dashboard" && <div>
        {reportDates.length === 0 && <div style={{ fontFamily: F.b, fontSize: 13, color: C.txD, textAlign: "center", padding: 30 }}>Заполни хотя бы один отчёт за день</div>}
        {reportDates.length > 0 && <>
          {/* Mini chart using divs */}
          {[{ key: "mood", label: "😊 Настроение", c: C.gold },{ key: "energy", label: "⚡ Энергия", c: C.grn },{ key: "anxiety", label: "😰 Тревожность", c: C.ros },{ key: "sleep", label: "😴 Сон", c: C.blu },{ key: "productivity", label: "📈 Продуктивность", c: C.org }].map(metric => {
            const vals = reportDates.map(d => ({ date: d, val: reports[d]?.[metric.key] || 5 }));
            const avg = vals.reduce((a, v) => a + v.val, 0) / vals.length;
            return <div key={metric.key} style={{ background: C.sf, borderRadius: 10, padding: 14, border: `1px solid ${C.bd}`, marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontFamily: F.b, fontSize: 13, color: C.txt }}>{metric.label}</span>
                <span style={{ fontFamily: F.m, fontSize: 14, fontWeight: 600, color: metric.c }}>avg {avg.toFixed(1)}</span>
              </div>
              <div style={{ display: "flex", gap: 2, alignItems: "end", height: 50 }}>
                {vals.map((v, i) => <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ width: "100%", maxWidth: 20, height: `${v.val * 5}px`, background: metric.c, borderRadius: 3, opacity: 0.7 }} />
                  <span style={{ fontFamily: F.m, fontSize: 7, color: C.txD, marginTop: 2 }}>{new Date(v.date + "T12:00:00").getDate()}</span>
                </div>)}
              </div>
            </div>;
          })}
          {/* Archive of text entries */}
          <Lb>записи</Lb>
          {reportDates.map(d => {
            const r = reports[d];
            if (!r.summary && !r.good) return null;
            const dd = new Date(d + "T12:00:00");
            return <div key={d} style={{ background: C.sf, borderRadius: 8, padding: 12, border: `1px solid ${C.bd}`, marginBottom: 8 }}>
              <div style={{ fontFamily: F.m, fontSize: 10, color: C.gold, marginBottom: 4 }}>{dd.getDate()}.{dd.getMonth() + 1}</div>
              {r.good && <div style={{ fontFamily: F.b, fontSize: 12, color: C.grn, marginBottom: 4 }}>✦ {r.good}</div>}
              {r.summary && <div style={{ fontFamily: F.b, fontSize: 12, color: C.txS }}>{r.summary}</div>}
            </div>;
          })}
        </>}
      </div>}
    </div>;
  };

  // ─── MAIN RENDER ───
  return <div style={{ minHeight: "100vh", background: C.bg, color: C.txt }}>
    <style>{css}</style>
    <div style={{ padding: "18px 18px 12px", borderBottom: `1px solid ${C.bd}30`, background: `linear-gradient(180deg,${C.bg2},${C.bg})` }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <div style={{ fontFamily: F.d, fontSize: 24, fontWeight: 700, background: `linear-gradient(135deg,${C.gold},${C.org})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Стратегия жизни</div>
        <div style={{ fontFamily: F.m, fontSize: 9, color: C.txD, letterSpacing: 1, marginTop: 2 }}>QUESTIONER · 2026</div>
        <div style={{ display: "flex", gap: 4, marginTop: 12 }}>
          {[{ id: "plan", l: "📋 План" },{ id: "finance", l: "💰 Финансы" },{ id: "sport", l: "🏋️ Спорт" },{ id: "diary", l: "📓 Дневник" }].map(t => <button key={t.id} onClick={() => setTopTab(t.id)} style={{ padding: "8px 14px", borderRadius: 10, border: `1px solid ${topTab === t.id ? C.gold : "transparent"}`, background: topTab === t.id ? C.goldS : "transparent", color: topTab === t.id ? C.gold : C.txD, fontFamily: F.b, fontSize: 13, fontWeight: topTab === t.id ? 600 : 400, cursor: "pointer" }}>{t.l}</button>)}
        </div>
        {topTab === "plan" && <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
          {[{ id: "day", l: "День" },{ id: "week", l: "Неделя" },{ id: "month", l: "Месяц" },{ id: "year", l: "Год" }].map(t => <Bt key={t.id} on={planSub === t.id} click={() => setPlanSub(t.id)}>{t.l}</Bt>)}
        </div>}
      </div>
    </div>

    {topTab === "plan" && (planSub === "day" || planSub === "week" || planSub === "month") && <div style={{ padding: "12px 18px", maxWidth: 700, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <button onClick={() => nav(planSub === "month" ? -7 : -1)} style={{ background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 8, color: C.txt, padding: "6px 12px", cursor: "pointer", fontFamily: F.b }}>←</button>
      <div style={{ textAlign: "center" }}><div style={{ fontFamily: F.d, fontSize: 18, fontWeight: 700 }}>{dObj.getDate()} {mN[dObj.getMonth()] || ""}</div><div style={{ fontFamily: F.m, fontSize: 10, color: C.txD }}>{days[sel]?.dow} · 2026</div></div>
      <button onClick={() => nav(planSub === "month" ? 7 : 1)} style={{ background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 8, color: C.txt, padding: "6px 12px", cursor: "pointer", fontFamily: F.b }}>→</button>
    </div>}

    <div style={{ maxWidth: 700, margin: "0 auto", padding: "0 18px 60px" }}>
      {topTab === "plan" && planSub === "day" && renderDay()}
      {topTab === "plan" && planSub === "week" && renderWeek()}
      {topTab === "plan" && planSub === "month" && renderMonth()}
      {topTab === "plan" && planSub === "year" && renderYear()}
      {topTab === "finance" && renderFin()}
      {topTab === "sport" && renderSport()}
      {topTab === "diary" && renderDiary()}
    </div>
  </div>;
}
