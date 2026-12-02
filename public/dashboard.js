(function () {
"use strict";

const LABELS = [
  {key:"green",  color:"#3f9a5b", def:"Melhoria"},
  {key:"yellow", color:"#d6a419", def:"Atenção"},
  {key:"orange", color:"#e07a2e", def:"Bloqueado"},
  {key:"red",    color:"#d4443b", def:"Urgente"},
  {key:"purple", color:"#8a5cc7", def:"Ideia"},
  {key:"blue",   color:"#2f7fd0", def:"Pesquisa"},
  {key:"rose",   color:"#c72c5e", def:"Incidente"},
  {key:"teal",   color:"#1a8f9a", def:"Serviço"}
];
const TINTS = {mar:"#2f7fd0", musgo:"#3f9a5b", ameixa:"#8a5cc7", argila:"#c86a3a", grafite:"#5d6b7a"};
const MONTHS = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];

const D = {
  boards:[], users:[], lists:[], cards:[], generatedAt:null,
  boardId:"all", period:"all", ganttMode:"open",
  names:{}, boardMap:new Map(), listMap:new Map()
};

const $ = (s) => document.querySelector(s);
function h(tag, props, ...kids){
  const el = document.createElement(tag);
  if(props) for(const k in props){
    const v = props[k];
    if(v == null || v === false) continue;
    if(k === "class") el.className = v;
    else if(k === "style") el.style.cssText = v;
    else if(k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if(k === "value") el.value = v;
    else if(v === true) el.setAttribute(k, "");
    else el.setAttribute(k, v);
  }
  for(const c of kids.flat(Infinity)){
    if(c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
function svgEl(tag, attrs, ...kids){
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  if(attrs) for(const k in attrs){ if(attrs[k] != null) el.setAttribute(k, String(attrs[k])); }
  for(const c of kids.flat(Infinity)){
    if(c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

/* ---------- Utilitários de data e texto ---------- */
function today0(){ const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function toDayStr(d){ return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function parseDay(s){ if(!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null; const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
function isoToDay(iso){ if(!iso) return ""; const d = new Date(iso); return Number.isNaN(d.getTime()) ? "" : toDayStr(d); }
function fmtBR(day){ const d = parseDay(day); if(!d) return "—"; return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear(); }
function fmtShort(d){ return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"); }
function fmtDateTime(iso){
  const d = iso ? new Date(iso) : new Date();
  return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear()
    + " às " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}
function daysBetween(d1, d2){ return Math.round((d2.getTime() - d1.getTime()) / 86400000); }
function fmtDays(n){
  if(n == null || !Number.isFinite(n)) return "—";
  return n < 10 ? n.toFixed(1).replace(".", ",") + " d" : Math.round(n) + " d";
}
function fmtHours(n){
  if(n == null || !Number.isFinite(Number(n))) return "0h";
  const v = Math.round(Number(n) * 100) / 100;
  return String(v).replace(".", ",") + "h";
}
function nameOf(id){ return D.names[id] || "Ex-membro"; }
function initials(name){
  const p = String(name || "?").trim().split(/\s+/).filter(Boolean);
  if(!p.length) return "?";
  return ((p[0][0] || "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
}
function hue(id){ let x = 0; for(const ch of String(id)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x % 360; }
function avatar(id){ const n = nameOf(id); return h("span", {class:"av", title:n, style:"--avc:hsl(" + hue(id) + " 42% 44%)"}, initials(n)); }
function isDoneList(l){ return !!(l && /conclu[ií]d|finaliz|entregue|feito|\bdone\b/i.test(l.title || "")); }
function listColor(title){
  const t = String(title || "").toLowerCase();
  if(/conclu[ií]d|finaliz|entregue|feito|\bdone\b/.test(t)) return "#2c9653";
  if(/an[aá]lis|revis|homolog|teste|qa/.test(t)) return "#7c52c7";
  if(/andamento|progresso|execu|fazendo|desenvolv/.test(t)) return "#2569d4";
  if(/bloque|imped|aguard|pend/.test(t)) return "#d67a1e";
  return "#5b6977";
}
function cardConcluded(c){ return !!c.done || isDoneList(D.listMap.get(c.listId)); }
function cardStartDay(c){ return c.startDate || isoToDay(c.createdAt) || ""; }
function cardEndDay(c){ return isoToDay(c.completedAt) || isoToDay(c.updatedAt) || c.due || isoToDay(c.createdAt) || ""; }
function cardBoardLabel(c, key){
  const b = D.boardMap.get(c.boardId);
  const custom = b && b.labels && b.labels[key];
  const def = LABELS.find(l => l.key === key);
  return (custom != null && custom !== "" ? custom : (def ? def.def : key));
}
function cardDueCat(c, today){
  const done = cardConcluded(c);
  if(done){
    if(!c.due) return "done_nodue";
    const endD = parseDay(cardEndDay(c));
    const dueD = parseDay(c.due);
    if(endD && dueD && endD > dueD) return "done_late";
    return "done_ontime";
  }
  if(!c.due) return "open_nodue";
  const dueD = parseDay(c.due);
  if(!dueD) return "open_nodue";
  const diff = daysBetween(today, dueD);
  if(diff < 0) return "late";
  if(diff <= 3) return "soon";
  return "ontrack";
}
function toast(msg){
  const el = h("div", {class:"d-toast"}, msg);
  $("#dToasts").append(el);
  setTimeout(() => el.remove(), 4000);
}
function setStatus(kind, txt){
  const s = $("#dStatus");
  s.dataset.kind = kind;
  s.textContent = txt;
}

/* ---------- Tooltip flutuante ---------- */
const tip = $("#dTip");
function bindTip(el, title, lines){
  el.addEventListener("pointerenter", e => {
    tip.replaceChildren(h("b", null, title), ...lines.map(l => h("div", null, l)));
    tip.hidden = false;
    moveTip(e);
  });
  el.addEventListener("pointermove", moveTip);
  el.addEventListener("pointerleave", () => { tip.hidden = true; });
}
function moveTip(e){
  if(tip.hidden) return;
  const pad = 14;
  const x = Math.min(window.innerWidth - tip.offsetWidth - pad, e.clientX + 14);
  const y = Math.min(window.innerHeight - tip.offsetHeight - pad, e.clientY + 14);
  tip.style.left = Math.max(pad, x) + "px";
  tip.style.top = Math.max(pad, y) + "px";
}

/* ---------- Dados e tempo real ---------- */
let ES = null, reloadTimer = null;
async function loadData(){
  try {
    const qs = D.boardId && D.boardId !== "all" ? "?boardId=" + encodeURIComponent(D.boardId) : "";
    const r = await fetch("/api/dashboard" + qs, {credentials:"same-origin"});
    if(r.status === 401){ renderAuth(); return; }
    if(!r.ok) throw new Error("Erro " + r.status);
    const data = await r.json();
    D.boards = data.boards || [];
    D.users = data.users || [];
    D.lists = data.lists || [];
    D.cards = data.cards || [];
    D.generatedAt = data.generatedAt;
    D.names = {}; D.users.forEach(u => { D.names[u.id] = u.name; });
    D.boardMap = new Map(D.boards.map(b => [b.id, b]));
    D.listMap = new Map(D.lists.map(l => [l.id, l]));
    if(D.boardId !== "all" && !D.boardMap.has(D.boardId)) D.boardId = "all";
    renderBoardSelect();
    render();
    if(!ES) startEvents();
  } catch(e){
    setStatus("err", "Erro ao carregar");
    $("#dMain").replaceChildren(h("div", {class:"d-loading"}, "Não foi possível carregar o dashboard: " + e.message));
  }
}
function renderAuth(){
  setStatus("err", "Desconectado");
  $("#dMain").replaceChildren(
    h("div", {class:"d-auth"},
      h("img", {class:"d-logo", src:"/logo.png", alt:"Raftec Tecnologia", style:"margin:0 auto 6px"}),
      h("h2", null, "Faça login para ver o Dashboard"),
      h("p", null, "Entre com sua conta do Quadro da Equipe para acessar os indicadores gerenciais."),
      h("a", {class:"d-btn primary", href:"/"}, "Ir para o login")));
}
function startEvents(){
  if(ES) ES.close();
  ES = new EventSource("/api/events");
  ES.onopen = () => setStatus("ok", "Tempo real");
  ES.onerror = () => setStatus("warn", "Reconectando…");
  const bump = () => { clearTimeout(reloadTimer); reloadTimer = setTimeout(loadData, 400); };
  ES.addEventListener("board", bump);
  ES.addEventListener("boards", bump);
  ES.addEventListener("users", bump);
}

function renderBoardSelect(){
  const sel = $("#dBoard");
  sel.replaceChildren(
    h("option", {value:"all", selected:D.boardId === "all"}, "Todos os quadros (" + D.boards.length + ")"),
    D.boards.map(b => h("option", {value:b.id, selected:D.boardId === b.id}, b.name)));
  const bParam = D.boardId && D.boardId !== "all" ? "&board=" + encodeURIComponent(D.boardId) : "";
  const nb = $("#dNavBoard"), nt = $("#dNavTable");
  if(nb) nb.href = "/?view=board" + bParam;
  if(nt) nt.href = "/?view=table" + bParam;
}

/* ---------- Filtro de período ---------- */
function periodCutoff(period){
  const t = today0();
  if(period === "30d"){ const d = new Date(t); d.setDate(d.getDate() - 30); return toDayStr(d); }
  if(period === "90d"){ const d = new Date(t); d.setDate(d.getDate() - 90); return toDayStr(d); }
  if(period === "month") return toDayStr(new Date(t.getFullYear(), t.getMonth(), 1));
  if(period === "year") return toDayStr(new Date(t.getFullYear(), 0, 1));
  return "";
}
function filteredCards(){
  const cut = periodCutoff(D.period);
  if(!cut) return D.cards.slice();
  return D.cards.filter(c => {
    if(!cardConcluded(c)) return true;
    const s = cardStartDay(c);
    const e = cardEndDay(c);
    const d = c.due || "";
    const u = isoToDay(c.updatedAt);
    return (s && s >= cut) || (e && e >= cut) || (d && d >= cut) || (u && u >= cut);
  });
}

/* ---------- Cálculo de Métricas ---------- */
function computeMetrics(cards){
  const today = today0();
  const total = cards.length;
  const doneCards = [];
  const openCards = [];
  const lateCards = [];
  const soonCards = [];
  const stalledCards = [];
  let unassigned = 0, noDue = 0, clTotal = 0, clDone = 0;
  let totalEstHours = 0, totalLoggedHours = 0;
  let onTimeTotal = 0, onTimeOk = 0;
  const leadTimes = [];
  const openAges = [];
  const dueCats = {done_ontime:0, done_late:0, done_nodue:0, ontrack:0, soon:0, late:0, open_nodue:0};

  for(const c of cards){
    const done = cardConcluded(c);
    const cat = cardDueCat(c, today);
    dueCats[cat]++;
    clTotal += c.checklistTotal || 0;
    clDone += c.checklistDone || 0;
    if(c.estimatedHours != null) totalEstHours += Number(c.estimatedHours) || 0;
    totalLoggedHours += Number(c.loggedHours) || 0;
    if(!(c.assignees || []).length && !done) unassigned++;
    if(!c.due && !done) noDue++;

    const sDate = parseDay(cardStartDay(c));
    if(done){
      doneCards.push(c);
      if(cat === "done_ontime"){ onTimeTotal++; onTimeOk++; }
      else if(cat === "done_late"){ onTimeTotal++; }
      const eDate = parseDay(cardEndDay(c));
      if(sDate && eDate){
        const d = Math.max(0, daysBetween(sDate, eDate));
        leadTimes.push(d);
      }
    } else {
      openCards.push(c);
      if(sDate) openAges.push(Math.max(0, daysBetween(sDate, today)));
      if(cat === "late"){
        const dueD = parseDay(c.due);
        lateCards.push({card:c, daysLate:Math.abs(daysBetween(today, dueD))});
      } else if(cat === "soon"){
        soonCards.push(c);
      }
      const lastActIso = c.lastCommentAt && String(c.lastCommentAt) > String(c.updatedAt || c.createdAt || "")
        ? c.lastCommentAt : (c.updatedAt || c.createdAt);
      const lastActDay = parseDay(isoToDay(lastActIso));
      if(lastActDay){
        const idle = daysBetween(lastActDay, today);
        if(idle >= 7) stalledCards.push({card:c, idleDays:idle});
      }
    }
  }

  lateCards.sort((a, b) => b.daysLate - a.daysLate);
  stalledCards.sort((a, b) => b.idleDays - a.idleDays);

  const avgLead = leadTimes.length ? leadTimes.reduce((a, b) => a + b, 0) / leadTimes.length : null;
  const avgOpenAge = openAges.length ? openAges.reduce((a, b) => a + b, 0) / openAges.length : null;
  const completionPct = total ? Math.round((doneCards.length / total) * 100) : 0;
  const slaPct = onTimeTotal ? Math.round((onTimeOk / onTimeTotal) * 100) : null;
  const clPct = clTotal ? Math.round((clDone / clTotal) * 100) : null;

  /* Equipe */
  const teamMap = new Map();
  const ensureMember = (id, name) => {
    if(!teamMap.has(id)) teamMap.set(id, {id, name, total:0, done:0, open:0, late:0, onTimeOk:0, onTimeTotal:0, leads:[], hours:0});
    return teamMap.get(id);
  };
  D.users.filter(u => u.active).forEach(u => ensureMember(u.id, u.name));
  for(const c of cards){
    const ms = (c.assignees || []).length ? c.assignees : ["__none__"];
    const done = cardConcluded(c);
    const cat = cardDueCat(c, today);
    const sDate = parseDay(cardStartDay(c));
    const eDate = done ? parseDay(cardEndDay(c)) : null;
    const lead = (sDate && eDate) ? Math.max(0, daysBetween(sDate, eDate)) : null;
    for(const tl of (c.timeLogs || [])){
      const tid = tl.by || "__none__";
      const tm = ensureMember(tid, tid === "__none__" ? "Sem responsável" : nameOf(tid));
      tm.hours = Math.round((tm.hours + (Number(tl.hours) || 0)) * 100) / 100;
    }
    for(const id of ms){
      const m = ensureMember(id, id === "__none__" ? "Sem responsável" : nameOf(id));
      m.total++;
      if(done){
        m.done++;
        if(cat === "done_ontime"){ m.onTimeTotal++; m.onTimeOk++; }
        else if(cat === "done_late"){ m.onTimeTotal++; }
        if(lead != null) m.leads.push(lead);
      } else {
        m.open++;
        if(cat === "late") m.late++;
      }
    }
  }
  const team = [...teamMap.values()]
    .filter(m => m.total > 0 || m.id !== "__none__")
    .map(m => ({
      ...m,
      slaPct: m.onTimeTotal ? Math.round((m.onTimeOk / m.onTimeTotal) * 100) : null,
      avgLead: m.leads.length ? m.leads.reduce((a, b) => a + b, 0) / m.leads.length : null
    }))
    .sort((a, b) => (a.id === "__none__" ? 1 : b.id === "__none__" ? -1 : b.total - a.total || b.done - a.done || a.name.localeCompare(b.name, "pt-BR")));

  /* Etapas / Listas (agrupadas por nome para funcionar em "Todos os quadros") */
  const stageMap = new Map();
  for(const c of cards){
    const l = D.listMap.get(c.listId);
    const title = (l && l.title) || "Sem lista";
    const key = title.trim().toLowerCase();
    if(!stageMap.has(key)) stageMap.set(key, {title, count:0, color:listColor(title), order:l ? l.order : 999999});
    stageMap.get(key).count++;
  }
  const stages = [...stageMap.values()].sort((a, b) => a.order - b.order || b.count - a.count);

  /* Etiquetas */
  const lblMap = new Map();
  for(const c of cards){
    const ls = (c.labels || []).length ? c.labels : ["__none__"];
    for(const k of ls){
      const name = k === "__none__" ? "Sem etiqueta" : cardBoardLabel(c, k);
      const def = LABELS.find(x => x.key === k);
      const color = def ? def.color : "#8c99a6";
      const mapKey = name.toLowerCase();
      if(!lblMap.has(mapKey)) lblMap.set(mapKey, {name, color, count:0, done:0, open:0});
      const it = lblMap.get(mapKey);
      it.count++;
      if(cardConcluded(c)) it.done++; else it.open++;
    }
  }
  const labels = [...lblMap.values()].sort((a, b) => b.count - a.count);

  /* Fluxo Semanal (últimas 8 semanas) */
  const weeks = [];
  const startOfThisWeek = new Date(today);
  const dow = (startOfThisWeek.getDay() + 6) % 7; // Segunda = 0
  startOfThisWeek.setDate(startOfThisWeek.getDate() - dow);
  for(let i = 7; i >= 0; i--){
    const ws = new Date(startOfThisWeek);
    ws.setDate(ws.getDate() - i * 7);
    const we = new Date(ws);
    we.setDate(we.getDate() + 6);
    weeks.push({start:toDayStr(ws), end:toDayStr(we), label:fmtShort(ws), created:0, done:0});
  }
  for(const c of cards){
    const cr = isoToDay(c.createdAt);
    const dn = cardConcluded(c) ? cardEndDay(c) : "";
    for(const w of weeks){
      if(cr && cr >= w.start && cr <= w.end) w.created++;
      if(dn && dn >= w.start && dn <= w.end) w.done++;
    }
  }

  totalEstHours = Math.round(totalEstHours * 100) / 100;
  totalLoggedHours = Math.round(totalLoggedHours * 100) / 100;

  return {
    today, total, doneCards, openCards, lateCards, soonCards, stalledCards,
    unassigned, noDue, clTotal, clDone, clPct, totalEstHours, totalLoggedHours,
    onTimeTotal, onTimeOk, slaPct, avgLead, avgOpenAge, completionPct,
    dueCats, team, stages, labels, weeks
  };
}

/* ---------- Renderização de Widgets ---------- */
function renderKPIs(M){
  const slaCardClass = M.slaPct == null ? "" : (M.slaPct >= 80 ? "ok" : M.slaPct >= 60 ? "warn" : "danger");
  const lateClass = M.lateCards.length > 0 ? "danger" : "ok";
  const govIssues = M.unassigned + M.noDue;
  return h("section", {class:"k-grid", "aria-label":"Indicadores principais"},
    h("div", {class:"k-card"},
      h("span", {class:"k-label"}, "Total de Cartões"),
      h("div", {class:"k-val"}, M.total),
      h("span", {class:"k-sub"}, M.doneCards.length + " concluídos · " + M.openCards.length + " em aberto")),

    h("div", {class:"k-card ok"},
      h("span", {class:"k-label"}, "Taxa de Conclusão"),
      h("div", {class:"k-val"}, M.completionPct + "%"),
      h("div", {class:"k-bar"}, h("i", {style:"width:" + M.completionPct + "%"})),
      h("span", {class:"k-sub"}, M.clPct != null ? ("Checklists: " + M.clDone + "/" + M.clTotal + " (" + M.clPct + "%)") : "Progresso geral dos cartões")),

    h("div", {class:"k-card " + slaCardClass},
      h("span", {class:"k-label"}, "Entregas no Prazo"),
      h("div", {class:"k-val"}, M.slaPct != null ? (M.slaPct + "%") : "—"),
      M.slaPct != null ? h("div", {class:"k-bar"}, h("i", {style:"width:" + M.slaPct + "%"})) : null,
      h("span", {class:"k-sub"}, M.onTimeTotal ? (M.onTimeOk + " de " + M.onTimeTotal + " com prazo") : "Sem entregas com prazo definido")),

    h("div", {class:"k-card"},
      h("span", {class:"k-label"}, "Tempo Médio Entrega"),
      h("div", {class:"k-val"}, fmtDays(M.avgLead)),
      h("span", {class:"k-sub"}, "Em aberto há " + fmtDays(M.avgOpenAge) + " em média")),

    h("div", {class:"k-card " + lateClass},
      h("span", {class:"k-label"}, "Cartões em Atraso"),
      h("div", {class:"k-val"}, M.lateCards.length),
      h("span", {class:"k-sub"}, M.soonCards.length + " vencendo em até 3 dias")),

    h("div", {class:"k-card " + (M.totalEstHours > 0 && M.totalLoggedHours > M.totalEstHours ? "danger" : "")},
      h("span", {class:"k-label"}, "Horas Realizadas"),
      h("div", {class:"k-val"}, fmtHours(M.totalLoggedHours)),
      M.totalEstHours > 0 ? h("div", {class:"k-bar"}, h("i", {style:"width:" + Math.min(100, Math.round((M.totalLoggedHours / M.totalEstHours) * 100)) + "%"})) : null,
      h("span", {class:"k-sub"}, M.totalEstHours > 0 ? ("de " + fmtHours(M.totalEstHours) + " estimadas (" + Math.round((M.totalLoggedHours / M.totalEstHours) * 100) + "%)") : "Sem horas estimadas")),

    h("div", {class:"k-card " + (govIssues > 0 ? "warn" : "ok")},
      h("span", {class:"k-label"}, "Governança (Abertos)"),
      h("div", {class:"k-val"}, govIssues),
      h("span", {class:"k-sub"}, M.unassigned + " sem responsável · " + M.noDue + " sem prazo"))
  );
}

function renderGantt(cards, M){
  const today = M.today;
  let list = cards.filter(c => {
    if(D.ganttMode === "open") return !cardConcluded(c);
    if(D.ganttMode === "late") return cardDueCat(c, today) === "late";
    return true;
  });

  const items = list.map(c => {
    const done = cardConcluded(c);
    const cat = cardDueCat(c, today);
    const sDay = cardStartDay(c) || toDayStr(today);
    const sDate = parseDay(sDay) || today;
    const hasEnd = !!(c.due || (done && cardEndDay(c)));
    const eDay = done ? (c.due || cardEndDay(c) || sDay) : (c.due || toDayStr(today));
    let eDate = parseDay(eDay) || today;
    if(eDate < sDate) eDate = sDate;
    const durDays = Math.max(1, daysBetween(sDate, eDate) + 1);
    const color = cat === "late" ? "#d4443b" : (done ? "#2c9653" : cat === "soon" ? "#d69e17" : "#2569d4");
    return {card:c, done, cat, sDate, eDate, hasEnd, durDays, color};
  }).sort((a, b) => {
    const prio = (x) => x.cat === "late" ? 0 : !x.done ? 1 : 2;
    return prio(a) - prio(b) || a.sDate - b.sDate;
  }).slice(0, 28);

  const head = h("div", {class:"p-head"},
    h("div", null,
      h("h2", {class:"p-title"}, "Cronograma dos Projetos (Tempo de Execução)"),
      h("p", {class:"p-desc"}, "Linha do tempo entre data de início (ou criação) e data de entrega, com marcação de hoje.")),
    h("div", {style:"display:flex;flex-wrap:wrap;gap:10px;align-items:center"},
      h("div", {class:"legend"},
        h("span", {class:"legend-item"}, h("i", {class:"legend-dot", style:"--c:#2569d4"}), "Em andamento"),
        h("span", {class:"legend-item"}, h("i", {class:"legend-dot", style:"--c:#2c9653"}), "Concluído"),
        h("span", {class:"legend-item"}, h("i", {class:"legend-dot", style:"--c:#d69e17"}), "Vence ≤3d"),
        h("span", {class:"legend-item"}, h("i", {class:"legend-dot", style:"--c:#d4443b"}), "Atrasado")),
      h("div", {class:"seg"},
        [{id:"open", label:"Em aberto"}, {id:"late", label:"Atrasados"}, {id:"all", label:"Todos"}].map(o =>
          h("button", {type:"button", "aria-pressed":String(D.ganttMode === o.id),
            onclick:() => { D.ganttMode = o.id; render(); }}, o.label)))));

  if(!items.length){
    return h("section", {class:"panel span-12"}, head, h("div", {class:"p-empty"}, "Nenhum cartão para exibir neste filtro do cronograma."));
  }

  let minD = new Date(today); minD.setDate(minD.getDate() - 7);
  let maxD = new Date(today); maxD.setDate(maxD.getDate() + 14);
  for(const it of items){
    if(it.sDate < minD) minD = new Date(it.sDate);
    if(it.eDate > maxD) maxD = new Date(it.eDate);
  }
  minD.setDate(minD.getDate() - 2);
  maxD.setDate(maxD.getDate() + 3);
  const spanDays = Math.max(7, daysBetween(minD, maxD));
  const pctOf = (d) => Math.max(0, Math.min(100, (daysBetween(minD, d) / spanDays) * 100));
  const todayPct = pctOf(today);

  const ticks = [];
  for(let i = 0; i <= 6; i++){
    const td = new Date(minD);
    td.setDate(td.getDate() + Math.round((spanDays * i) / 6));
    ticks.push(h("span", {class:"gantt-tick", style:"left:" + ((i / 6) * 100) + "%"}, fmtShort(td)));
  }

  const rows = items.map(it => {
    const left = pctOf(it.sDate);
    const right = pctOf(it.eDate);
    const width = Math.max(1.2, right - left);
    const c = it.card;
    const b = D.boardMap.get(c.boardId);
    const l = D.listMap.get(c.listId);
    const mems = (c.assignees || []).map(nameOf);
    const meta = (D.boardId === "all" && b ? b.name + " · " : "") + ((l && l.title) || "") + (mems.length ? " · " + mems.join(", ") : "");
    const bar = h("div", {class:"gantt-bar" + (!it.hasEnd ? " open-end" : ""), style:"left:" + left + "%;width:" + width + "%;--bc:" + it.color},
      width > 12 ? (it.durDays + "d") : "");
    let durText = it.durDays + "d";
    let durClass = "";
    if(it.cat === "late"){ durText = "-" + Math.abs(daysBetween(today, it.eDate)) + "d atraso"; durClass = "late"; }
    else if(it.done){ durText = it.durDays + "d · ok"; durClass = "ok"; }
    else if(!it.hasEnd){ durText = it.durDays + "d (s/ prazo)"; }

    const row = h("div", {class:"gantt-row"},
      h("div", {class:"gantt-info"},
        (c.assignees || []).length ? avatar(c.assignees[0]) : h("span", {class:"av", style:"--avc:#8c99a6"}, "?"),
        h("div", {class:"gantt-titles"},
          h("span", {class:"gantt-name"}, c.title),
          h("span", {class:"gantt-meta"}, meta))),
      h("div", {class:"gantt-track"},
        bar,
        h("div", {class:"gantt-today", style:"left:" + todayPct + "%"})),
      h("div", {class:"gantt-dur " + durClass}, durText));

    bindTip(row, c.title, [
      "Lista: " + ((l && l.title) || "—"),
      "Responsável: " + (mems.length ? mems.join(", ") : "Sem responsável"),
      "Início: " + fmtBR(toDayStr(it.sDate)) + " · Entrega: " + (c.due ? fmtBR(c.due) : "Sem prazo"),
      "Duração: " + it.durDays + " dia(s)"
    ]);
    return row;
  });

  const axis = h("div", {class:"gantt-axis"},
    h("span", null, "Projeto / Cartão (" + items.length + (list.length > items.length ? " de " + list.length : "") + ")"),
    h("div", {class:"gantt-ticks"}, ticks,
      h("span", {class:"gantt-today-lbl", style:"left:" + todayPct + "%"}, "Hoje")),
    h("span", {style:"text-align:right"}, "Duração"));

  return h("section", {class:"panel span-12"},
    head,
    h("div", {class:"gantt-wrap"}, h("div", {class:"gantt-grid"}, axis, h("div", {class:"gantt-rows"}, rows))));
}

function renderTeam(M){
  const head = h("div", {class:"p-head"},
    h("div", null,
      h("h2", {class:"p-title"}, "Desempenho e Carga da Equipe"),
      h("p", {class:"p-desc"}, "Entregas concluídas, carga ativa, atrasos, taxa de pontualidade (SLA) e tempo médio por pessoa.")),
    h("div", {class:"legend"},
      h("span", {class:"legend-item"}, h("i", {class:"legend-dot", style:"--c:var(--ok)"}), "Concluídos"),
      h("span", {class:"legend-item"}, h("i", {class:"legend-dot", style:"--c:var(--accent)"}), "Em andamento"),
      h("span", {class:"legend-item"}, h("i", {class:"legend-dot", style:"--c:var(--danger)"}), "Atrasados")));

  if(!M.team.length){
    return h("section", {class:"panel span-7"}, head, h("div", {class:"p-empty"}, "Nenhum membro com cartões no período."));
  }
  const maxTot = Math.max(1, ...M.team.map(m => m.total));
  const tbody = h("tbody", null, M.team.map(m => {
    const onTrack = Math.max(0, m.open - m.late);
    const wDone = (m.done / maxTot) * 100;
    const wOpen = (onTrack / maxTot) * 100;
    const wLate = (m.late / maxTot) * 100;
    const slaCls = m.slaPct == null ? "" : (m.slaPct >= 80 ? "ok" : m.slaPct >= 60 ? "warn" : "late");
    const tr = h("tr", null,
      h("td", null, h("div", {class:"team-user"},
        m.id === "__none__" ? h("span", {class:"av", style:"--avc:#8c99a6"}, "—") : avatar(m.id),
        h("div", null, h("b", null, m.name), h("small", null, m.open + " ativo(s)")))),
      h("td", {class:"stack-bar-wrap"},
        h("div", {class:"stack-bar"},
          wDone ? h("div", {class:"stack-seg", style:"width:" + wDone + "%;background:var(--ok)"}) : null,
          wOpen ? h("div", {class:"stack-seg", style:"width:" + wOpen + "%;background:var(--accent)"}) : null,
          wLate ? h("div", {class:"stack-seg", style:"width:" + wLate + "%;background:var(--danger)"}) : null)),
      h("td", {class:"num"}, h("b", null, m.total)),
      h("td", {class:"num"}, m.done ? h("span", {class:"pill-num ok"}, m.done) : "0"),
      h("td", {class:"num"}, m.late ? h("span", {class:"pill-num late"}, m.late) : "0"),
      h("td", {class:"num"}, m.slaPct != null ? h("span", {class:"pill-num " + slaCls}, m.slaPct + "%") : "—"),
      h("td", {class:"num"}, fmtDays(m.avgLead)),
      h("td", {class:"num"}, m.hours ? fmtHours(m.hours) : "—"));
    bindTip(tr, m.name, [
      "Total: " + m.total + " cartão(ões)",
      "Concluídos: " + m.done + " · Em andamento: " + onTrack + " · Atrasados: " + m.late,
      "Entregas no prazo: " + (m.slaPct != null ? m.slaPct + "% (" + m.onTimeOk + "/" + m.onTimeTotal + ")" : "Sem entregas com prazo"),
      "Tempo médio de entrega: " + fmtDays(m.avgLead) + " · Horas apontadas: " + fmtHours(m.hours)
    ]);
    return tr;
  }));

  return h("section", {class:"panel span-7"},
    head,
    h("div", {class:"team-scroll"},
      h("table", {class:"team-tbl"},
        h("thead", null, h("tr", null,
          h("th", null, "Membro"),
          h("th", null, "Distribuição"),
          h("th", {class:"num"}, "Total"),
          h("th", {class:"num"}, "Concl."),
          h("th", {class:"num"}, "Atraso"),
          h("th", {class:"num"}, "No prazo"),
          h("th", {class:"num"}, "T. médio"),
          h("th", {class:"num"}, "Horas"))),
        tbody)));
}

function renderThroughput(M){
  const head = h("div", {class:"p-head"},
    h("div", null,
      h("h2", {class:"p-title"}, "Fluxo Semanal (Criados vs. Concluídos)"),
      h("p", {class:"p-desc"}, "Últimas 8 semanas — mostra se o time está vencendo a entrada de demandas.")),
    h("div", {class:"legend"},
      h("span", {class:"legend-item"}, h("i", {class:"legend-dot", style:"--c:#2569d4"}), "Criados"),
      h("span", {class:"legend-item"}, h("i", {class:"legend-dot", style:"--c:#2c9653"}), "Concluídos")));

  const W = 500, H = 220, padL = 32, padR = 12, padT = 18, padB = 30;
  const chartW = W - padL - padR, chartH = H - padT - padB;
  const maxVal = Math.max(4, ...M.weeks.map(w => Math.max(w.created, w.done)));
  const svg = svgEl("svg", {class:"chart-svg", viewBox:"0 0 " + W + " " + H});

  for(let g = 0; g <= 4; g++){
    const val = Math.round((maxVal * g) / 4);
    const y = padT + chartH - (chartH * g) / 4;
    svg.append(
      svgEl("line", {x1:padL, y1:y, x2:W - padR, y2:y, stroke:"var(--line)", "stroke-dasharray":g ? "3 3" : null}),
      svgEl("text", {x:padL - 7, y:y + 4, "text-anchor":"end", fill:"var(--muted)", "font-size":"10.5"}, String(val)));
  }

  const slotW = chartW / M.weeks.length;
  const barW = Math.min(18, slotW * 0.34);

  M.weeks.forEach((w, i) => {
    const cx = padL + slotW * i + slotW / 2;
    const hCr = (w.created / maxVal) * chartH;
    const hDn = (w.done / maxVal) * chartH;
    const grp = svgEl("g", {});
    const r1 = svgEl("rect", {x:cx - barW - 2, y:padT + chartH - hCr, width:barW, height:Math.max(0, hCr), rx:3, fill:"#2569d4"});
    const r2 = svgEl("rect", {x:cx + 2, y:padT + chartH - hDn, width:barW, height:Math.max(0, hDn), rx:3, fill:"#2c9653"});
    grp.append(r1, r2);
    if(w.created) grp.append(svgEl("text", {x:cx - barW / 2 - 2, y:padT + chartH - hCr - 4, "text-anchor":"middle", fill:"var(--muted)", "font-size":"10"}, String(w.created)));
    if(w.done) grp.append(svgEl("text", {x:cx + barW / 2 + 2, y:padT + chartH - hDn - 4, "text-anchor":"middle", fill:"var(--ok-ink)", "font-size":"10", "font-weight":"600"}, String(w.done)));
    grp.append(svgEl("text", {x:cx, y:H - 10, "text-anchor":"middle", fill:"var(--muted)", "font-size":"10.5"}, w.label));
    bindTip(grp, "Semana de " + fmtBR(w.start) + " a " + fmtBR(w.end), [
      "Criados: " + w.created,
      "Concluídos: " + w.done,
      "Saldo: " + (w.done - w.created >= 0 ? "+" : "") + (w.done - w.created)
    ]);
    svg.append(grp);
  });

  const totCr = M.weeks.reduce((a, w) => a + w.created, 0);
  const totDn = M.weeks.reduce((a, w) => a + w.done, 0);
  const foot = h("div", {class:"p-desc"},
    "Nas últimas 8 semanas: ", h("b", null, totCr), " criados vs. ", h("b", null, totDn), " concluídos",
    totCr ? " (vazão de " + Math.round((totDn / totCr) * 100) + "% da demanda)." : ".");

  return h("section", {class:"panel span-5"}, head, svg, foot);
}

function renderStages(M){
  const head = h("div", {class:"p-head"},
    h("div", null,
      h("h2", {class:"p-title"}, "Distribuição por Etapa (Gargalos)"),
      h("p", {class:"p-desc"}, "Onde os cartões estão concentrados no fluxo de trabalho.")));

  if(!M.stages.length){
    return h("section", {class:"panel span-6"}, head, h("div", {class:"p-empty"}, "Nenhum cartão encontrado."));
  }

  const R = 64, C = 2 * Math.PI * R;
  const svg = svgEl("svg", {width:170, height:170, viewBox:"0 0 170 170"});
  let offset = 0;
  for(const st of M.stages){
    const frac = st.count / Math.max(1, M.total);
    const dash = frac * C;
    const seg = svgEl("circle", {
      cx:85, cy:85, r:R, fill:"none", stroke:st.color, "stroke-width":22,
      "stroke-dasharray":dash + " " + (C - dash),
      "stroke-dashoffset":-offset,
      transform:"rotate(-90 85 85)"
    });
    bindTip(seg, st.title, [st.count + " cartão(ões) (" + Math.round(frac * 100) + "%)"]);
    svg.append(seg);
    offset += dash;
  }
  svg.append(
    svgEl("text", {x:85, y:82, "text-anchor":"middle", fill:"var(--ink)", "font-family":"var(--font-display)", "font-size":"26", "font-weight":"700"}, String(M.total)),
    svgEl("text", {x:85, y:100, "text-anchor":"middle", fill:"var(--muted)", "font-size":"11.5"}, "cartões"));

  const list = h("div", {class:"donut-list"}, M.stages.map(st => {
    const pct = Math.round((st.count / Math.max(1, M.total)) * 100);
    return h("div", {class:"donut-row"},
      h("div", {class:"donut-row-top"},
        h("span", {class:"donut-row-lbl"}, h("i", {class:"legend-dot", style:"--c:" + st.color}), h("span", null, st.title)),
        h("span", {class:"donut-row-val"}, h("b", null, st.count), " (" + pct + "%)")),
      h("div", {class:"mini-bar"}, h("i", {style:"width:" + pct + "%;--c:" + st.color})));
  }));

  return h("section", {class:"panel span-6"}, head, h("div", {class:"donut-layout"}, svg, list));
}

function renderLabels(M){
  const head = h("div", {class:"p-head"},
    h("div", null,
      h("h2", {class:"p-title"}, "Tipos de Demanda (Etiquetas)"),
      h("p", {class:"p-desc"}, "Proporção entre melhorias, incidentes, urgências e demais classificações.")));

  if(!M.labels.length){
    return h("section", {class:"panel span-6"}, head, h("div", {class:"p-empty"}, "Nenhuma etiqueta encontrada."));
  }
  const maxC = Math.max(1, ...M.labels.map(x => x.count));
  const list = h("div", {class:"donut-list"}, M.labels.map(l => {
    const pct = Math.round((l.count / Math.max(1, M.total)) * 100);
    const barW = Math.round((l.count / maxC) * 100);
    const row = h("div", {class:"donut-row"},
      h("div", {class:"donut-row-top"},
        h("span", {class:"donut-row-lbl"}, h("i", {class:"legend-dot", style:"--c:" + l.color}), h("span", null, l.name)),
        h("span", {class:"donut-row-val"}, h("b", null, l.count), " (" + pct + "%) · " + l.done + " concl.")),
      h("div", {class:"mini-bar"}, h("i", {style:"width:" + barW + "%;--c:" + l.color})));
    bindTip(row, l.name, ["Total: " + l.count + " (" + pct + "%)", "Concluídos: " + l.done + " · Em aberto: " + l.open]);
    return row;
  }));

  return h("section", {class:"panel span-6"}, head, list);
}

function renderHealthAndAlerts(M){
  const head = h("div", {class:"p-head"},
    h("div", null,
      h("h2", {class:"p-title"}, "Saúde de Prazos e Atenção Imediata"),
      h("p", {class:"p-desc"}, "Visão de risco: entregas atrasadas, prazos próximos e cartões parados há 7+ dias.")));

  const segs = [
    {label:"Concluído no prazo", count:M.dueCats.done_ontime, color:"#2c9653"},
    {label:"Concluído c/ atraso", count:M.dueCats.done_late, color:"#65b880"},
    {label:"Concluído s/ prazo", count:M.dueCats.done_nodue, color:"#9cd3ae"},
    {label:"Em dia", count:M.dueCats.ontrack, color:"#2569d4"},
    {label:"Vence ≤3 dias", count:M.dueCats.soon, color:"#d69e17"},
    {label:"Atrasado", count:M.dueCats.late, color:"#d4443b"},
    {label:"Aberto s/ prazo", count:M.dueCats.open_nodue, color:"#9aa7b4"}
  ];

  const bar = h("div", {class:"health-bar"}, segs.filter(s => s.count > 0).map(s => {
    const pct = (s.count / Math.max(1, M.total)) * 100;
    const el = h("i", {style:"width:" + pct + "%;background:" + s.color});
    bindTip(el, s.label, [s.count + " cartão(ões) (" + Math.round(pct) + "%)"]);
    return el;
  }));
  const leg = h("div", {class:"legend"}, segs.filter(s => s.count > 0).map(s =>
    h("span", {class:"legend-item"}, h("i", {class:"legend-dot", style:"--c:" + s.color}), s.label + ": " + s.count)));

  const lateBox = h("div", {class:"alert-box"},
    h("h3", null, "Cartões em atraso", h("span", {class:"pill-num " + (M.lateCards.length ? "late" : "ok")}, M.lateCards.length)),
    M.lateCards.length
      ? h("div", {class:"alert-list"}, M.lateCards.slice(0, 6).map(({card, daysLate}) => {
          const l = D.listMap.get(card.listId);
          const mem = (card.assignees || []).map(nameOf).join(", ") || "Sem responsável";
          return h("div", {class:"alert-item"},
            h("div", {class:"alert-item-l"},
              h("span", {class:"alert-item-t", title:card.title}, card.title),
              h("span", {class:"alert-item-m"}, ((l && l.title) || "") + " · " + mem + " · prazo " + fmtBR(card.due))),
            h("span", {class:"alert-badge late"}, daysLate + "d atraso"));
        }))
      : h("div", {class:"p-empty"}, "Nenhum cartão com prazo vencido."));

  const stallBox = h("div", {class:"alert-box"},
    h("h3", null, "Parados há 7+ dias (sem atualização)", h("span", {class:"pill-num " + (M.stalledCards.length ? "warn" : "ok")}, M.stalledCards.length)),
    M.stalledCards.length
      ? h("div", {class:"alert-list"}, M.stalledCards.slice(0, 6).map(({card, idleDays}) => {
          const l = D.listMap.get(card.listId);
          const mem = (card.assignees || []).map(nameOf).join(", ") || "Sem responsável";
          return h("div", {class:"alert-item"},
            h("div", {class:"alert-item-l"},
              h("span", {class:"alert-item-t", title:card.title}, card.title),
              h("span", {class:"alert-item-m"}, ((l && l.title) || "") + " · " + mem)),
            h("span", {class:"alert-badge warn"}, idleDays + "d parado"));
        }))
      : h("div", {class:"p-empty"}, "Todos os cartões abertos tiveram movimentação recente."));

  return h("section", {class:"panel span-12"},
    head,
    M.total ? [bar, leg] : null,
    h("div", {class:"alert-cols"}, lateBox, stallBox));
}

function renderBoardsComparison(cards, M){
  if(D.boardId !== "all" || D.boards.length < 2) return null;
  const head = h("div", {class:"p-head"},
    h("div", null,
      h("h2", {class:"p-title"}, "Comparativo por Quadro / Projeto"),
      h("p", {class:"p-desc"}, "Clique em um quadro para filtrar todo o dashboard apenas nele.")));

  const grid = h("div", {class:"board-cards"}, D.boards.map(b => {
    const bc = cards.filter(c => c.boardId === b.id);
    const done = bc.filter(cardConcluded).length;
    const late = bc.filter(c => cardDueCat(c, M.today) === "late").length;
    const pct = bc.length ? Math.round((done / bc.length) * 100) : 0;
    return h("div", {class:"b-card", onclick:() => { D.boardId = b.id; $("#dBoard").value = b.id; loadData(); }},
      h("div", {class:"b-card-head"},
        h("span", {class:"b-card-name"}, h("i", {class:"b-dot", style:"--tint:" + (TINTS[b.tint] || TINTS.mar)}), b.name),
        h("span", {class:"pill-num ok"}, pct + "%")),
      h("div", {class:"k-bar"}, h("i", {style:"width:" + pct + "%;background:" + (TINTS[b.tint] || TINTS.mar)})),
      h("div", {class:"b-stats"},
        h("span", null, h("b", null, bc.length), " cartões"),
        h("span", null, h("b", null, done), " concluídos"),
        late ? h("span", {style:"color:var(--danger-ink)"}, h("b", null, late), " atraso") : h("span", null, "Sem atrasos")));
  }));

  return h("section", {class:"panel span-12"}, head, grid);
}

/* ---------- Exportação Gerencial Excel ---------- */
function exportDashboardXlsx(){
  if(!window.QEXlsx){ toast("Exportador Excel indisponível."); return; }
  const cards = filteredCards();
  const M = computeMetrics(cards);
  const scope = D.boardId === "all" ? "Todos os quadros" : ((D.boardMap.get(D.boardId) || {}).name || "Quadro");
  const gen = fmtDateTime(new Date().toISOString());

  const s1 = [
    {height:24, cells:[{v:"Dashboard Gerencial — " + scope, s:1}]},
    {height:18, cells:[{v:"Gerado em " + gen, s:2}]},
    {cells:[]},
    {height:22, cells:[{v:"Indicador", s:3}, {v:"Valor", s:3}]},
    {cells:[{v:"Total de cartões", s:4}, {v:M.total, s:4}]},
    {cells:[{v:"Concluídos", s:6}, {v:M.doneCards.length, s:6}]},
    {cells:[{v:"Em aberto", s:4}, {v:M.openCards.length, s:4}]},
    {cells:[{v:"Taxa de conclusão", s:4}, {v:M.completionPct + "%", s:4}]},
    {cells:[{v:"Entregas no prazo (SLA)", s:4}, {v:M.slaPct != null ? M.slaPct + "% (" + M.onTimeOk + "/" + M.onTimeTotal + ")" : "—", s:4}]},
    {cells:[{v:"Tempo médio de entrega (Lead Time)", s:4}, {v:fmtDays(M.avgLead), s:4}]},
    {cells:[{v:"Tempo médio em aberto", s:4}, {v:fmtDays(M.avgOpenAge), s:4}]},
    {cells:[{v:"Cartões em atraso", s:M.lateCards.length ? 7 : 6}, {v:M.lateCards.length, s:M.lateCards.length ? 7 : 6}]},
    {cells:[{v:"Vencendo em até 3 dias", s:4}, {v:M.soonCards.length, s:4}]},
    {cells:[{v:"Parados há 7+ dias", s:4}, {v:M.stalledCards.length, s:4}]},
    {cells:[{v:"Abertos sem responsável", s:4}, {v:M.unassigned, s:4}]},
    {cells:[{v:"Abertos sem prazo", s:4}, {v:M.noDue, s:4}]},
    {cells:[{v:"Horas estimadas (total)", s:4}, {v:M.totalEstHours, s:4}]},
    {cells:[{v:"Horas realizadas (total)", s:4}, {v:M.totalLoggedHours, s:4}]}
  ];

  const s2 = [
    {height:24, cells:[{v:"Desempenho da Equipe — " + scope, s:1}]},
    {cells:[]},
    {height:22, cells:[{v:"Membro", s:3}, {v:"Total", s:3}, {v:"Concluídos", s:3}, {v:"Em aberto", s:3}, {v:"Atrasados", s:3}, {v:"No prazo (%)", s:3}, {v:"Tempo médio", s:3}, {v:"Horas apontadas", s:3}]},
    ...M.team.map((m, i) => {
      const s = i % 2 === 1 ? 5 : 4;
      return {cells:[
        {v:m.name, s}, {v:m.total, s}, {v:m.done, s:m.done ? 6 : s},
        {v:m.open, s}, {v:m.late, s:m.late ? 7 : s},
        {v:m.slaPct != null ? m.slaPct + "%" : "—", s},
        {v:fmtDays(m.avgLead), s},
        {v:m.hours || 0, s}
      ]};
    })
  ];

  const s3 = [
    {height:24, cells:[{v:"Cronograma e Cartões — " + scope, s:1}]},
    {cells:[]},
    {height:22, cells:[{v:"Quadro", s:3}, {v:"Cartão", s:3}, {v:"Lista", s:3}, {v:"Status", s:3}, {v:"Responsáveis", s:3}, {v:"Etiquetas", s:3}, {v:"Início", s:3}, {v:"Entrega", s:3}, {v:"Duração (dias)", s:3}, {v:"Horas est.", s:3}, {v:"Horas real.", s:3}]},
    ...cards.map((c, i) => {
      const s = i % 2 === 1 ? 5 : 4;
      const done = cardConcluded(c);
      const cat = cardDueCat(c, M.today);
      const b = D.boardMap.get(c.boardId);
      const l = D.listMap.get(c.listId);
      const sD = parseDay(cardStartDay(c));
      const eD = parseDay(done ? cardEndDay(c) : (c.due || toDayStr(M.today)));
      const dur = (sD && eD) ? Math.max(1, daysBetween(sD, eD) + 1) : "";
      return {cells:[
        {v:(b && b.name) || "", s},
        {v:c.title || "", s},
        {v:(l && l.title) || "", s},
        {v:done ? "Concluído" : cat === "late" ? "Atrasado" : "Em aberto", s:cat === "late" ? 7 : done ? 6 : s},
        {v:(c.assignees || []).map(nameOf).join(", ") || "Sem responsável", s},
        {v:(c.labels || []).map(k => cardBoardLabel(c, k)).join(", ") || "—", s},
        {v:fmtBR(cardStartDay(c)), s},
        {v:c.due ? fmtBR(c.due) : "—", s:cat === "late" ? 7 : s},
        {v:dur, s},
        {v:c.estimatedHours != null ? c.estimatedHours : "", s},
        {v:c.loggedHours || 0, s}
      ]};
    })
  ];

  const bytes = window.QEXlsx.createXlsx([
    {name:"Resumo Executivo", widths:[34, 24], rows:s1},
    {name:"Desempenho Equipe", widths:[26, 10, 12, 12, 12, 14, 14, 16], freezeRow:3, rows:s2},
    {name:"Cronograma", widths:[20, 42, 18, 13, 24, 20, 13, 13, 15, 12, 12], freezeRow:3, autoFilter:"A3:K" + Math.max(3, s3.length), rows:s3}
  ]);

  const blob = new Blob([bytes], {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "dashboard-projetos-" + toDayStr(new Date()) + ".xlsx";
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Relatório gerencial Excel gerado com sucesso.");
}

/* ---------- Render Principal ---------- */
function render(){
  const cards = filteredCards();
  const M = computeMetrics(cards);
  const scopeName = D.boardId === "all" ? "Todos os quadros" : ((D.boardMap.get(D.boardId) || {}).name || "Quadro");
  $("#dSub").textContent = scopeName + " · Atualizado em " + fmtDateTime(D.generatedAt);

  const boardComp = renderBoardsComparison(cards, M);
  const grid = h("div", {class:"p-grid"},
    boardComp,
    renderGantt(cards, M),
    renderTeam(M),
    renderThroughput(M),
    renderStages(M),
    renderLabels(M),
    renderHealthAndAlerts(M));

  $("#dMain").replaceChildren(renderKPIs(M), grid);
}

/* ---------- Inicialização ---------- */
function boot(){
  const params = new URLSearchParams(window.location.search);
  const b = params.get("board");
  if(b) D.boardId = b;

  $("#dBoard").addEventListener("change", e => { D.boardId = e.target.value; loadData(); });
  $("#dPeriod").addEventListener("change", e => { D.period = e.target.value; render(); });
  $("#dRefresh").addEventListener("click", () => { loadData(); toast("Dashboard atualizado."); });
  $("#dPrint").addEventListener("click", () => window.print());
  $("#dExport").addEventListener("click", exportDashboardXlsx);

  loadData();
}

boot();
})();
