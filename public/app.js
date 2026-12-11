(function () {
"use strict";

/* ---------- Constantes ---------- */
const LABELS = [
  {key:"green",  color:"#3f9a5b", def:"Melhoria"},
  {key:"yellow", color:"#d6a419", def:"Atenção", dark:true},
  {key:"orange", color:"#e07a2e", def:"Bloqueado"},
  {key:"red",    color:"#d4443b", def:"Urgente"},
  {key:"purple", color:"#8a5cc7", def:"Ideia"},
  {key:"blue",   color:"#2f7fd0", def:"Pesquisa"},
  {key:"rose",   color:"#c72c5e", def:"Incidente"},
  {key:"teal",   color:"#1a8f9a", def:"Serviço"}
];
const TINTS = {mar:"#2f7fd0", musgo:"#3f9a5b", ameixa:"#8a5cc7", argila:"#c86a3a", grafite:"#5d6b7a"};
const TINT_NAMES = {mar:"Azul", musgo:"Verde", ameixa:"Roxo", argila:"Terracota", grafite:"Grafite"};
const MONTHS = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const I = {
  clock:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="6.2"/><path d="M8 4.6V8l2.3 1.6"/></svg>',
  desc:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 4h10M3 8h10M3 12h6"/></svg>',
  check:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="2.5" width="11" height="11" rx="2.2"/><path d="M5.3 8.2l1.9 1.9 3.6-4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chat:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2.8 3.3h10.4v7.2H7.2l-3 2.4v-2.4H2.8z"/></svg>',
  dots:'<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><circle cx="3.5" cy="8" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="12.5" cy="8" r="1.4"/></svg>',
  plus:'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3v10M3 8h10"/></svg>',
  x:'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
  search:'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5L14 14"/></svg>',
  chevron:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>',
  gear:'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="2.3"/><path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6l1.4 1.4M11 11l1.4 1.4M3.6 12.4L5 11M11 5l1.4-1.4"/></svg>',
  kanban:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="2" y="2.5" width="3.2" height="11" rx=".8"/><rect x="6.4" y="2.5" width="3.2" height="7" rx=".8"/><rect x="10.8" y="2.5" width="3.2" height="9" rx=".8"/></svg>',
  table:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="2.5" width="12" height="11" rx="1.6"/><path d="M2 6.2h12M6.2 6.2v7.3"/></svg>',
  refresh:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.6L13.5 6"/><path d="M13.5 2.8V6h-3.2"/></svg>',
  download:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7.8M5 7.5l3 3 3-3M2.8 12.8h10.4"/></svg>',
  chart:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 13.5h11M4.5 11V7.5M8 11V4M11.5 11V6"/></svg>',
  external:'<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.8h3.7v3.7M13 3L7.5 8.5M6.5 4.2H3.8a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V9.5"/></svg>',
  tasks:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5l1.3 1.3 2.4-2.4M8 4.5h5.5M2.5 8.5l1.3 1.3 2.4-2.4M8 8.5h5.5M2.5 12.5l1.3 1.3 2.4-2.4M8 12.5h5.5"/></svg>',
  clip:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11.8 7.2l-4.9 4.9a3 3 0 1 1-4.2-4.2l5.6-5.6a2 2 0 1 1 2.8 2.8L5.5 10.7a1 1 0 1 1-1.4-1.4l4.9-4.9"/></svg>',
  timer:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="8" cy="9" r="5"/><path d="M8 6.3V9l1.8 1.2M6.2 2h3.6"/></svg>',
  users:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="6" cy="5.5" r="2.3"/><path d="M2 13a4 4 0 0 1 8 0"/><circle cx="11.3" cy="6.2" r="1.7"/><path d="M10.5 10a3 3 0 0 1 3.5 3"/></svg>',
  wa:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M8 2a5.8 5.8 0 0 0-5 8.7L2.2 14l3.4-.8A5.8 5.8 0 1 0 8 2z"/><path d="M6.1 5.7c-.2-.4-.4-.4-.6-.4h-.4c-.2 0-.5.2-.6.5-.2.4-.5 1.1.2 2.2.7 1.1 1.8 1.9 2.9 2.2 1.1.3 1.4.1 1.7-.1.3-.2.6-.6.6-.9 0-.2-.1-.3-.3-.4l-.9-.4c-.2-.1-.3-.1-.5.1l-.3.4c-.1.1-.2.1-.4 0-.4-.2-1.1-.7-1.4-1.3-.1-.2 0-.3.1-.4l.3-.3c.1-.1.1-.2.1-.4l-.4-.9z" stroke-width="1.1"/></svg>',
  img:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="2" y="2.8" width="12" height="10.4" rx="1.6"/><circle cx="5.5" cy="6.2" r="1.1"/><path d="M2.5 11.8l3.2-3.2 2.3 2.3 2.2-2.2 3.3 3.1"/></svg>',
  cal:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="3.2" width="11.6" height="10.6" rx="1.6"/><path d="M5 1.8v2.6M11 1.8v2.6M2.2 6.6h11.6"/></svg>',
  key:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="8.5" r="3"/><path d="M8 6.5l5.5-3.5M11.3 4.4l1.4 1.6M9.5 5.6l1.2 1.3"/></svg>'
};

/* ---------- Estado ---------- */
const S = {
  me:null, users:[], names:{}, config:{inviteRequired:false, hasUsers:true},
  boards:[], boardId:null, lists:[], cards:[], boardLoaded:false, lastSync:null,
  view:"board",
  table:{from:"", to:"", preset:"friday", dateMode:"start", label:"all", assignee:"all", lists:new Set(), includeUndated:false, q:"", sortCol:"list", sortDir:"asc"},
  myTasks:{scope:"assigned", showDone:false, loaded:false, loading:false, boards:[], lists:[], cards:[]},
  wa:{loaded:false, loading:false, configured:false, state:"close", instance:"", settings:{enabled:true, notifyAssign:true, notifyComment:true, notifyDueDaily:false, dailyHour:"08:30"}, qrcode:null, pairingCode:null, messages:[], selected:new Set(), draft:"", sending:false, connecting:false},
  activity:{cardId:null, items:[], loading:false},
  uploadingAtt:false, pendingOpenCard:null, draftDesc:"", draftComment:"",
  composer:null, composerText:"", listComposer:null, editingList:null, editingListText:"",
  openCard:null, memberQuery:null,
  filter:{q:"", mine:false, labels:new Set()},
  dirty:{}, rendering:false, pending:0, needReload:false, started:false
};

/* ---------- Utilidades ---------- */
const $ = s => document.querySelector(s);
function h(tag, props, ...kids){
  const el = document.createElement(tag);
  if(props) for(const k in props){
    const v = props[k];
    if(v == null || v === false) continue;
    if(k === "class") el.className = v;
    else if(k === "style") el.style.cssText = v;
    else if(k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if(k === "value") el.value = v;
    else if(k === "checked") el.checked = !!v;
    else if(v === true) el.setAttribute(k, "");
    else el.setAttribute(k, v);
  }
  for(const c of kids.flat(Infinity)){
    if(c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
function uuid(){
  const b = new Uint8Array(16); crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const x = [...b].map(n => n.toString(16).padStart(2, "0")).join("");
  return x.slice(0,8) + "-" + x.slice(8,12) + "-" + x.slice(12,16) + "-" + x.slice(16,20) + "-" + x.slice(20);
}
const CID = uuid();
const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.id).localeCompare(String(b.id));
const nowISO = () => new Date().toISOString();
function lsGet(k){ try { return localStorage.getItem("qe:" + k); } catch(e){ return null; } }
function lsSet(k, v){ try { localStorage.setItem("qe:" + k, v); } catch(e){} }
function labelDef(key){ return LABELS.find(l => l.key === key); }
function labelName(key){ const b = curBoard(); const n = b && b.labels && b.labels[key]; return (n != null ? n : (labelDef(key) || {}).def) || ""; }
function curBoard(){ return S.boards.find(b => b.id === S.boardId) || null; }
function parseDay(s){ if(!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null; const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
function toDayStr(d){ return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function isoToDay(iso){ if(!iso) return ""; const d = new Date(iso); return Number.isNaN(d.getTime()) ? "" : toDayStr(d); }
function fmtBR(s){ const d = parseDay(s); if(!d) return "—"; return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear(); }
function parseBR(str){
  const t = String(str || "").trim();
  if(!t) return "";
  const m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if(!m) return null;
  const dd = Number(m[1]), mm = Number(m[2]), yyyy = Number(m[3]);
  if(yyyy < 1900 || yyyy > 2100 || mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
  const d = new Date(yyyy, mm - 1, dd);
  if(d.getFullYear() !== yyyy || d.getMonth() !== mm - 1 || d.getDate() !== dd) return null;
  return String(yyyy) + "-" + String(mm).padStart(2, "0") + "-" + String(dd).padStart(2, "0");
}
function maskBRDate(raw){
  const digits = String(raw || "").replace(/\D/g, "").slice(0, 8);
  if(digits.length <= 2) return digits;
  if(digits.length <= 4) return digits.slice(0, 2) + "/" + digits.slice(2);
  return digits.slice(0, 2) + "/" + digits.slice(2, 4) + "/" + digits.slice(4);
}
function brDateInput(opts){
  let curIso = opts.value || "";
  const txt = h("input", {
    id:opts.id || null,
    class:"br-date-txt",
    type:"text",
    inputmode:"numeric",
    maxlength:"10",
    autocomplete:"off",
    placeholder:"dd/mm/aaaa",
    value:curIso ? fmtBR(curIso) : "",
    "aria-label":opts.ariaLabel || "Data (dd/mm/aaaa)"
  });
  const native = h("input", {class:"br-date-native", type:"date", tabindex:"-1", "aria-hidden":"true", value:curIso});
  const btn = h("button", {class:"br-date-btn", type:"button", tabindex:"-1", title:"Escolher no calendário", "aria-label":"Abrir calendário"}, h("span", {class:"ic", "data-i":"cal"}));
  btn.addEventListener("click", e => {
    e.preventDefault(); e.stopPropagation();
    native.value = curIso || "";
    try { if(typeof native.showPicker === "function"){ native.showPicker(); return; } } catch(err){}
    native.focus(); native.click();
  });
  native.addEventListener("change", () => {
    curIso = native.value || "";
    txt.value = curIso ? fmtBR(curIso) : "";
    if(opts.id) S.dirty[opts.id] = false;
    if(opts.onChange) opts.onChange(curIso || null);
  });
  txt.addEventListener("input", e => {
    if(e.inputType && e.inputType.startsWith("delete")) return;
    const masked = maskBRDate(txt.value);
    if(txt.value !== masked) txt.value = masked;
  });
  const commit = () => {
    const raw = txt.value.trim();
    if(!raw){
      if(curIso !== ""){
        curIso = ""; native.value = "";
        if(opts.id) S.dirty[opts.id] = false;
        if(opts.onChange) opts.onChange(null);
      }
      return;
    }
    const iso = parseBR(raw);
    if(!iso){
      toast("Data inválida. Use o formato dd/mm/aaaa.");
      txt.value = curIso ? fmtBR(curIso) : "";
      if(opts.id) S.dirty[opts.id] = false;
      return;
    }
    txt.value = fmtBR(iso);
    native.value = iso;
    if(opts.id) S.dirty[opts.id] = false;
    if(iso !== curIso){
      curIso = iso;
      if(opts.onChange) opts.onChange(iso);
    }
  };
  txt.addEventListener("keydown", e => {
    if(e.key === "Enter"){ e.preventDefault(); commit(); txt.blur(); }
  });
  txt.addEventListener("blur", () => { if(!S.rendering) commit(); });
  const wrap = h("div", {class:"br-date" + (opts.className ? " " + opts.className : "")}, txt, btn, native);
  wrap.getIso = () => {
    const p = parseBR(txt.value);
    return p || curIso || "";
  };
  return wrap;
}
function fmtSync(d){ if(!d) return ""; return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear() + " às " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
function listById(id){ return S.lists.find(l => l.id === id) || null; }
function isDoneList(l){ return !!(l && /conclu[ií]d|finaliz|entregue|feito|\bdone\b/i.test(l.title || "")); }
function cardConcluded(c){ return !!c.done || isDoneList(listById(c.listId)); }
function cardStartDay(c){ return c.startDate || ""; }
function applyTablePreset(preset){
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const to = toDayStr(t);
  let from = "";
  if(preset === "friday"){
    const diff = ((t.getDay() - 5 + 7) % 7) || 7;
    const f = new Date(t); f.setDate(f.getDate() - diff); from = toDayStr(f);
  } else if(preset === "7d"){
    const f = new Date(t); f.setDate(f.getDate() - 7); from = toDayStr(f);
  } else if(preset === "30d"){
    const f = new Date(t); f.setDate(f.getDate() - 30); from = toDayStr(f);
  } else if(preset === "month"){
    from = toDayStr(new Date(t.getFullYear(), t.getMonth(), 1));
  } else if(preset === "3m"){
    const f = new Date(t); f.setMonth(f.getMonth() - 3); from = toDayStr(f);
  } else {
    S.table.preset = "all"; S.table.from = ""; S.table.to = ""; return;
  }
  S.table.preset = preset; S.table.from = from; S.table.to = to;
}
function fmtPhone(p){
  const d = String(p || "").replace(/\D/g, "");
  if(!d) return "";
  if(d.length === 13 && d.startsWith("55")) return "+55 (" + d.slice(2, 4) + ") " + d.slice(4, 9) + "-" + d.slice(9);
  if(d.length === 12 && d.startsWith("55")) return "+55 (" + d.slice(2, 4) + ") " + d.slice(4, 8) + "-" + d.slice(8);
  return "+" + d;
}
function fmtBytes(n){
  if(!n || n < 1024) return (n || 0) + " B";
  if(n < 1024 * 1024) return (n / 1024).toFixed(1).replace(".", ",") + " KB";
  return (n / (1024 * 1024)).toFixed(2).replace(".", ",") + " MB";
}
function fmtHours(n){
  if(n == null || !Number.isFinite(Number(n))) return "—";
  const v = Math.round(Number(n) * 100) / 100;
  return String(v).replace(".", ",") + "h";
}
function cardLoggedHours(c){
  if(Array.isArray(c.timeLogs) && c.timeLogs.length) return Math.round(c.timeLogs.reduce((a, x) => a + (Number(x.hours) || 0), 0) * 100) / 100;
  return Number(c.loggedHours) || 0;
}
function isImageMime(m){ return /^image\/(png|jpeg|webp|gif)$/i.test(String(m || "")); }
function fileExt(name){ const p = String(name || "").split("."); return p.length > 1 ? p.pop().slice(0, 5) : "ARQ"; }
const INLINE_IMG_RE = /!\[([^\]]*)\]\(\/api\/attachments\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\)/gi;
function stripInlineImages(txt){
  return String(txt || "").replace(INLINE_IMG_RE, (_, nm) => "[Imagem: " + (nm || "print") + "]");
}
let lightboxEl = null;
function closeLightbox(){ if(lightboxEl){ lightboxEl.remove(); lightboxEl = null; } }
function openLightbox(url, name){
  closeLightbox();
  const dl = url + (url.includes("?") ? "&" : "?") + "download=1";
  const ov = h("div", {class:"lb-overlay", role:"dialog", "aria-modal":"true", "aria-label":name || "Imagem",
    onpointerdown:e => { if(e.target === e.currentTarget) closeLightbox(); }},
    h("img", {class:"lb-img", src:url, alt:name || "Imagem"}),
    h("div", {class:"lb-bar"},
      h("span", null, name || "Imagem"),
      h("a", {class:"btn", href:dl}, "Baixar"),
      h("button", {class:"btn", type:"button", onclick:closeLightbox}, "Fechar")));
  document.body.append(ov);
  lightboxEl = ov;
}
function makeInlineImgFigure(attId, name, onChanged){
  const url = "/api/attachments/" + attId;
  const img = h("img", {src:url, alt:name || "print", draggable:"false"});
  img.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); openLightbox(url, name || "print"); });
  const del = h("button", {type:"button", class:"inline-img-del", title:"Remover imagem do texto", "aria-label":"Remover imagem"}, "×");
  del.addEventListener("click", e => {
    e.preventDefault(); e.stopPropagation();
    const fig = del.closest("figure");
    if(fig) fig.remove();
    if(onChanged) onChanged();
  });
  return h("figure", {class:"inline-img", contenteditable:"false", "data-att-id":attId, "data-att-name":name || "print"}, img, del);
}
function fillRichEditor(ed, text, onChanged){
  ed.replaceChildren();
  const str = String(text || "");
  if(!str) return;
  let last = 0, m;
  INLINE_IMG_RE.lastIndex = 0;
  let endedWithImg = false;
  while((m = INLINE_IMG_RE.exec(str)) !== null){
    if(m.index > last){
      let seg = str.slice(last, m.index);
      if(last > 0 && seg.startsWith("\n")) seg = seg.slice(1);
      if(seg.endsWith("\n")) seg = seg.slice(0, -1);
      if(seg) ed.append(document.createTextNode(seg));
    }
    ed.append(makeInlineImgFigure(m[2], m[1] || "print", onChanged));
    last = m.index + m[0].length;
    endedWithImg = true;
  }
  if(last < str.length){
    let tail = str.slice(last);
    if(last > 0 && tail.startsWith("\n")) tail = tail.slice(1);
    if(tail){ ed.append(document.createTextNode(tail)); endedWithImg = false; }
  }
  if(endedWithImg) ed.append(document.createTextNode("\n"));
}
function serializeRich(ed){
  function walk(node){
    if(node.nodeType === 3) return node.nodeValue || "";
    if(node.nodeType !== 1) return "";
    const tag = node.tagName;
    if(tag === "FIGURE" && node.dataset.attId){
      const safeName = String(node.dataset.attName || "print").replace(/[\]\r\n]/g, "");
      return "\n![" + safeName + "](/api/attachments/" + node.dataset.attId + ")\n";
    }
    if(tag === "BR") return "\n";
    let inner = "";
    const kids = [...node.childNodes];
    for(let i = 0; i < kids.length; i++){
      const k = kids[i];
      if(k.nodeType === 1 && k.tagName === "BR" && i === kids.length - 1 && (tag === "DIV" || tag === "P") && inner !== "") continue;
      inner += walk(k);
    }
    if(tag === "DIV" || tag === "P"){
      return "\n" + inner;
    }
    return inner;
  }
  let out = "";
  const kids = [...ed.childNodes];
  for(let i = 0; i < kids.length; i++){
    const k = kids[i];
    if(k.nodeType === 1 && (k.tagName === "DIV" || k.tagName === "P")){
      const part = walk(k);
      out += (i === 0 ? part.replace(/^\n/, "") : part);
    } else {
      out += walk(k);
    }
  }
  out = out.replace(/\r\n/g, "\n").replace(/\u00a0/g, " ");
  out = out.replace(/\n{3,}/g, "\n\n").replace(/^\n+/, "").replace(/\n+$/, "");
  return out;
}
function renderRichView(text){
  const wrap = h("div", {class:"rich-view"});
  const str = String(text || "");
  let last = 0, m;
  INLINE_IMG_RE.lastIndex = 0;
  while((m = INLINE_IMG_RE.exec(str)) !== null){
    if(m.index > last){
      let seg = str.slice(last, m.index);
      if(last > 0 && seg.startsWith("\n")) seg = seg.slice(1);
      if(seg.endsWith("\n")) seg = seg.slice(0, -1);
      if(seg) wrap.append(document.createTextNode(seg));
    }
    const url = "/api/attachments/" + m[2];
    const alt = m[1] || "print";
    const img = h("img", {class:"inline-img-view", src:url, alt, loading:"lazy"});
    img.addEventListener("click", () => openLightbox(url, alt));
    wrap.append(img);
    last = m.index + m[0].length;
  }
  if(last < str.length){
    let tail = str.slice(last);
    if(last > 0 && tail.startsWith("\n")) tail = tail.slice(1);
    if(tail) wrap.append(document.createTextNode(tail));
  }
  return wrap;
}
function insertImgIntoRich(ed, att, savedRange, onChanged){
  const fig = makeInlineImgFigure(att.id, att.name, onChanged);
  const nl = document.createTextNode("\n");
  const sel = window.getSelection();
  let range = savedRange && ed.contains(savedRange.commonAncestorContainer) ? savedRange : null;
  if(!range && sel && sel.rangeCount && ed.contains(sel.getRangeAt(0).commonAncestorContainer)){
    range = sel.getRangeAt(0);
  }
  if(range){
    range.deleteContents();
    // Evitar inserir dentro de uma figure
    let anc = range.startContainer;
    const inFig = anc.nodeType === 1 ? anc.closest("figure") : (anc.parentElement && anc.parentElement.closest("figure"));
    if(inFig && inFig.parentNode){
      inFig.parentNode.insertBefore(fig, inFig.nextSibling);
      inFig.parentNode.insertBefore(nl, fig.nextSibling);
    } else {
      range.insertNode(nl);
      range.insertNode(fig);
    }
  } else {
    if(ed.lastChild && !(ed.lastChild.nodeType === 3 && ed.lastChild.nodeValue.endsWith("\n"))){
      ed.append(document.createTextNode("\n"));
    }
    ed.append(fig, nl);
  }
  if(sel){
    const r = document.createRange();
    r.setStartAfter(nl);
    r.collapse(true);
    sel.removeAllRanges();
    sel.addRange(r);
  }
  ed.focus();
  if(onChanged) onChanged();
}
function fmtDay(s){ const d = parseDay(s); if(!d) return ""; return fmtBR(s); }
function dueState(c){
  if(!c.due) return "";
  if(c.done) return "ok";
  const d = parseDay(c.due); if(!d) return "";
  const t = new Date(); t.setHours(0,0,0,0);
  const diff = Math.round((d - t) / 86400000);
  if(diff < 0) return "late";
  if(diff <= 2) return "soon";
  return "";
}
function dueTitle(c){ const st = dueState(c); return st === "ok" ? "Concluído" : st === "late" ? "Prazo vencido" : st === "soon" ? "Vence em breve" : "Prazo"; }
function ago(iso){
  const t = Date.parse(iso); if(!t) return "";
  const s = (Date.now() - t) / 1000;
  if(s < 60) return "agora";
  if(s < 3600) return "há " + Math.floor(s / 60) + " min";
  if(s < 86400) return "há " + Math.floor(s / 3600) + " h";
  const d = new Date(t);
  return d.getDate() + " " + MONTHS[d.getMonth()] + " às " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}
function nameOf(id){ if(!id) return "Alguém"; return S.names[id] || "Ex-membro"; }
function initials(name){
  const p = String(name || "?").trim().split(/\s+/).filter(Boolean);
  if(!p.length) return "?";
  return ((p[0][0] || "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
}
function hue(id){ let x = 0; for(const ch of String(id)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x % 360; }
function avatar(id){ const n = nameOf(id); return h("span", {class:"av", title:n, style:"--avc:hsl(" + hue(id) + " 42% 44%)", "aria-label":n}, initials(n)); }
function icon(n){ const s = document.createElement("span"); s.className = "ic"; s.innerHTML = I[n]; return s; }
function hydrateIcons(root){ root.querySelectorAll("[data-i]").forEach(el => { if(!el.firstChild) el.innerHTML = I[el.dataset.i] || ""; }); }
function toast(msg){ const t = h("div", {class:"toast"}, msg); $("#toasts").append(t); setTimeout(() => t.remove(), 4500); }
function setStatus(kind, text){ const s = $("#status"); s.dataset.kind = kind; s.textContent = text; }

/* ---------- API ---------- */
class ApiError extends Error { constructor(msg, status){ super(msg); this.status = status; } }
async function api(method, url, body){
  let r;
  try {
    r = await fetch(url, {
      method, credentials:"same-origin",
      headers:{"Content-Type":"application/json", "X-Client-Id":CID},
      body: method === "GET" ? undefined : JSON.stringify(body || {})
    });
  } catch(e){ throw new ApiError("Sem conexão com o servidor.", 0); }
  let data = null;
  try { data = await r.json(); } catch(e){}
  if(r.status === 401 && S.started && !url.startsWith("/api/auth")){ sessionExpired(); }
  if(!r.ok) throw new ApiError((data && data.error) || "Erro " + r.status, r.status);
  return data;
}
async function mutate(fn){
  S.pending++;
  try { return await fn(); }
  catch(e){
    if(e.status !== 401) toast(e.message || "Não foi possível salvar.");
    S.needReload = true;
    return null;
  } finally {
    S.pending--;
    if(S.pending === 0 && S.needReload){ S.needReload = false; loadBoard(); }
  }
}

/* ---------- Login e Recuperação de Senha ---------- */
let authMode = "login", resetToken = null, resetTarget = null;
function showAuth(msg, okMsg){
  S.started = false;
  stopEvents();
  $("#app").hidden = true;
  $("#auth").hidden = false;
  S.openCard = null; $("#modalRoot").replaceChildren(); closePop();
  setAuthMode(resetToken ? "resetLink" : (S.config.hasUsers ? "login" : "register"));
  $("#authErr").textContent = msg || "";
  $("#authOk").textContent = okMsg || "";
}
function setAuthMode(mode, opts){
  opts = opts || {};
  authMode = mode;
  const reg = mode === "register";
  const forgot = mode === "forgot";
  const reset = mode === "reset";
  const resetLink = mode === "resetLink";
  const login = mode === "login";

  $("#rowName").hidden = !reg;
  $("#rowEmail").hidden = resetLink;
  $("#rowCode").hidden = !reset;
  $("#rowPass").hidden = forgot;
  $("#rowPass2").hidden = !(reset || resetLink);
  $("#rowInvite").hidden = !(reg && S.config.inviteRequired);
  $("#rowForgotLink").hidden = !(login && S.config.hasUsers);

  $("#aPassLbl").textContent = (reset || resetLink) ? "Nova senha" : "Senha";
  $("#aPass").autocomplete = login ? "current-password" : "new-password";
  if(opts.email) $("#aEmail").value = opts.email;
  if(!opts.keepMsg){ $("#authErr").textContent = ""; $("#authOk").textContent = ""; }
  if(opts.okMsg) $("#authOk").textContent = opts.okMsg;

  const rec = (S.config && S.config.recovery) || {};
  const chs = [rec.whatsapp ? "WhatsApp" : null, rec.email ? "e-mail" : null].filter(Boolean);
  const chTxt = chs.length ? ("pelo " + chs.join(" ou ")) : "pelo canal configurado (ou peça um link ao administrador)";

  if(reg){
    $("#authTitle").textContent = S.config.hasUsers ? "Criar conta" : "Primeiro acesso";
    $("#authHint").textContent = S.config.hasUsers ? "Crie sua conta para usar o quadro da equipe." : "Crie a primeira conta. Ela será a de administrador.";
    $("#authSubmit").textContent = "Criar conta";
  } else if(forgot){
    $("#authTitle").textContent = "Recuperar senha";
    $("#authHint").textContent = "Informe seu e-mail para receber um código de 6 dígitos " + chTxt + ".";
    $("#authSubmit").textContent = "Enviar código";
  } else if(reset){
    $("#authTitle").textContent = "Redefinir senha";
    $("#authHint").textContent = "Digite o código de 6 dígitos recebido e escolha sua nova senha (mín. 8 caracteres).";
    $("#authSubmit").textContent = "Salvar nova senha";
  } else if(resetLink){
    $("#authTitle").textContent = "Definir nova senha";
    $("#authHint").textContent = resetTarget
      ? ("Conta: " + resetTarget.name + " (" + resetTarget.email + "). Escolha uma nova senha com pelo menos 8 caracteres.")
      : "Escolha uma nova senha com pelo menos 8 caracteres.";
    $("#authSubmit").textContent = "Salvar nova senha";
  } else {
    $("#authTitle").textContent = "Entrar";
    $("#authHint").textContent = "Use o e-mail e a senha da sua conta.";
    $("#authSubmit").textContent = "Entrar";
  }

  const sw = $("#authSwitch");
  if(forgot){
    sw.replaceChildren(
      h("button", {type:"button", onclick:() => setAuthMode("reset")}, "Já tenho o código"),
      " · ",
      h("button", {type:"button", onclick:() => setAuthMode("login")}, "Voltar para entrar"));
  } else if(reset){
    sw.replaceChildren(
      h("button", {type:"button", onclick:() => setAuthMode("forgot")}, "Reenviar código"),
      " · ",
      h("button", {type:"button", onclick:() => setAuthMode("login")}, "Voltar para entrar"));
  } else if(resetLink){
    sw.replaceChildren(
      h("button", {type:"button", onclick:() => { resetToken = null; resetTarget = null; setAuthMode("login"); }}, "Voltar para entrar"));
  } else {
    sw.replaceChildren(reg ? "Já tem conta? " : "Ainda não tem conta? ",
      h("button", {type:"button", onclick:() => setAuthMode(reg ? "login" : "register")}, reg ? "Entrar" : "Criar conta"));
  }
  const focusEl = reg ? $("#aName") : reset ? $("#aCode") : resetLink ? $("#aPass") : $("#aEmail");
  setTimeout(() => focusEl && focusEl.focus(), 0);
}
function bindAuth(){
  $("#forgotBtn").addEventListener("click", () => setAuthMode("forgot"));
  $("#authForm").addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("#authSubmit"); btn.disabled = true;
    $("#authErr").textContent = "";
    $("#authOk").textContent = "";
    try {
      if(authMode === "forgot"){
        const email = $("#aEmail").value.trim();
        const r = await api("POST", "/api/auth/forgot", {email});
        $("#aCode").value = ""; $("#aPass").value = ""; $("#aPass2").value = "";
        setAuthMode("reset", {email, okMsg:r.message});
        return;
      }
      if(authMode === "reset" || authMode === "resetLink"){
        const p1 = $("#aPass").value, p2 = $("#aPass2").value;
        if(p1 !== p2){ $("#authErr").textContent = "As duas senhas não conferem."; return; }
        const body = authMode === "resetLink"
          ? {token:resetToken, password:p1}
          : {email:$("#aEmail").value.trim(), code:$("#aCode").value.trim(), password:p1};
        const r = await api("POST", "/api/auth/reset", body);
        resetToken = null; resetTarget = null;
        $("#aPass").value = ""; $("#aPass2").value = ""; $("#aCode").value = "";
        setAuthMode("login", {email:r.email, okMsg:"Senha redefinida com sucesso! Agora você já pode entrar."});
        return;
      }
      const body = {email:$("#aEmail").value, password:$("#aPass").value};
      let me;
      if(authMode === "register"){
        body.name = $("#aName").value; body.inviteCode = $("#aInvite").value;
        me = await api("POST", "/api/auth/register", body);
      } else {
        me = await api("POST", "/api/auth/login", body);
      }
      $("#aPass").value = "";
      S.me = me;
      startApp();
    } catch(err){
      $("#authErr").textContent = err.message;
    } finally { btn.disabled = false; }
  });
}
function sessionExpired(){ if(S.started) showAuth("Sua sessão expirou. Entre novamente."); }
async function logout(){
  try { await api("POST", "/api/auth/logout"); } catch(e){}
  S.me = null; S.boards = []; S.boardId = null; S.lists = []; S.cards = [];
  showAuth();
}

/* ---------- Inicialização ---------- */
async function boot(){
  const params = new URLSearchParams(window.location.search);
  const qReset = params.get("reset");
  const qView = params.get("view");
  const qBoard = params.get("board");
  if(qBoard) lsSet("board", qBoard);
  const pickView = (qView === "board" || qView === "table" || qView === "tasks" || qView === "wa") ? qView : lsGet("view");
  S.view = (pickView === "table" || pickView === "tasks" || pickView === "wa") ? pickView : "board";
  if(qView) lsSet("view", S.view);
  if(qView || qBoard || qReset){ try { history.replaceState(null, "", "/"); } catch(e){} }
  applyTablePreset("friday");
  hydrateIcons(document);
  bindAuth();
  bindHeader();
  try { S.config = await api("GET", "/api/config"); } catch(e){}
  if(qReset){
    try {
      const info = await api("GET", "/api/auth/reset-info?token=" + encodeURIComponent(qReset));
      if(info && info.valid){
        resetToken = qReset;
        resetTarget = info;
        showAuth();
        return;
      }
    } catch(e){}
    showAuth("Este link de redefinição é inválido ou já expirou. Solicite um novo código abaixo.");
    return;
  }
  try { S.me = await api("GET", "/api/me"); }
  catch(e){
    if(e.status === 401) return showAuth();
    $("#auth").hidden = false; $("#authErr").textContent = "Não foi possível falar com o servidor. Recarregue a página."; return;
  }
  startApp();
}
async function startApp(){
  S.started = true;
  $("#auth").hidden = true;
  $("#app").hidden = false;
  renderUserBtn();
  render();
  await Promise.all([loadUsers(), loadBoards()]);
  if(S.view === "tasks") loadMyTasks();
  if(S.view === "wa") loadWhatsApp();
  startEvents();
}
async function loadUsers(){
  try {
    S.users = await api("GET", "/api/users");
    S.names = {}; S.users.forEach(u => { S.names[u.id] = u.name; });
    const me = S.users.find(u => S.me && u.id === S.me.id); if(me) S.me = Object.assign({}, S.me, me);
    renderUserBtn(); scheduleRender();
  } catch(e){}
}
async function loadBoards(){
  try {
    S.boards = (await api("GET", "/api/boards")).sort(byOrder);
    S.boardsLoaded = true;
    if(!(S.boardId && S.boards.some(b => b.id === S.boardId))){
      const saved = lsGet("board");
      openBoard((S.boards.find(b => b.id === saved) || S.boards[0] || {}).id || null);
    }
    scheduleRender();
  } catch(e){ if(e.status !== 401) setStatus("err", e.message); }
}
let loadSeq = 0;
function openBoard(id){
  S.boardId = id; S.lists = []; S.cards = []; S.boardLoaded = false;
  S.openCard = null; S.composer = null; S.listComposer = null; S.editingList = null;
  S.filter.labels.clear();
  S.table.label = "all"; S.table.lists.clear();
  if(id) lsSet("board", id);
  scheduleRender();
  if(id) loadBoard();
}
async function loadBoard(){
  const id = S.boardId; if(!id) return;
  const seq = ++loadSeq;
  try {
    const d = await api("GET", "/api/boards/" + id);
    if(seq !== loadSeq || id !== S.boardId) return;
    if(S.pending > 0){ S.needReload = true; return; }
    const i = S.boards.findIndex(b => b.id === id);
    if(i >= 0) S.boards[i] = d.board;
    S.lists = d.lists.sort(byOrder);
    S.cards = d.cards;
    S.boardLoaded = true;
    S.lastSync = new Date();
    if(S.pendingOpenCard && S.cards.some(c => c.id === S.pendingOpenCard)){
      const cid = S.pendingOpenCard; S.pendingOpenCard = null;
      openCard(cid);
    } else {
      scheduleRender();
    }
    if(S.openCard) loadActivity(S.openCard);
  } catch(e){
    if(e.status === 404){ toast("Este quadro foi excluído."); S.boardId = null; loadBoards(); }
    else if(e.status !== 401) setStatus("err", e.message);
  }
}

/* ---------- Tempo real ---------- */
let ES = null, reloadTimer = null;
function queueReload(){
  if(S.pending > 0){ S.needReload = true; return; }
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => { loadBoard(); if(S.view === "tasks") loadMyTasks(); }, 150);
}
function startEvents(){
  stopEvents();
  let wasDown = false;
  ES = new EventSource("/api/events");
  ES.onopen = () => {
    setStatus("ok", "Conectado");
    if(wasDown){ wasDown = false; loadUsers(); loadBoards(); loadBoard(); }
  };
  ES.onerror = () => {
    wasDown = true;
    setStatus("warn", "Reconectando…");
    if(ES && ES.readyState === 2){
      api("GET", "/api/me").then(() => setTimeout(startEvents, 3000)).catch(() => {});
    }
  };
  ES.addEventListener("board", e => {
    let d; try { d = JSON.parse(e.data); } catch(err){ return; }
    if(d.origin === CID) return;
    if(d.boardId === S.boardId || S.view === "tasks") queueReload();
  });
  ES.addEventListener("boards", e => {
    let d; try { d = JSON.parse(e.data); } catch(err){ return; }
    if(d.origin === CID) return;
    loadBoards();
  });
  ES.addEventListener("users", () => loadUsers());
}
function stopEvents(){ if(ES){ ES.close(); ES = null; } }

/* ---------- Foco preservado entre renderizações ---------- */
function captureFocus(scope){
  const a = document.activeElement;
  if(!a || !a.id || !scope.contains(a)) return null;
  let s = null, e = null;
  try { s = a.selectionStart; e = a.selectionEnd; } catch(err){}
  return {id:a.id, value:a.value, s, e};
}
function restoreFocus(f){
  if(!f) return;
  const el = document.getElementById(f.id);
  if(!el) return;
  if(S.dirty[f.id] && typeof f.value === "string" && !el.isContentEditable && el.value !== f.value && el.type !== "checkbox") el.value = f.value;
  el.focus({preventScroll:true});
  if(el.isContentEditable){
    try {
      const r = document.createRange();
      r.selectNodeContents(el);
      r.collapse(false);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    } catch(err){}
  } else {
    try { if(f.s != null) el.setSelectionRange(f.s, f.e); } catch(err){}
  }
  if(el.classList.contains("autogrow")) grow(el);
}
document.addEventListener("input", e => { if(e.target && e.target.id) S.dirty[e.target.id] = true; }, true);
function grow(el){ el.style.height = "auto"; el.style.height = el.scrollHeight + "px"; }

/* ---------- Ações ---------- */
function setCard(id, patch){
  const i = S.cards.findIndex(c => c.id === id);
  if(i >= 0){ S.cards = S.cards.slice(); S.cards[i] = Object.assign({}, S.cards[i], patch, {updatedAt:nowISO(), updatedBy:S.me.id}); }
  scheduleRender();
}
function patchCard(id, patch){
  setCard(id, patch);
  return mutate(() => api("PATCH", "/api/cards/" + id, patch));
}
async function createBoard(name){
  name = name.trim(); if(!name) return;
  const b = await mutate(() => api("POST", "/api/boards", {id:uuid(), name}));
  if(!b) return;
  S.boards = S.boards.concat(b).sort(byOrder);
  openBoard(b.id);
}
async function deleteBoard(b){
  const ok = await confirmBox("O quadro “" + b.name + "” e todos os cartões dele serão excluídos para toda a equipe.", "Excluir quadro");
  if(!ok) return;
  const r = await mutate(() => api("DELETE", "/api/boards/" + b.id));
  if(!r) return;
  S.boards = S.boards.filter(x => x.id !== b.id);
  if(S.boardId === b.id) openBoard((S.boards[0] || {}).id || null);
  toast("Quadro excluído.");
}
function addList(title){
  title = title.trim(); if(!title) return;
  const order = (S.lists.length ? S.lists[S.lists.length - 1].order : 0) + 1024;
  const id = uuid();
  S.lists = S.lists.concat({id, title, order}).sort(byOrder);
  mutate(() => api("POST", "/api/boards/" + S.boardId + "/lists", {id, title, order}));
}
function cardsIn(listId){ return S.cards.filter(c => c.listId === listId).sort(byOrder); }
function addCard(listId, title){
  title = title.trim(); if(!title) return;
  const inList = cardsIn(listId);
  const order = (inList.length ? inList[inList.length - 1].order : 0) + 1024;
  const id = uuid();
  S.cards = S.cards.concat({id, listId, title, desc:"", order, labels:[], assignees:[], startDate:null, due:null, done:false, estimatedHours:null, checklist:[], comments:[], attachments:[], timeLogs:[], createdBy:S.me.id, createdAt:nowISO()});
  mutate(() => api("POST", "/api/lists/" + listId + "/cards", {id, title, order}));
}
async function deleteCard(card){
  const ok = await confirmBox("O cartão “" + card.title + "” será excluído para toda a equipe.", "Excluir cartão");
  if(!ok) return;
  S.openCard = null;
  S.cards = S.cards.filter(c => c.id !== card.id);
  scheduleRender();
  mutate(() => api("DELETE", "/api/cards/" + card.id));
}
async function deleteList(list){
  const n = cardsIn(list.id).length;
  const msg = n ? "A lista “" + list.title + "” e seus " + n + " cartão(ões) serão excluídos." : "A lista “" + list.title + "” será excluída.";
  const ok = await confirmBox(msg, "Excluir lista");
  if(!ok) return;
  S.lists = S.lists.filter(l => l.id !== list.id);
  S.cards = S.cards.filter(c => c.listId !== list.id);
  scheduleRender();
  mutate(() => api("DELETE", "/api/lists/" + list.id));
}
function moveList(list, dir){
  const L = S.lists; const i = L.findIndex(l => l.id === list.id);
  let order;
  if(dir < 0){ if(i <= 0) return; order = i - 2 >= 0 ? (L[i - 2].order + L[i - 1].order) / 2 : L[i - 1].order - 1024; }
  else { if(i < 0 || i >= L.length - 1) return; order = i + 2 < L.length ? (L[i + 1].order + L[i + 2].order) / 2 : L[i + 1].order + 1024; }
  S.lists = L.map(l => l.id === list.id ? Object.assign({}, l, {order}) : l).sort(byOrder);
  scheduleRender();
  mutate(() => api("PATCH", "/api/lists/" + list.id, {order}));
}
function renameList(list, title){
  title = title.trim();
  if(!title || title === list.title) return;
  S.lists = S.lists.map(l => l.id === list.id ? Object.assign({}, l, {title}) : l);
  mutate(() => api("PATCH", "/api/lists/" + list.id, {title}));
}

/* ---------- Filtros ---------- */
function filterActive(){ return !!(S.filter.q || S.filter.mine || S.filter.labels.size); }
function passes(c){
  const f = S.filter;
  if(f.q){ const q = f.q.toLowerCase(); if(!String(c.title || "").toLowerCase().includes(q) && !String(c.desc || "").toLowerCase().includes(q)) return false; }
  if(f.mine && !(c.assignees || []).includes(S.me.id)) return false;
  if(f.labels.size && !(c.labels || []).some(k => f.labels.has(k))) return false;
  return true;
}

/* ---------- Renderização ---------- */
let renderQueued = false;
function scheduleRender(){
  if(D && D.started) return;
  if(renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => { renderQueued = false; render(); });
}
function render(){
  if(!S.started) return;
  S.rendering = true;
  try {
    renderHeader();
    if(S.view === "table") renderTable();
    else if(S.view === "tasks") renderMyTasks();
    else if(S.view === "wa") renderWhatsApp();
    else renderBoard();
    renderModal();
  }
  finally { S.rendering = false; }
}
function renderUserBtn(){
  const b = $("#userBtn");
  b.replaceChildren(S.me ? avatar(S.me.id) : "");
  if(S.me) b.title = S.me.name;
}
function renderHeader(){
  const b = curBoard();
  const isBoard = S.view === "board";
  const isTable = S.view === "table";
  const isTasks = S.view === "tasks";
  const isWa = S.view === "wa";
  $("#boardName").textContent = b ? b.name : (S.boardsLoaded ? (S.boards.length ? "Escolha um quadro" : "Nenhum quadro") : "Carregando…");
  document.documentElement.style.setProperty("--tint", TINTS[(b && b.tint) || "mar"] || TINTS.mar);
  $(".bar").classList.toggle("is-table", !isBoard);
  $("#viewBoardBtn").setAttribute("aria-selected", String(isBoard));
  $("#viewTableBtn").setAttribute("aria-selected", String(isTable));
  $("#viewTasksBtn").setAttribute("aria-selected", String(isTasks));
  $("#viewWaBtn").setAttribute("aria-selected", String(isWa));
  const dashLink = $("#openDashboardBtn");
  if(dashLink) dashLink.href = b ? "/dashboard.html?board=" + encodeURIComponent(b.id) : "/dashboard.html";
  $("#boardTools").hidden = !isBoard;
  $("#boardArea").hidden = !isBoard;
  $("#tableArea").hidden = !isTable;
  $("#myTasksArea").hidden = !isTasks;
  $("#waArea").hidden = !isWa;
  $("#mineBtn").setAttribute("aria-pressed", String(S.filter.mine));
  $("#labelFilters").replaceChildren(...(b ? LABELS.map(l => {
    const on = S.filter.labels.has(l.key);
    const n = labelName(l.key) || "Sem nome";
    return h("button", {type:"button", class:"chip", "aria-pressed":String(on), title:"Filtrar por " + n, onclick:() => { on ? S.filter.labels.delete(l.key) : S.filter.labels.add(l.key); scheduleRender(); }},
      h("span", {class:"sw", style:"--c:" + l.color}), n);
  }) : []));
}
function renderBoard(){
  const wrap = $("#lists");
  const area = $("#boardArea");
  if(!S.boardsLoaded){ wrap.replaceChildren(h("div", {class:"empty"}, h("p", null, "Carregando quadros…"))); return; }
  if(!S.boards.length){ wrap.replaceChildren(emptyBoards()); return; }
  if(!S.boardId){ wrap.replaceChildren(); return; }
  if(!S.boardLoaded){ wrap.replaceChildren(h("div", {class:"empty"}, h("p", null, "Carregando quadro…"))); return; }
  const focus = captureFocus(wrap);
  const sx = area.scrollLeft;
  const sy = {};
  wrap.querySelectorAll(".list").forEach(l => { const c = l.querySelector(".cards"); if(c) sy[l.dataset.id] = c.scrollTop; });
  const kids = S.lists.map(list => {
    const all = cardsIn(list.id);
    return renderList(list, all.filter(passes), all.length);
  });
  kids.push(renderAddList());
  wrap.replaceChildren(...kids);
  hydrateIcons(wrap);
  area.scrollLeft = sx;
  wrap.querySelectorAll(".list").forEach(l => { const c = l.querySelector(".cards"); if(c && sy[l.dataset.id] != null) c.scrollTop = sy[l.dataset.id]; });
  restoreFocus(focus);
}
function emptyBoards(){
  const input = h("input", {id:"firstBoard", class:"field", placeholder:"Ex.: Projetos do time", maxlength:"80", "aria-label":"Nome do quadro"});
  const go = () => { const v = input.value; if(v.trim()){ S.dirty.firstBoard = false; createBoard(v); } };
  input.addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  return h("div", {class:"empty"},
    h("h2", null, "Crie o primeiro quadro"),
    h("p", null, "Cada quadro já começa com as listas A fazer, Em andamento e Concluído."),
    h("div", {class:"composer"}, input, h("div", {class:"row", style:"justify-content:center"}, h("button", {class:"btn primary", type:"button", onclick:go}, "Criar quadro"))));
}
function renderList(list, cards, total){
  let titleEl;
  if(S.editingList === list.id){
    titleEl = h("input", {id:"lt-" + list.id, class:"list-title-input", value:S.editingListText, maxlength:"80", "aria-label":"Nome da lista"});
    titleEl.addEventListener("input", () => { S.editingListText = titleEl.value; });
    const commit = () => { if(S.rendering || S.editingList !== list.id) return; S.editingList = null; renameList(list, titleEl.value); scheduleRender(); };
    titleEl.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); commit(); } else if(e.key === "Escape"){ e.stopPropagation(); S.editingList = null; scheduleRender(); } });
    titleEl.addEventListener("blur", commit);
  } else {
    titleEl = h("h2", {class:"list-title", tabindex:"0", title:"Clique para renomear"}, list.title || "Sem nome");
    const start = () => { S.editingList = list.id; S.editingListText = list.title || ""; render(); const el = document.getElementById("lt-" + list.id); if(el){ el.focus(); el.select(); } };
    titleEl.addEventListener("click", start);
    titleEl.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); start(); } });
  }
  const head = h("header", {class:"list-head"}, titleEl,
    h("span", {class:"count", title:filterActive() ? "Visíveis / total" : "Cartões"}, filterActive() ? cards.length + "/" + total : String(total)),
    h("button", {class:"icon-btn", type:"button", "aria-label":"Opções da lista " + list.title, onclick:e => listMenu(e.currentTarget, list)}, h("span", {class:"ic", "data-i":"dots"})));
  const body = h("div", {class:"cards"}, cards.map(renderCard));
  let foot;
  if(S.composer === list.id){
    const ta = h("textarea", {id:"cmp-" + list.id, rows:"2", placeholder:"Título do cartão", maxlength:"300", value:S.composerText, "aria-label":"Título do novo cartão"});
    ta.addEventListener("input", () => { S.composerText = ta.value; });
    const submit = () => { const v = ta.value; if(!v.trim()) return; S.composerText = ""; S.dirty[ta.id] = false; addCard(list.id, v); render(); const el = document.getElementById("cmp-" + list.id); if(el){ el.value = ""; el.focus(); el.scrollIntoView({block:"nearest"}); } };
    ta.addEventListener("keydown", e => {
      if(e.key === "Enter" && !e.shiftKey){ e.preventDefault(); submit(); }
      else if(e.key === "Escape"){ e.stopPropagation(); S.composer = null; scheduleRender(); }
    });
    foot = h("div", {class:"composer"}, ta,
      h("div", {class:"row"},
        h("button", {class:"btn primary", type:"button", onclick:submit}, "Adicionar cartão"),
        h("button", {class:"icon-btn", type:"button", "aria-label":"Cancelar", onclick:() => { S.composer = null; scheduleRender(); }}, h("span", {class:"ic", "data-i":"x"}))));
  } else {
    foot = h("button", {class:"add-card", type:"button", onclick:() => {
      S.composer = list.id; S.composerText = ""; render();
      const el = document.getElementById("cmp-" + list.id); if(el){ el.focus(); el.scrollIntoView({block:"nearest"}); }
    }}, h("span", {class:"ic", "data-i":"plus"}), "Adicionar cartão");
  }
  return h("section", {class:"list", "data-id":list.id, "aria-label":"Lista " + list.title}, head, body, foot);
}
function renderAddList(){
  if(S.listComposer != null){
    const inp = h("input", {id:"newlist", placeholder:"Nome da lista", maxlength:"80", value:S.listComposer, "aria-label":"Nome da nova lista"});
    inp.addEventListener("input", () => { S.listComposer = inp.value; });
    const submit = () => { const v = inp.value; if(!v.trim()) return; S.dirty.newlist = false; addList(v); S.listComposer = ""; render(); const el = $("#newlist"); if(el){ el.value = ""; el.focus(); $("#boardArea").scrollLeft = 1e6; } };
    inp.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); submit(); } else if(e.key === "Escape"){ e.stopPropagation(); S.listComposer = null; scheduleRender(); } });
    return h("div", {class:"add-list"}, h("div", {class:"composer"}, inp,
      h("div", {class:"row"}, h("button", {class:"btn primary", type:"button", onclick:submit}, "Adicionar lista"),
        h("button", {class:"icon-btn", type:"button", "aria-label":"Cancelar", onclick:() => { S.listComposer = null; scheduleRender(); }}, h("span", {class:"ic", "data-i":"x"})))));
  }
  return h("div", {class:"add-list"}, h("button", {type:"button", onclick:() => { S.listComposer = ""; render(); const el = $("#newlist"); if(el) el.focus(); }},
    h("span", {class:"ic", "data-i":"plus"}), S.lists.length ? "Adicionar outra lista" : "Adicionar uma lista"));
}
function labelPill(key){
  const d = labelDef(key); if(!d) return null;
  const n = labelName(key);
  return h("span", {class:"lbl" + (d.dark ? " dk" : "") + (n ? "" : " blank"), style:"--c:" + d.color, title:n || null}, n);
}
function renderCard(c){
  const labels = (c.labels || []).filter(labelDef);
  const cl = c.checklist || [];
  const clDone = cl.filter(x => x.done).length;
  const nCom = (c.comments || []).length;
  const nAtt = (c.attachments || []).length;
  const hrs = cardLoggedHours(c);
  const hrsTxt = (hrs > 0 || c.estimatedHours != null) ? (hrs > 0 && c.estimatedHours != null ? fmtHours(hrs) + "/" + fmtHours(c.estimatedHours) : hrs > 0 ? fmtHours(hrs) : "est. " + fmtHours(c.estimatedHours)) : "";
  const st = dueState(c);
  const foot = h("div", {class:"card-foot"},
    c.due ? h("span", {class:"badge " + st, title:dueTitle(c)}, h("span", {class:"ic", "data-i":"clock"}), fmtDay(c.due)) : null,
    c.desc ? h("span", {class:"badge", title:"Tem descrição"}, h("span", {class:"ic", "data-i":"desc"})) : null,
    cl.length ? h("span", {class:"badge" + (clDone === cl.length ? " complete" : ""), title:"Checklist"}, h("span", {class:"ic", "data-i":"check"}), clDone + "/" + cl.length) : null,
    nAtt ? h("span", {class:"badge", title:nAtt + " anexo(s)"}, h("span", {class:"ic", "data-i":"clip"}), nAtt) : null,
    hrsTxt ? h("span", {class:"badge" + (c.estimatedHours != null && hrs > c.estimatedHours ? " late" : ""), title:"Horas"}, h("span", {class:"ic", "data-i":"timer"}), hrsTxt) : null,
    nCom ? h("span", {class:"badge", title:nCom + " comentário(s)"}, h("span", {class:"ic", "data-i":"chat"}), nCom) : null,
    (c.assignees || []).length ? h("span", {class:"avs"}, c.assignees.slice(0, 4).map(avatar)) : null);
  const el = h("article", {class:"card" + (c.done ? " is-done" : ""), tabindex:"0", role:"button", "data-id":c.id, "data-order":String(c.order), "aria-label":c.title},
    labels.length ? h("div", {class:"card-labels"}, labels.map(labelPill)) : null,
    h("div", {class:"card-title"}, c.title || "Sem título"),
    foot);
  el.addEventListener("click", () => { if(suppressClick) return; openCard(c.id); });
  el.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); openCard(c.id); } });
  attachDrag(el, c);
  return el;
}

/* ---------- Arrastar e soltar (mouse e toque) ---------- */
let D = null, suppressClick = false;
function attachDrag(el, card){
  el.addEventListener("pointerdown", e => {
    if(e.button > 0) return;
    const p = {el, card, id:e.pointerId, x:e.clientX, y:e.clientY, lx:e.clientX, ly:e.clientY, touch:e.pointerType === "touch", started:false};
    D = p;
    if(p.touch) p.timer = setTimeout(() => { if(D === p && !p.started) beginDrag(); }, 320);
  });
  el.addEventListener("contextmenu", e => { if(D && D.el === el) e.preventDefault(); });
}
window.addEventListener("pointermove", e => {
  if(!D || e.pointerId !== D.id) return;
  D.lx = e.clientX; D.ly = e.clientY;
  if(!D.started){
    const dist = Math.hypot(e.clientX - D.x, e.clientY - D.y);
    if(D.touch){ if(dist > 10){ clearTimeout(D.timer); D = null; } return; }
    if(dist < 5) return;
    beginDrag();
  }
  moveDrag();
});
window.addEventListener("pointerup", e => { if(D && e.pointerId === D.id) finishPointer(false); });
window.addEventListener("pointercancel", e => { if(D && e.pointerId === D.id) finishPointer(true); });
document.addEventListener("touchmove", e => { if(D && D.started) e.preventDefault(); }, {passive:false});
function finishPointer(cancel){ clearTimeout(D.timer); if(D.started) endDrag(cancel); else D = null; }
function beginDrag(){
  const p = D; p.started = true; clearTimeout(p.timer);
  if(!p.el.isConnected){ D = null; return; }
  const r = p.el.getBoundingClientRect();
  p.ox = p.lx - r.left; p.oy = p.ly - r.top;
  const g = p.el.cloneNode(true); g.classList.add("ghost"); g.style.width = r.width + "px";
  document.body.append(g); p.ghost = g;
  const ph = h("div", {class:"card-ph"}); ph.style.height = r.height + "px";
  p.el.parentNode.insertBefore(ph, p.el); p.ph = ph;
  p.el.classList.add("is-src");
  document.body.classList.add("dragging");
  try { window.getSelection().removeAllRanges(); } catch(e){}
  moveDrag();
  p.raf = requestAnimationFrame(autoScroll);
}
function moveDrag(){
  const p = D; if(!p || !p.started) return;
  const x = p.lx, y = p.ly;
  p.ghost.style.transform = "translate(" + (x - p.ox) + "px," + (y - p.oy) + "px) rotate(2.5deg)";
  const under = document.elementFromPoint(x, y);
  const list = under && under.closest(".list");
  if(!list) return;
  const body = list.querySelector(".cards");
  let before = null;
  for(const c of body.querySelectorAll(".card:not(.is-src)")){ const r = c.getBoundingClientRect(); if(y < r.top + r.height / 2){ before = c; break; } }
  if(before){ if(p.ph.nextElementSibling !== before) body.insertBefore(p.ph, before); }
  else if(body.lastElementChild !== p.ph) body.append(p.ph);
}
function autoScroll(){
  const p = D; if(!p || !p.started) return;
  const area = $("#boardArea"); const ar = area.getBoundingClientRect();
  let moved = false;
  if(p.lx < ar.left + 60){ area.scrollLeft -= 14; moved = true; }
  else if(p.lx > ar.right - 60){ area.scrollLeft += 14; moved = true; }
  const under = document.elementFromPoint(p.lx, p.ly);
  const list = under && under.closest(".list");
  const body = list && list.querySelector(".cards");
  if(body){ const br = body.getBoundingClientRect(); if(p.ly < br.top + 36){ body.scrollTop -= 10; moved = true; } else if(p.ly > br.bottom - 36){ body.scrollTop += 10; moved = true; } }
  if(moved) moveDrag();
  p.raf = requestAnimationFrame(autoScroll);
}
function sibCard(el, dir){
  let s = dir < 0 ? el.previousElementSibling : el.nextElementSibling;
  while(s && !(s.classList.contains("card") && !s.classList.contains("is-src"))) s = dir < 0 ? s.previousElementSibling : s.nextElementSibling;
  return s;
}
function endDrag(cancel){
  const p = D; D = null;
  cancelAnimationFrame(p.raf);
  p.ghost.remove();
  document.body.classList.remove("dragging");
  const listEl = p.ph.closest(".list");
  const prev = sibCard(p.ph, -1), next = sibCard(p.ph, 1);
  p.ph.remove(); p.el.classList.remove("is-src");
  suppressClick = true; setTimeout(() => { suppressClick = false; }, 60);
  if(!cancel && listEl){
    const listId = listEl.dataset.id;
    const po = prev ? Number(prev.dataset.order) : null;
    const no = next ? Number(next.dataset.order) : null;
    const cur = S.cards.find(c => c.id === p.card.id);
    if(cur){
      const inPlace = cur.listId === listId && (po == null || cur.order > po) && (no == null || cur.order < no);
      if(!inPlace){
        let order;
        if(po == null && no == null) order = 1024;
        else if(po == null) order = no - 1024;
        else if(no == null) order = po + 1024;
        else order = (po + no) / 2;
        const patch = {order};
        if(cur.listId !== listId) patch.listId = listId;
        patchCard(cur.id, patch);
      }
    }
  }
  render();
}

/* ---------- Popover e diálogos ---------- */
let POP = null;
function showPop(anchor, build){
  closePop();
  const pop = h("div", {class:"pop", role:"menu"});
  build(pop);
  hydrateIcons(pop);
  document.body.append(pop);
  const r = anchor.getBoundingClientRect();
  const w = pop.offsetWidth;
  pop.style.left = Math.max(12, Math.min(r.left, innerWidth - w - 12)) + "px";
  pop.style.top = Math.max(12, Math.min(r.bottom + 6, innerHeight - pop.offsetHeight - 12)) + "px";
  POP = {pop, anchor};
  setTimeout(() => document.addEventListener("pointerdown", outsidePop, true), 0);
  const first = pop.querySelector(".menu-item[aria-current='true']") || pop.querySelector("input, .menu-item:not(:disabled)");
  if(first) first.focus();
}
function outsidePop(e){ if(POP && !POP.pop.contains(e.target) && !POP.anchor.contains(e.target)) closePop(); }
function closePop(){ if(!POP) return; POP.pop.remove(); POP = null; document.removeEventListener("pointerdown", outsidePop, true); }
function menuItem(label, onClick, opts){
  opts = opts || {};
  return h("button", {class:"menu-item" + (opts.danger ? " danger" : ""), type:"button", role:"menuitem", disabled:!!opts.disabled, "aria-current":opts.current ? "true" : null,
    onclick:() => { closePop(); onClick(); }},
    opts.dot ? h("span", {class:"tint-dot", style:"--tint:" + opts.dot}) : null, opts.icon ? h("span", {class:"ic", "data-i":opts.icon}) : null, label);
}
function listMenu(anchor, list){
  const i = S.lists.findIndex(l => l.id === list.id);
  showPop(anchor, pop => {
    pop.append(h("h3", null, "Lista"),
      menuItem("Adicionar cartão", () => { S.composer = list.id; S.composerText = ""; render(); const el = document.getElementById("cmp-" + list.id); if(el) el.focus(); }),
      menuItem("Renomear", () => { S.editingList = list.id; S.editingListText = list.title || ""; render(); const el = document.getElementById("lt-" + list.id); if(el){ el.focus(); el.select(); } }),
      menuItem("Mover para a esquerda", () => moveList(list, -1), {disabled:i <= 0}),
      menuItem("Mover para a direita", () => moveList(list, 1), {disabled:i >= S.lists.length - 1}),
      h("hr"),
      menuItem("Excluir lista", () => deleteList(list), {danger:true}));
  });
}
function userMenu(anchor){
  showPop(anchor, pop => {
    pop.append(h("h3", null, "Sua conta"),
      h("div", {class:"side-meta", style:"margin:2px 8px 6px"},
        S.me.name, h("br"), S.me.email,
        S.me.phone ? [h("br"), fmtPhone(S.me.phone)] : null,
        S.me.isAdmin ? [h("br"), "Administrador(a)"] : null),
      h("hr"),
      menuItem(S.me.phone ? "Alterar meu WhatsApp" : "Cadastrar meu WhatsApp", async () => {
        const val = prompt("Seu número de WhatsApp com DDD (ex.: 11999999999). Deixe vazio para remover:", S.me.phone || "");
        if(val == null) return;
        try {
          const upd = await api("PATCH", "/api/me", {phone:val.trim()});
          S.me = Object.assign({}, S.me, upd);
          loadUsers();
          toast(upd.phone ? "WhatsApp salvo: " + fmtPhone(upd.phone) : "WhatsApp removido.");
        } catch(err){ toast(err.message); }
      }, {icon:"wa"}),
      menuItem("Alterar minha senha", openChangePassword, {icon:"key"}),
      S.me.isAdmin ? menuItem("Gerenciar equipe (Admin)", openAdminUsers, {icon:"users"}) : null,
      menuItem("Sair", logout));
  });
}
function openChangePassword(){
  const curIn = h("input", {class:"field", type:"password", autocomplete:"current-password", maxlength:"200"});
  const newIn = h("input", {class:"field", type:"password", autocomplete:"new-password", placeholder:"Mínimo 8 caracteres", maxlength:"200"});
  const confIn = h("input", {class:"field", type:"password", autocomplete:"new-password", maxlength:"200"});
  const errBox = h("div", {class:"auth-err"});
  openDialog({
    title:"Alterar minha senha",
    body:h("div", {style:"display:flex;flex-direction:column;gap:10px"},
      errBox,
      h("label", null, "Senha atual", curIn),
      h("label", null, "Nova senha", newIn),
      h("label", null, "Confirmar nova senha", confIn)),
    actions:[
      {label:"Cancelar"},
      {label:"Salvar senha", kind:"primary", onClick:async () => {
        errBox.textContent = "";
        if(newIn.value.length < 8){ errBox.textContent = "A nova senha precisa ter pelo menos 8 caracteres."; return false; }
        if(newIn.value !== confIn.value){ errBox.textContent = "As duas senhas não conferem."; return false; }
        try {
          await api("POST", "/api/me/password", {currentPassword:curIn.value, newPassword:newIn.value});
          toast("Senha alterada com sucesso!");
        } catch(err){ errBox.textContent = err.message; return false; }
      }}
    ]
  });
}

/* ---------- Administração de Usuários ---------- */
async function openAdminUsers(){
  const root = $("#dialogRoot");
  const close = () => { root.replaceChildren(); closeDialogFn = null; };
  closeDialogFn = close;

  let list = [];
  let loading = true;
  let errMsg = "";

  const draw = () => {
    const nameIn = h("input", {class:"field", id:"adm-name", placeholder:"Nome completo", maxlength:"80"});
    const emailIn = h("input", {class:"field", id:"adm-email", type:"email", placeholder:"pessoa@raftec.com.br", maxlength:"200"});
    const phoneIn = h("input", {class:"field", id:"adm-phone", placeholder:"DDD + número", maxlength:"30"});
    const passIn = h("input", {class:"field", id:"adm-pass", type:"password", placeholder:"Mín. 8 caracteres", maxlength:"200"});
    const admChk = h("input", {type:"checkbox", id:"adm-isadmin"});
    const createBtn = h("button", {class:"btn primary", type:"submit"}, "Criar conta");

    const createForm = h("form", {class:"admin-create", onsubmit:async e => {
      e.preventDefault();
      createBtn.disabled = true; errMsg = "";
      try {
        const u = await api("POST", "/api/admin/users", {
          name:nameIn.value, email:emailIn.value, phone:phoneIn.value, password:passIn.value, isAdmin:admChk.checked
        });
        list = [u].concat(list);
        toast("Conta criada para " + u.name + ".");
        loadUsers();
        draw();
      } catch(err){
        errMsg = err.message || "Erro ao criar usuário.";
        draw();
      }
    }},
      h("label", null, "Nome", nameIn),
      h("label", null, "E-mail", emailIn),
      h("label", null, "WhatsApp", phoneIn),
      h("label", null, "Senha inicial", passIn),
      h("div", {style:"display:flex;flex-direction:column;gap:6px"},
        h("label", {style:"flex-direction:row;align-items:center;gap:6px;cursor:pointer"}, admChk, "Admin"),
        createBtn));

    const rows = loading
      ? h("div", {class:"t-empty"}, "Carregando equipe…")
      : h("div", {class:"admin-list"}, list.map(u => {
          const isMe = u.id === S.me.id;
          return h("div", {class:"admin-row" + (!u.active ? " inactive" : "")},
            h("div", {class:"admin-user"},
              avatar(u.id),
              h("div", {class:"admin-user-info"},
                h("div", {class:"admin-user-top"},
                  h("b", null, u.name),
                  isMe ? h("span", {class:"side-meta"}, "(você)") : null,
                  u.isAdmin ? h("span", {class:"admin-tag"}, "Admin") : null,
                  !u.active ? h("span", {class:"admin-tag off"}, "Desativado") : null),
                h("span", {class:"side-meta"}, u.email + (u.phone ? " · " + fmtPhone(u.phone) : " · sem WhatsApp") + " · " + (u.cardCount || 0) + " cartão(ões)"))),
            h("div", {class:"admin-acts"},
              h("button", {class:"btn", type:"button", onclick:async () => {
                const ph = prompt("WhatsApp de " + u.name + " (DDD + número, ex.: 11999999999). Vazio remove:", u.phone || "");
                if(ph == null) return;
                try {
                  const upd = await api("PATCH", "/api/admin/users/" + u.id, {phone:ph.trim()});
                  u.phone = upd.phone; loadUsers(); draw();
                  toast(upd.phone ? "WhatsApp atualizado." : "WhatsApp removido.");
                } catch(err){ toast(err.message); }
              }}, "WhatsApp"),
              h("button", {class:"btn", type:"button", onclick:async () => {
                const pw = prompt("Nova senha para " + u.name + " (mínimo 8 caracteres):");
                if(pw == null) return;
                if(pw.length < 8){ toast("A senha precisa ter pelo menos 8 caracteres."); return; }
                try {
                  await api("PATCH", "/api/admin/users/" + u.id, {password:pw});
                  toast("Senha de " + u.name + " alterada.");
                } catch(err){ toast(err.message); }
              }}, "Redefinir senha"),
              h("button", {class:"btn", type:"button", disabled:!u.active, title:"Gerar link de 24h para o usuário criar a própria senha", onclick:async () => {
                try {
                  const sendWa = u.phone ? confirm("Deseja também enviar o link de troca de senha direto no WhatsApp de " + u.name + "?") : false;
                  const r = await api("POST", "/api/admin/users/" + u.id + "/reset-link", {sendWhatsApp:sendWa});
                  try { await navigator.clipboard.writeText(r.url); } catch(e){}
                  prompt("Link válido por 24h para " + u.name + (r.waSent ? " (já enviado no WhatsApp e copiado!)" : " (copiado! Envie para a pessoa):"), r.url);
                } catch(err){ toast(err.message); }
              }}, "Link de troca"),
              h("button", {class:"btn", type:"button", disabled:isMe, title:isMe ? "Você não pode alterar seu próprio nível" : null, onclick:async () => {
                try {
                  const upd = await api("PATCH", "/api/admin/users/" + u.id, {isAdmin:!u.isAdmin});
                  u.isAdmin = upd.isAdmin; loadUsers(); draw();
                  toast(u.isAdmin ? u.name + " agora é administrador(a)." : "Permissão de admin removida.");
                } catch(err){ toast(err.message); }
              }}, u.isAdmin ? "Tirar admin" : "Tornar admin"),
              h("button", {class:"btn " + (u.active ? "danger" : "primary"), type:"button", disabled:isMe, title:isMe ? "Você não pode desativar sua própria conta" : null, onclick:async () => {
                try {
                  const upd = await api("PATCH", "/api/admin/users/" + u.id, {active:!u.active});
                  u.active = upd.active; loadUsers(); draw();
                  toast(u.active ? u.name + " reativado(a)." : u.name + " desativado(a) e desconectado(a).");
                } catch(err){ toast(err.message); }
              }}, u.active ? "Desativar" : "Reativar")));
        }));

    const modal = h("div", {class:"admin-modal", role:"dialog", "aria-modal":"true", "aria-label":"Administração da equipe"},
      h("div", {class:"admin-head"},
        h("h2", null, "Administração da Equipe"),
        h("button", {class:"icon-btn", type:"button", "aria-label":"Fechar", onclick:close}, h("span", {class:"ic", "data-i":"x"}))),
      errMsg ? h("div", {class:"auth-err"}, errMsg) : null,
      createForm,
      rows);
    const ov = h("div", {class:"dlg-overlay", style:"padding-top:6vh", onpointerdown:e => { if(e.target === e.currentTarget) close(); }}, modal);
    root.replaceChildren(ov);
    hydrateIcons(ov);
  };

  draw();
  try {
    list = await api("GET", "/api/admin/users");
    loading = false;
    draw();
  } catch(err){
    loading = false; errMsg = err.message || "Erro ao carregar usuários.";
    draw();
  }
}
let closeDialogFn = null;
function openDialog(opts){
  const root = $("#dialogRoot");
  const close = () => { root.replaceChildren(); closeDialogFn = null; if(opts.onClose) opts.onClose(); };
  const dlg = h("div", {class:"dlg-overlay", onpointerdown:e => { if(e.target === e.currentTarget) close(); }},
    h("div", {class:"dlg", role:"dialog", "aria-modal":"true", "aria-labelledby":"dlg-t"},
      h("h2", {id:"dlg-t", class:"dlg-title"}, opts.title),
      opts.body,
      h("div", {class:"dlg-actions"}, opts.actions.map(a => h("button", {class:"btn " + (a.kind || ""), type:"button", onclick:async () => { const r = a.onClick ? await a.onClick() : undefined; if(r !== false) close(); }}, a.label)))));
  root.replaceChildren(dlg);
  closeDialogFn = close;
  const f = dlg.querySelector("input") || dlg.querySelector(".dlg-actions .btn:last-child"); if(f) f.focus();
}
function confirmBox(text, okLabel){
  return new Promise(res => {
    openDialog({title:"Tem certeza?", body:h("p", {class:"dlg-text"}, text),
      actions:[{label:"Cancelar", onClick:() => res(false)}, {label:okLabel || "Confirmar", kind:"solid-danger", onClick:() => res(true)}],
      onClose:() => res(false)});
  });
}
function boardMenu(anchor){
  showPop(anchor, pop => {
    pop.append(h("h3", null, "Quadros"));
    if(!S.boards.length) pop.append(h("p", {class:"side-meta", style:"margin:4px 8px"}, "Nenhum quadro ainda."));
    S.boards.forEach(b => pop.append(menuItem(b.name, () => openBoard(b.id), {current:b.id === S.boardId, dot:TINTS[b.tint] || TINTS.mar})));
    pop.append(h("hr"));
    const inp = h("input", {id:"nb", placeholder:"Novo quadro", maxlength:"80", "aria-label":"Nome do novo quadro"});
    pop.append(h("form", {onsubmit:e => { e.preventDefault(); const v = inp.value; if(!v.trim()) return; closePop(); createBoard(v); }}, inp, h("button", {class:"btn primary", type:"submit"}, "Criar")));
    const b = curBoard();
    if(b) pop.append(h("hr"), menuItem("Configurações deste quadro", () => boardSettings(b), {icon:"gear"}));
  });
}
function boardSettings(b){
  let tint = b.tint || "mar";
  const name = h("input", {class:"field", id:"bs-name", value:b.name, maxlength:"80"});
  const tintBtns = Object.keys(TINTS).map(k => h("button", {type:"button", "aria-pressed":String(k === tint), "aria-label":"Cor " + TINT_NAMES[k], title:TINT_NAMES[k], style:"--tint:" + TINTS[k],
    onclick:e => { tint = k; e.currentTarget.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === e.currentTarget))); }}));
  const lblInputs = {};
  const grid = h("div", {class:"lbl-names"}, LABELS.map(l => {
    const inp = h("input", {class:"field", id:"bs-l-" + l.key, value:labelName(l.key), maxlength:"30", "aria-label":"Nome da etiqueta"});
    lblInputs[l.key] = inp;
    return [h("span", {class:"sw", style:"--c:" + l.color}), inp];
  }));
  const canDelete = S.me.isAdmin || b.createdBy === S.me.id;
  const small = "font-size:12.5px;font-weight:600;color:var(--muted);margin-bottom:6px";
  const body = h("div", {style:"display:flex;flex-direction:column;gap:14px"},
    h("label", null, "Nome do quadro", name),
    h("div", null, h("div", {style:small}, "Cor"), h("div", {class:"tints"}, tintBtns)),
    h("div", null, h("div", {style:small}, "Etiquetas"), grid),
    canDelete ? h("div", null, h("button", {class:"btn danger", type:"button", onclick:() => { if(closeDialogFn) closeDialogFn(); deleteBoard(b); }}, "Excluir este quadro")) : null);
  openDialog({title:"Configurações do quadro", body, actions:[
    {label:"Cancelar"},
    {label:"Salvar", kind:"primary", onClick:async () => {
      const n = name.value.trim(); if(!n){ name.focus(); return false; }
      const labels = {}; LABELS.forEach(l => { labels[l.key] = lblInputs[l.key].value.trim(); });
      const r = await mutate(() => api("PATCH", "/api/boards/" + b.id, {name:n, tint, labels}));
      if(r){ S.boards = S.boards.map(x => x.id === r.id ? r : x); scheduleRender(); }
    }}
  ]});
}

/* ---------- Painel do cartão ---------- */
let lastOpened = null, descTimer = null;
async function loadActivity(cardId){
  S.activity = {cardId, items:S.activity.cardId === cardId ? S.activity.items : [], loading:true};
  try {
    const items = await api("GET", "/api/cards/" + cardId + "/activity");
    if(S.openCard === cardId){ S.activity = {cardId, items, loading:false}; scheduleRender(); }
  } catch(e){
    if(S.openCard === cardId){ S.activity = {cardId, items:[], loading:false}; scheduleRender(); }
  }
}
async function uploadAttachment(cardId, file, opts){
  opts = opts || {};
  if(!file) return null;
  if(file.size > 8 * 1024 * 1024){ toast("Arquivo muito grande (limite de 8 MB)."); return null; }
  if(opts.inlineEditor && !isImageMime(file.type)){
    toast("No meio do texto só é possível inserir imagens (PNG, JPG, WEBP, GIF).");
    return null;
  }
  let savedRange = null;
  if(opts.inlineEditor){
    const sel = window.getSelection();
    if(sel && sel.rangeCount && opts.inlineEditor.contains(sel.getRangeAt(0).commonAncestorContainer)){
      savedRange = sel.getRangeAt(0).cloneRange();
    }
    toast("Inserindo imagem…");
  } else {
    S.uploadingAtt = true; scheduleRender();
  }
  try {
    const dataUrl = await new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.onerror = () => rej(new Error("Falha ao ler arquivo."));
      fr.readAsDataURL(file);
    });
    const now = new Date();
    const name = file.name || ("print-" + toDayStr(now) + "-" + String(now.getHours()).padStart(2, "0") + String(now.getMinutes()).padStart(2, "0") + String(now.getSeconds()).padStart(2, "0") + ".png");
    const att = await api("POST", "/api/cards/" + cardId + "/attachments", {
      name, mime:file.type || "application/octet-stream", data:String(dataUrl)
    });
    const idx = S.cards.findIndex(x => x.id === cardId);
    if(opts.inlineEditor){
      if(idx >= 0){
        S.cards = S.cards.slice();
        S.cards[idx] = Object.assign({}, S.cards[idx], {attachments:[att].concat(S.cards[idx].attachments || [])});
      }
      if(opts.inlineEditor.isConnected){
        insertImgIntoRich(opts.inlineEditor, att, savedRange, opts.onInserted);
      } else if(opts.onInserted){
        opts.onInserted(att);
      }
      toast("Imagem inserida no texto!");
      return att;
    }
    if(idx >= 0) setCard(cardId, {attachments:[att].concat(S.cards[idx].attachments || [])});
    loadActivity(cardId);
    toast("Anexo enviado: " + att.name);
    return att;
  } catch(e){
    toast(e.message || "Erro ao enviar anexo.");
    return null;
  } finally {
    if(!opts.inlineEditor){ S.uploadingAtt = false; scheduleRender(); }
  }
}
function openCard(id){
  S.openCard = id; S.memberQuery = null;
  S.draftDesc = ""; S.draftComment = "";
  Object.keys(S.dirty).forEach(k => { if(k.startsWith("m-")) delete S.dirty[k]; });
  render();
  loadActivity(id);
  const c = $(".modal .m-close"); if(c) c.focus({preventScroll:true});
}
function closeCard(){
  const t = $("#m-title"), d = $("#m-desc");
  if(t && S.dirty["m-title"]) commitTitle(t.value);
  if(d && S.dirty["m-desc"]) commitDesc(serializeRich(d));
  S.draftDesc = ""; S.draftComment = "";
  S.openCard = null; render();
  if(S.view === "tasks") loadMyTasks();
  const el = lastOpened && document.querySelector('.card[data-id="' + lastOpened + '"]'); if(el) el.focus({preventScroll:true});
}
function commitTitle(v){
  S.dirty["m-title"] = false;
  const c = S.cards.find(x => x.id === S.openCard); if(!c) return;
  v = v.replace(/\s+/g, " ").trim();
  if(v && v !== c.title) patchCard(c.id, {title:v});
}
function commitDesc(v, opts){
  opts = opts || {};
  S.dirty["m-desc"] = false; clearTimeout(descTimer);
  const idx = S.cards.findIndex(x => x.id === S.openCard); if(idx < 0) return;
  const c = S.cards[idx];
  if(v === (c.desc || "")) return;
  const focused = document.activeElement && document.activeElement.id === "m-desc";
  if(opts.silent || focused){
    S.cards = S.cards.slice();
    S.cards[idx] = Object.assign({}, c, {desc:v, updatedAt:nowISO(), updatedBy:S.me.id});
    mutate(() => api("PATCH", "/api/cards/" + c.id, {desc:v}));
  } else {
    patchCard(c.id, {desc:v});
  }
}
function renderModal(){
  const root = $("#modalRoot");
  if(!S.openCard){ root.replaceChildren(); document.body.classList.remove("modal-open"); return; }
  const card = S.cards.find(c => c.id === S.openCard);
  if(!card){
    if(S.boardLoaded){ S.openCard = null; root.replaceChildren(); document.body.classList.remove("modal-open"); toast("Este cartão foi excluído."); }
    return;
  }
  lastOpened = card.id;
  const focus = captureFocus(root);
  const ov = root.querySelector(".overlay"); const st = ov ? ov.scrollTop : 0;

  const title = h("textarea", {id:"m-title", class:"m-title autogrow", rows:"1", maxlength:"300", value:card.title || "", "aria-label":"Título do cartão"});
  title.addEventListener("input", () => grow(title));
  title.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); title.blur(); } else if(e.key === "Escape"){ e.stopPropagation(); title.value = card.title; S.dirty["m-title"] = false; title.blur(); } });
  title.addEventListener("blur", () => { if(S.rendering) return; if(S.dirty["m-title"]) commitTitle(title.value); });

  const sel = h("select", {id:"m-list", "aria-label":"Mover para a lista"}, S.lists.map(l => h("option", {value:l.id, selected:l.id === card.listId}, l.title)));
  sel.addEventListener("change", () => {
    const inList = cardsIn(sel.value).filter(c => c.id !== card.id);
    patchCard(card.id, {listId:sel.value, order:(inList.length ? inList[inList.length - 1].order : 0) + 1024});
  });

  const lblSec = h("div", {class:"m-sec"}, h("h3", null, "Etiquetas"),
    h("div", {class:"lbl-pick"}, LABELS.map(l => {
      const on = (card.labels || []).includes(l.key);
      const n = labelName(l.key);
      return h("button", {type:"button", "aria-pressed":String(on), title:(on ? "Remover " : "Adicionar ") + (n || "etiqueta"),
        onclick:() => { const cur = card.labels || []; patchCard(card.id, {labels:on ? cur.filter(k => k !== l.key) : LABELS.map(x => x.key).filter(k => k === l.key || cur.includes(k))}); }},
        h("span", {class:"lbl" + (l.dark ? " dk" : "") + (n ? "" : " blank"), style:"--c:" + l.color}, n));
    })));

  const assignees = card.assignees || [];
  const memberRows = assignees.map(id => h("div", {class:"member"}, avatar(id), h("span", {class:"nm"}, nameOf(id) + (id === S.me.id ? " (você)" : "")),
    h("button", {class:"icon-btn", type:"button", "aria-label":"Remover " + nameOf(id), onclick:() => patchCard(card.id, {assignees:assignees.filter(a => a !== id)})}, h("span", {class:"ic", "data-i":"x"}))));
  const search = h("input", {id:"m-member", class:"field", placeholder:"Adicionar pessoa da equipe", autocomplete:"off", value:S.memberQuery || "", "aria-label":"Buscar pessoa para atribuir"});
  search.addEventListener("focus", () => { if(S.memberQuery == null){ S.memberQuery = ""; renderModal(); } });
  search.addEventListener("input", () => { S.memberQuery = search.value; renderModal(); });
  search.addEventListener("keydown", e => { if(e.key === "Escape" && S.memberQuery != null){ e.stopPropagation(); S.memberQuery = null; S.dirty["m-member"] = false; search.value = ""; search.blur(); renderModal(); } });
  let hits = [];
  if(S.memberQuery != null){
    const qq = S.memberQuery.trim().toLowerCase();
    hits = S.users.filter(u => u.active && !assignees.includes(u.id) && (!qq || u.name.toLowerCase().includes(qq) || (u.email || "").toLowerCase().includes(qq))).slice(0, 8);
  }
  const hitsBox = h("div", {class:"hits"}, hits.map(u => h("button", {type:"button", onclick:() => {
    S.memberQuery = null; S.dirty["m-member"] = false;
    patchCard(card.id, {assignees:assignees.concat(u.id)});
  }}, avatar(u.id), u.name)));
  const meIn = assignees.includes(S.me.id);
  const waBtn = assignees.length ? h("button", {class:"btn", type:"button", onclick:() => quickWhatsAppCard(card)}, h("span", {class:"ic", "data-i":"wa"}), "Avisar no WhatsApp") : null;
  const memSec = h("div", {class:"m-sec"}, h("h3", null, "Responsáveis"),
    h("div", {class:"members"}, memberRows.length ? memberRows : h("span", {class:"side-meta"}, "Ninguém atribuído")),
    h("div", {class:"row", style:"flex-wrap:wrap"}, h("button", {class:"btn", type:"button", onclick:() => patchCard(card.id, {assignees:meIn ? assignees.filter(a => a !== S.me.id) : assignees.concat(S.me.id)})}, meIn ? "Sair do cartão" : "Atribuir a mim"), waBtn),
    search, hitsBox);

  const startIn = brDateInput({id:"m-start", value:card.startDate || "", ariaLabel:"Data de início", onChange:v => patchCard(card.id, {startDate:v})});
  const due = brDateInput({id:"m-due", value:card.due || "", ariaLabel:"Data de entrega", onChange:v => patchCard(card.id, {due:v})});
  const done = h("input", {id:"m-done", type:"checkbox", checked:!!card.done});
  done.addEventListener("change", () => patchCard(card.id, {done:done.checked}));
  const dueSec = h("div", {class:"m-sec"}, h("h3", null, "Datas e prazo"),
    h("span", {class:"side-meta"}, "Data de início"),
    h("div", {class:"due-row"}, startIn, card.startDate ? h("button", {class:"icon-btn", type:"button", "aria-label":"Remover data de início", onclick:() => patchCard(card.id, {startDate:null})}, h("span", {class:"ic", "data-i":"x"})) : null),
    h("span", {class:"side-meta"}, "Data de entrega"),
    h("div", {class:"due-row"}, due, card.due ? h("button", {class:"icon-btn", type:"button", "aria-label":"Remover prazo", onclick:() => patchCard(card.id, {due:null})}, h("span", {class:"ic", "data-i":"x"})) : null),
    card.due ? h("span", {class:"badge " + dueState(card), style:"align-self:flex-start;margin-left:0"}, h("span", {class:"ic", "data-i":"clock"}), fmtDay(card.due) + " · " + dueTitle(card)) : null,
    h("label", {class:"check-row", for:"m-done"}, done, h("span", {class:"txt"}, "Marcar como concluído")));

  /* Descrição rica (texto + prints inline) */
  const desc = h("div", {id:"m-desc", class:"rich-ed", contenteditable:"true", role:"textbox", "aria-multiline":"true", "aria-label":"Descrição", "data-placeholder":"Escreva os passos, detalhes ou cole prints direto aqui com Ctrl+V…"});
  const onDescChange = () => {
    S.dirty["m-desc"] = true;
    S.draftDesc = serializeRich(desc);
    clearTimeout(descTimer);
    descTimer = setTimeout(() => { if(S.dirty["m-desc"]) commitDesc(S.draftDesc); }, 1200);
  };
  const onDescImgInserted = () => {
    S.dirty["m-desc"] = true;
    S.draftDesc = serializeRich(desc);
    clearTimeout(descTimer);
    commitDesc(S.draftDesc);
  };
  fillRichEditor(desc, S.dirty["m-desc"] ? S.draftDesc : (card.desc || ""), onDescImgInserted);
  desc.addEventListener("input", onDescChange);
  desc.addEventListener("blur", () => { if(S.rendering) return; if(S.dirty["m-desc"]) commitDesc(serializeRich(desc)); });
  desc.addEventListener("paste", e => {
    const items = (e.clipboardData && e.clipboardData.items) || [];
    for(const it of items){
      if(it.kind === "file" && it.type && it.type.startsWith("image/")){
        const f = it.getAsFile();
        if(f){ e.preventDefault(); e.stopPropagation(); uploadAttachment(card.id, f, {inlineEditor:desc, onInserted:onDescImgInserted}); return; }
      }
    }
    const plain = e.clipboardData && e.clipboardData.getData("text/plain");
    if(plain != null){ e.preventDefault(); document.execCommand("insertText", false, plain); }
  });
  desc.addEventListener("dragover", e => { e.preventDefault(); desc.classList.add("over"); });
  desc.addEventListener("dragleave", () => desc.classList.remove("over"));
  desc.addEventListener("drop", async e => {
    e.preventDefault(); desc.classList.remove("over");
    for(const f of [...(e.dataTransfer.files || [])]){
      if(isImageMime(f.type)) await uploadAttachment(card.id, f, {inlineEditor:desc, onInserted:onDescImgInserted});
      else await uploadAttachment(card.id, f);
    }
  });
  const descImgIn = h("input", {type:"file", accept:"image/png,image/jpeg,image/webp,image/gif", multiple:true, hidden:true});
  descImgIn.addEventListener("change", async () => {
    for(const f of [...descImgIn.files]) await uploadAttachment(card.id, f, {inlineEditor:desc, onInserted:onDescImgInserted});
    descImgIn.value = "";
  });
  const descSec = h("div", {class:"m-sec"},
    h("div", {class:"m-sec-head"},
      h("h3", null, "Descrição"),
      h("button", {class:"rich-btn", type:"button", onclick:() => descImgIn.click()}, h("span", {class:"ic", "data-i":"img"}), "Inserir imagem")),
    descImgIn,
    desc,
    h("span", {class:"rich-hint"}, "Dica: digite o texto e pressione Ctrl+V ou arraste uma imagem para colocar o print no meio do passo a passo."));

  /* Anexos + Ctrl+V */
  const atts = card.attachments || [];
  const fileIn = h("input", {type:"file", multiple:true, hidden:true});
  fileIn.addEventListener("change", async () => {
    for(const f of [...fileIn.files]) await uploadAttachment(card.id, f);
    fileIn.value = "";
  });
  const dropZone = h("div", {class:"att-drop"},
    h("span", {class:"att-hint"}, S.uploadingAtt ? "Enviando anexo…" : ["Arraste documentos aqui ou pressione ", h("b", null, "Ctrl+V"), " fora do texto para anexar (até 8 MB)"]),
    h("button", {class:"btn", type:"button", disabled:S.uploadingAtt, onclick:() => fileIn.click()}, h("span", {class:"ic", "data-i":"clip"}), "Anexar arquivo"),
    fileIn);
  dropZone.addEventListener("dragover", e => { e.preventDefault(); dropZone.classList.add("over"); });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("over"));
  dropZone.addEventListener("drop", async e => {
    e.preventDefault(); dropZone.classList.remove("over");
    for(const f of [...(e.dataTransfer.files || [])]) await uploadAttachment(card.id, f);
  });
  const attList = atts.length ? h("div", {class:"att-list"}, atts.map(f => {
    const img = isImageMime(f.mime);
    const url = "/api/attachments/" + f.id;
    return h("div", {class:"att-item"},
      img ? h("a", {href:url, onclick:e => { e.preventDefault(); openLightbox(url, f.name); }}, h("img", {class:"att-thumb", src:url, alt:f.name}))
          : h("div", {class:"att-ico"}, fileExt(f.name)),
      h("div", {class:"att-info"},
        h("a", {class:"att-name", href:img ? url : url + "?download=1", target:"_blank", rel:"noopener", title:f.name,
          onclick:img ? (e => { e.preventDefault(); openLightbox(url, f.name); }) : null}, f.name),
        h("span", {class:"att-meta"}, fmtBytes(f.size) + " · " + nameOf(f.by) + " · " + ago(f.at))),
      h("div", {class:"att-acts"},
        img ? h("button", {class:"rich-btn", type:"button", title:"Inserir imagem na descrição", onclick:() => {
          insertImgIntoRich(desc, f, null, onDescImgInserted);
          desc.scrollIntoView({behavior:"smooth", block:"nearest"});
        }}, "Na descrição") : null,
        h("a", {class:"icon-btn", href:url + "?download=1", title:"Baixar", "aria-label":"Baixar " + f.name}, h("span", {class:"ic", "data-i":"download"})),
        h("button", {class:"icon-btn", type:"button", title:"Excluir anexo", "aria-label":"Excluir " + f.name, onclick:async () => {
          setCard(card.id, {attachments:atts.filter(x => x.id !== f.id)});
          await mutate(() => api("DELETE", "/api/attachments/" + f.id));
          loadActivity(card.id);
        }}, h("span", {class:"ic", "data-i":"x"}))));
  })) : null;
  const attSec = h("div", {class:"m-sec"}, h("h3", null, "Anexos" + (atts.length ? " (" + atts.length + ")" : "")), dropZone, attList);

  const cl = card.checklist || [];
  const clDone = cl.filter(x => x.done).length;
  const pct = cl.length ? Math.round(clDone / cl.length * 100) : 0;
  const addItem = h("input", {id:"m-check", class:"field", placeholder:"Adicionar item e pressionar Enter", maxlength:"200", "aria-label":"Novo item do checklist"});
  addItem.addEventListener("keydown", e => {
    if(e.key !== "Enter") return;
    e.preventDefault();
    const v = addItem.value.trim(); if(!v) return;
    addItem.value = ""; S.dirty["m-check"] = false;
    const item = {id:uuid(), text:v, done:false};
    setCard(card.id, {checklist:cl.concat(item)});
    mutate(() => api("POST", "/api/cards/" + card.id + "/checklist", item));
  });
  const clSec = h("div", {class:"m-sec"}, h("h3", null, "Checklist"),
    cl.length ? h("div", {class:"prog"}, h("span", null, pct + "%"), h("div", {class:"track"}, h("div", {class:"fill" + (pct === 100 ? " full" : ""), style:"width:" + pct + "%"}))) : null,
    cl.map(it => {
      const cb = h("input", {type:"checkbox", id:"ck-" + it.id, checked:!!it.done});
      cb.addEventListener("change", () => {
        setCard(card.id, {checklist:cl.map(x => x.id === it.id ? Object.assign({}, x, {done:cb.checked}) : x)});
        mutate(() => api("PATCH", "/api/checklist/" + it.id, {done:cb.checked}));
      });
      return h("div", {class:"check-row" + (it.done ? " done" : "")}, cb, h("label", {class:"txt", for:"ck-" + it.id}, it.text),
        h("button", {class:"icon-btn", type:"button", "aria-label":"Excluir item " + it.text, onclick:() => {
          setCard(card.id, {checklist:cl.filter(x => x.id !== it.id)});
          mutate(() => api("DELETE", "/api/checklist/" + it.id));
        }}, h("span", {class:"ic", "data-i":"x"})));
    }),
    addItem);

  const comments = (card.comments || []).slice().sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const cbox = h("div", {id:"m-comment", class:"rich-ed compact", contenteditable:"true", role:"textbox", "aria-multiline":"true", "aria-label":"Novo comentário", "data-placeholder":"Escreva um comentário ou cole prints aqui com Ctrl+V…"});
  const onComChange = () => { S.dirty["m-comment"] = true; S.draftComment = serializeRich(cbox); };
  fillRichEditor(cbox, S.dirty["m-comment"] ? S.draftComment : "", onComChange);
  cbox.addEventListener("input", onComChange);
  cbox.addEventListener("paste", e => {
    const items = (e.clipboardData && e.clipboardData.items) || [];
    for(const it of items){
      if(it.kind === "file" && it.type && it.type.startsWith("image/")){
        const f = it.getAsFile();
        if(f){ e.preventDefault(); e.stopPropagation(); uploadAttachment(card.id, f, {inlineEditor:cbox, onInserted:onComChange}); return; }
      }
    }
    const plain = e.clipboardData && e.clipboardData.getData("text/plain");
    if(plain != null){ e.preventDefault(); document.execCommand("insertText", false, plain); }
  });
  cbox.addEventListener("dragover", e => { e.preventDefault(); cbox.classList.add("over"); });
  cbox.addEventListener("dragleave", () => cbox.classList.remove("over"));
  cbox.addEventListener("drop", async e => {
    e.preventDefault(); cbox.classList.remove("over");
    for(const f of [...(e.dataTransfer.files || [])]){
      if(isImageMime(f.type)) await uploadAttachment(card.id, f, {inlineEditor:cbox, onInserted:onComChange});
    }
  });
  const comImgIn = h("input", {type:"file", accept:"image/png,image/jpeg,image/webp,image/gif", multiple:true, hidden:true});
  comImgIn.addEventListener("change", async () => {
    for(const f of [...comImgIn.files]) await uploadAttachment(card.id, f, {inlineEditor:cbox, onInserted:onComChange});
    comImgIn.value = "";
  });
  const send = () => {
    const v = serializeRich(cbox).trim(); if(!v) return;
    cbox.replaceChildren(); S.dirty["m-comment"] = false; S.draftComment = "";
    const cm = {id:uuid(), by:S.me.id, at:nowISO(), text:v};
    setCard(card.id, {comments:(card.comments || []).concat(cm)});
    mutate(() => api("POST", "/api/cards/" + card.id + "/comments", {id:cm.id, text:v}));
  };
  cbox.addEventListener("keydown", e => { if(e.key === "Enter" && (e.metaKey || e.ctrlKey)){ e.preventDefault(); send(); } });
  const comSec = h("div", {class:"m-sec"}, h("h3", null, "Comentários"),
    h("div", {style:"display:flex;flex-direction:column;gap:6px"},
      cbox, comImgIn,
      h("div", {class:"row", style:"flex-wrap:wrap"},
        h("button", {class:"btn primary", type:"button", onclick:send}, "Comentar"),
        h("button", {class:"btn", type:"button", onclick:() => comImgIn.click()}, h("span", {class:"ic", "data-i":"img"}), "Inserir imagem"),
        h("span", {class:"side-meta"}, "Ctrl + Enter envia · Ctrl + V cola print"))),
    comments.length ? comments.map(cm => h("div", {class:"comment"}, avatar(cm.by), h("div", {class:"body"},
      h("div", {class:"meta"}, h("b", null, nameOf(cm.by)), h("span", null, ago(cm.at)),
        (cm.by === S.me.id || S.me.isAdmin) ? h("button", {class:"linkish", type:"button", onclick:() => {
          setCard(card.id, {comments:(card.comments || []).filter(x => x.id !== cm.id)});
          mutate(() => api("DELETE", "/api/comments/" + cm.id));
        }}, "Excluir") : null),
      h("div", {class:"text"}, renderRichView(cm.text))))) : h("span", {class:"side-meta"}, "Nenhum comentário ainda."));

  /* Controle de Horas (barra lateral) */
  const tLogs = card.timeLogs || [];
  const loggedH = cardLoggedHours(card);
  const estH = card.estimatedHours;
  const estIn = h("input", {id:"m-est", class:"field", type:"number", step:"0.5", min:"0", max:"10000", placeholder:"Ex.: 8", value:estH != null ? String(estH) : "", "aria-label":"Horas estimadas"});
  estIn.addEventListener("change", () => {
    const raw = estIn.value.trim();
    const v = raw === "" ? null : Number(raw.replace(",", "."));
    if(v !== null && (!Number.isFinite(v) || v < 0)) return;
    patchCard(card.id, {estimatedHours:v}).then(() => loadActivity(card.id));
  });
  const hrPct = estH > 0 ? Math.min(100, Math.round((loggedH / estH) * 100)) : 0;
  const hrOver = estH != null && estH > 0 && loggedH > estH;
  const logHIn = h("input", {id:"m-log-h", class:"field", type:"number", step:"0.25", min:"0.1", max:"1000", placeholder:"Horas", "aria-label":"Horas trabalhadas"});
  const logDIn = brDateInput({id:"m-log-d", value:toDayStr(new Date()), ariaLabel:"Data do apontamento"});
  const logNIn = h("input", {id:"m-log-n", class:"field full", placeholder:"O que foi feito? (opcional)", maxlength:"300", "aria-label":"Nota do apontamento"});
  const submitTime = async () => {
    const hrs = Number(String(logHIn.value || "").replace(",", "."));
    if(!Number.isFinite(hrs) || hrs <= 0){ toast("Informe a quantidade de horas."); logHIn.focus(); return; }
    const dt = logDIn.getIso() || toDayStr(new Date());
    const note = logNIn.value.trim();
    logHIn.value = ""; logNIn.value = "";
    S.dirty["m-log-h"] = false; S.dirty["m-log-n"] = false;
    const item = await mutate(() => api("POST", "/api/cards/" + card.id + "/time", {hours:hrs, date:dt, note}));
    if(item){
      setCard(card.id, {timeLogs:[item].concat(card.timeLogs || [])});
      loadActivity(card.id);
      toast("Apontamento de " + fmtHours(item.hours) + " salvo.");
    }
  };
  logNIn.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); submitTime(); } });
  const hrsSec = h("div", {class:"m-sec"}, h("h3", null, "Horas"),
    h("div", {class:"hrs-row"}, h("span", {class:"side-meta"}, "Estimado (h):"), estIn),
    h("div", {class:"side-meta"}, "Realizado: ", h("b", null, fmtHours(loggedH)), estH != null ? (" de " + fmtHours(estH) + (hrOver ? " (estourado)" : "")) : ""),
    estH > 0 ? h("div", {class:"prog"}, h("span", null, Math.round((loggedH / estH) * 100) + "%"), h("div", {class:"track"}, h("div", {class:"fill" + (hrOver ? " over" : hrPct === 100 ? " full" : ""), style:"width:" + hrPct + "%"}))) : null,
    h("div", {class:"hrs-form"}, logHIn, logDIn, logNIn, h("button", {class:"btn full", type:"button", onclick:submitTime}, h("span", {class:"ic", "data-i":"plus"}), "Apontar horas")),
    tLogs.length ? h("div", {class:"hrs-list"}, tLogs.map(tl => h("div", {class:"hrs-item"},
      h("div", {class:"hrs-item-l"},
        h("b", null, fmtHours(tl.hours) + " · " + nameOf(tl.by)),
        h("span", null, fmtBR(tl.date) + (tl.note ? " — " + tl.note : ""))),
      (tl.by === S.me.id || S.me.isAdmin) ? h("button", {class:"icon-btn", type:"button", style:"width:22px;height:22px", title:"Remover apontamento", onclick:async () => {
        setCard(card.id, {timeLogs:tLogs.filter(x => x.id !== tl.id)});
        await mutate(() => api("DELETE", "/api/time/" + tl.id));
        loadActivity(card.id);
      }}, h("span", {class:"ic", "data-i":"x"})) : null))) : null);

  /* Histórico de movimentações */
  const actItems = S.activity.cardId === card.id ? S.activity.items : [];
  const actSec = h("div", {class:"m-sec"}, h("h3", null, "Histórico de movimentações"),
    S.activity.loading && !actItems.length ? h("span", {class:"side-meta"}, "Carregando histórico…")
      : actItems.length ? h("div", {class:"act-list"}, actItems.map(a => h("div", {class:"act-item"},
          h("span", {class:"act-dot"}),
          h("div", {class:"act-body"}, h("b", null, nameOf(a.by)), " " + a.action + (a.detail ? " — " + a.detail : "")),
          h("span", {class:"act-time"}, ago(a.at)))))
      : h("span", {class:"side-meta"}, "Nenhuma movimentação registrada ainda."));

  const created = card.createdAt ? new Date(card.createdAt) : null;
  const side = h("div", {class:"m-side"}, lblSec, memSec, dueSec, hrsSec,
    h("div", {class:"m-sec"},
      created ? h("div", {class:"side-meta"}, "Criado " + (card.createdBy ? "por " + nameOf(card.createdBy) + " " : "") + "em " + fmtBR(toDayStr(created))) : null,
      card.updatedAt ? h("div", {class:"side-meta"}, "Atualizado " + ago(card.updatedAt) + (card.updatedBy ? " por " + nameOf(card.updatedBy) : "")) : null,
      h("button", {class:"btn danger", type:"button", style:"align-self:flex-start", onclick:() => deleteCard(card)}, "Excluir cartão")));

  const modal = h("div", {class:"modal", role:"dialog", "aria-modal":"true", "aria-labelledby":"m-title"},
    h("div", {class:"m-head"}, title, h("button", {class:"icon-btn m-close", type:"button", "aria-label":"Fechar", onclick:closeCard}, h("span", {class:"ic", "data-i":"x"}))),
    h("div", {class:"m-sub"}, "na lista", sel),
    h("div", {class:"m-grid"}, h("div", {class:"m-main"}, descSec, attSec, clSec, comSec, actSec), side));
  const overlay = h("div", {class:"overlay", onpointerdown:e => { if(e.target === e.currentTarget) closeCard(); }}, modal);
  root.replaceChildren(overlay);
  hydrateIcons(overlay);
  document.body.classList.add("modal-open");
  overlay.scrollTop = st;
  grow(title);
  restoreFocus(focus);
}

/* ---------- Painel Tabela e Exportação Excel ---------- */
function splitCardCode(title){
  const t = String(title || "").trim();
  const m = t.match(/^([A-Z]{2,10}-\d+)(?:\s*[-–:|]\s*|\s+)(.+)$/);
  if(m) return {code:m[1], title:m[2].trim()};
  return {code:"", title:t || "Sem título"};
}
function listColor(list){
  const t = String((list && list.title) || "").toLowerCase();
  if(/conclu[ií]d|finaliz|entregue|feito|\bdone\b/.test(t)) return "#2c9653";
  if(/an[aá]lis|revis|homolog|teste|qa/.test(t)) return "#7c52c7";
  if(/andamento|progresso|execu|fazendo|desenvolv/.test(t)) return "#2569d4";
  if(/bloque|imped|aguard|pend/.test(t)) return "#d67a1e";
  return "#5b6977";
}
function tableDueState(c){
  if(!c.due) return "";
  if(cardConcluded(c)) return "ok";
  const d = parseDay(c.due); if(!d) return "";
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const diff = Math.round((d - t) / 86400000);
  if(diff < 0) return "late";
  if(diff <= 2) return "soon";
  return "";
}
function cardInPeriod(c, from, to, includeUndated, mode){
  if(!from && !to) return true;
  const s = c.startDate || "";
  const e = c.due || "";
  const f = from || "0000-01-01";
  const t = to || "9999-12-31";
  const m = mode || "start";
  if(m === "start"){
    if(!s) return !!includeUndated;
    return s >= f && s <= t;
  }
  if(m === "due"){
    if(!e) return !!includeUndated;
    return e >= f && e <= t;
  }
  if(m === "either"){
    if(!s && !e) return !!includeUndated;
    return (s && s >= f && s <= t) || (e && e >= f && e <= t);
  }
  // overlap ("Em execução no período")
  if(!s && !e) return !!includeUndated;
  const lo = (s && e) ? (s <= e ? s : e) : (s || e);
  const hi = (s && e) ? (s <= e ? e : s) : (s || e);
  return lo <= t && hi >= f;
}
function tableRows(){
  const tf = S.table;
  const listIdx = new Map(S.lists.map((l, i) => [l.id, i]));
  const rows = S.cards.filter(c => {
    if(!cardInPeriod(c, tf.from, tf.to, tf.includeUndated, tf.dateMode)) return false;
    if(tf.label !== "all" && !(c.labels || []).includes(tf.label)) return false;
    if(tf.assignee === "__none__"){ if((c.assignees || []).length) return false; }
    else if(tf.assignee !== "all"){ if(!(c.assignees || []).includes(tf.assignee)) return false; }
    if(tf.lists.size && !tf.lists.has(c.listId)) return false;
    if(tf.q){
      const q = tf.q.toLowerCase();
      const mNames = (c.assignees || []).map(nameOf).join(" ").toLowerCase();
      const lNames = (c.labels || []).map(labelName).join(" ").toLowerCase();
      if(!String(c.title || "").toLowerCase().includes(q)
        && !String(c.desc || "").toLowerCase().includes(q)
        && !mNames.includes(q) && !lNames.includes(q)) return false;
    }
    return true;
  });
  const dir = tf.sortDir === "desc" ? -1 : 1;
  const cmpStr = (a, b) => String(a || "").localeCompare(String(b || ""), "pt-BR", {numeric:true, sensitivity:"base"});
  const cmpDate = (a, b) => {
    if(!a && !b) return 0;
    if(!a) return 1;
    if(!b) return -1;
    return a.localeCompare(b);
  };
  rows.sort((a, b) => {
    let r = 0;
    if(tf.sortCol === "title"){
      r = cmpStr(a.title, b.title);
    } else if(tf.sortCol === "list"){
      r = (listIdx.get(a.listId) ?? 999) - (listIdx.get(b.listId) ?? 999);
      if(!r) r = (a.order ?? 0) - (b.order ?? 0);
    } else if(tf.sortCol === "label"){
      r = cmpStr((a.labels || []).map(labelName).join(", "), (b.labels || []).map(labelName).join(", "));
    } else if(tf.sortCol === "members"){
      const ma = (a.assignees || []).map(nameOf).join(", ");
      const mb = (b.assignees || []).map(nameOf).join(", ");
      r = !ma && !mb ? 0 : !ma ? 1 : !mb ? -1 : cmpStr(ma, mb);
    } else if(tf.sortCol === "start"){
      r = cmpDate(cardStartDay(a), cardStartDay(b));
    } else if(tf.sortCol === "due"){
      r = cmpDate(a.due, b.due);
    } else if(tf.sortCol === "hours"){
      r = cardLoggedHours(a) - cardLoggedHours(b);
    }
    if(r !== 0) return r * dir;
    return ((listIdx.get(a.listId) ?? 999) - (listIdx.get(b.listId) ?? 999)) || cmpStr(a.title, b.title);
  });
  return rows;
}
function toggleTableSort(col){
  if(S.table.sortCol === col) S.table.sortDir = S.table.sortDir === "asc" ? "desc" : "asc";
  else { S.table.sortCol = col; S.table.sortDir = "asc"; }
  scheduleRender();
}
function exportTableXlsx(){
  if(!window.QEXlsx){ toast("Exportador Excel indisponível."); return; }
  const b = curBoard();
  const rows = tableRows();
  const doneCount = rows.filter(cardConcluded).length;
  const openCount = rows.length - doneCount;
  const lateCount = rows.filter(c => tableDueState(c) === "late").length;
  const periodLabel = (S.table.from || S.table.to)
    ? "Período de " + (S.table.from ? fmtBR(S.table.from) : "início") + " a " + (S.table.to ? fmtBR(S.table.to) : "hoje")
    : "Todos os períodos";
  const genAt = fmtSync(new Date());

  const cardSheetRows = [
    {height:24, cells:[{v:(b ? b.name : "Quadro") + " · Tabela", s:1}]},
    {height:18, cells:[{v:periodLabel + " · " + rows.length + " cartões (" + doneCount + " concluídos, " + openCount + " em aberto, " + lateCount + " vencidos) · Gerado em " + genAt, s:2}]},
    {cells:[]},
    {height:22, cells:[
      {v:"Código", s:3}, {v:"Cartão", s:3}, {v:"Lista", s:3}, {v:"Status", s:3},
      {v:"Etiquetas", s:3}, {v:"Responsáveis", s:3}, {v:"Data de início", s:3},
      {v:"Data de entrega", s:3}, {v:"Situação do prazo", s:3}, {v:"Horas estimadas", s:3},
      {v:"Horas realizadas", s:3}, {v:"Checklist", s:3}, {v:"Descrição", s:3}
    ]}
  ];

  rows.forEach((c, idx) => {
    const baseStyle = idx % 2 === 1 ? 5 : 4;
    const sp = splitCardCode(c.title);
    const list = listById(c.listId);
    const done = cardConcluded(c);
    const st = tableDueState(c);
    const labelsTxt = (c.labels || []).filter(labelDef).map(labelName).filter(Boolean).join(", ");
    const memTxt = (c.assignees || []).length ? c.assignees.map(nameOf).join(", ") : "Sem responsável";
    const startTxt = fmtBR(cardStartDay(c));
    const dueTxt = c.due ? fmtBR(c.due) : "—";
    const dueLabel = !c.due ? "Sem prazo" : done ? "Concluído" : st === "late" ? "Vencido" : st === "soon" ? "Vence em breve" : "No prazo";
    const dueStyle = st === "late" ? 7 : (done && c.due ? 6 : baseStyle);
    const statusStyle = done ? 6 : baseStyle;
    const cl = c.checklist || [];
    const clTxt = cl.length ? cl.filter(x => x.done).length + "/" + cl.length : "—";
    const loggedH = cardLoggedHours(c);

    cardSheetRows.push({
      cells:[
        {v:sp.code, s:baseStyle},
        {v:sp.code ? sp.title : (c.title || ""), s:baseStyle},
        {v:(list && list.title) || "", s:baseStyle},
        {v:done ? "Concluído" : "Em aberto", s:statusStyle},
        {v:labelsTxt || "—", s:baseStyle},
        {v:memTxt, s:baseStyle},
        {v:startTxt, s:baseStyle},
        {v:dueTxt, s:dueStyle},
        {v:dueLabel, s:dueStyle},
        {v:c.estimatedHours != null ? c.estimatedHours : "", s:baseStyle},
        {v:loggedH || 0, s:baseStyle},
        {v:clTxt, s:baseStyle},
        {v:stripInlineImages(c.desc || ""), s:baseStyle}
      ]
    });
  });

  const lastRow = Math.max(4, cardSheetRows.length);

  /* Aba Resumo */
  const summaryRows = [
    {height:24, cells:[{v:"Resumo — " + (b ? b.name : "Quadro"), s:1}]},
    {height:18, cells:[{v:periodLabel + " · Gerado em " + genAt, s:2}]},
    {cells:[]},
    {height:22, cells:[{v:"Indicador", s:3}, {v:"Quantidade", s:3}]},
    {cells:[{v:"Total de cartões", s:4}, {v:rows.length, s:4}]},
    {cells:[{v:"Concluídos", s:6}, {v:doneCount, s:6}]},
    {cells:[{v:"Em aberto", s:4}, {v:openCount, s:4}]},
    {cells:[{v:"Com prazo vencido", s:lateCount ? 7 : 4}, {v:lateCount, s:lateCount ? 7 : 4}]},
    {cells:[]},
    {height:22, cells:[{v:"Por lista", s:3}, {v:"Cartões", s:3}]}
  ];
  S.lists.forEach((l, i) => {
    const n = rows.filter(c => c.listId === l.id).length;
    const s = i % 2 === 1 ? 5 : 4;
    summaryRows.push({cells:[{v:l.title, s}, {v:n, s}]});
  });
  summaryRows.push({cells:[]}, {height:22, cells:[{v:"Por etiqueta", s:3}, {v:"Cartões", s:3}]});
  LABELS.forEach((l, i) => {
    const n = rows.filter(c => (c.labels || []).includes(l.key)).length;
    const nm = labelName(l.key);
    if(!nm && !n) return;
    const s = i % 2 === 1 ? 5 : 4;
    summaryRows.push({cells:[{v:nm || l.key, s}, {v:n, s}]});
  });
  summaryRows.push({cells:[]}, {height:22, cells:[{v:"Por responsável", s:3}, {v:"Cartões", s:3}]});
  const byMember = new Map();
  rows.forEach(c => {
    const ms = (c.assignees || []).length ? c.assignees.map(nameOf) : ["Sem responsável"];
    ms.forEach(nm => byMember.set(nm, (byMember.get(nm) || 0) + 1));
  });
  [...byMember.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR")).forEach(([nm, n], i) => {
    const s = i % 2 === 1 ? 5 : 4;
    summaryRows.push({cells:[{v:nm, s}, {v:n, s}]});
  });

  const bytes = window.QEXlsx.createXlsx([
    {
      name:"Cartões",
      widths:[13, 44, 18, 13, 18, 24, 15, 16, 17, 15, 15, 11, 46],
      freezeRow:4,
      autoFilter:"A4:M" + lastRow,
      rows:cardSheetRows
    },
    {
      name:"Resumo",
      widths:[32, 16],
      rows:summaryRows
    }
  ]);

  const slug = String((b && b.name) || "quadro").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "quadro";
  const fileName = slug + "-tabela-" + toDayStr(new Date()) + ".xlsx";
  const blob = new Blob([bytes], {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = fileName;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Planilha Excel gerada com " + rows.length + " cartão(ões).");
}
function renderTable(){
  const area = $("#tableArea");
  if(!S.boardsLoaded){ area.replaceChildren(h("div", {class:"empty"}, h("p", null, "Carregando quadros…"))); return; }
  if(!S.boards.length){ area.replaceChildren(emptyBoards()); return; }
  if(!S.boardId){ area.replaceChildren(); return; }
  if(!S.boardLoaded){ area.replaceChildren(h("div", {class:"empty"}, h("p", null, "Carregando quadro…"))); return; }

  const focus = captureFocus(area);
  const scrollTop = area.scrollTop;
  const b = curBoard();
  const tf = S.table;
  const rows = tableRows();
  const doneCount = rows.filter(cardConcluded).length;
  const openCount = rows.length - doneCount;
  const lateCount = rows.filter(c => tableDueState(c) === "late").length;

  const periodTxt = (tf.from || tf.to)
    ? "Período de " + (tf.from ? fmtBR(tf.from) : "início") + " a " + (tf.to ? fmtBR(tf.to) : "hoje")
    : "Todos os períodos";

  /* Cabeçalho do painel */
  const head = h("div", {class:"t-head"},
    h("div", null,
      h("h1", {class:"t-title"}, b ? b.name : "Quadro", h("span", {class:"t-dot"}, "· Tabela")),
      h("p", {class:"t-sub"}, periodTxt + " · " + doneCount + " concluído(s), " + openCount + " em aberto")),
    h("div", {class:"t-actions"},
      S.lastSync ? h("span", {class:"t-sync"}, h("b", null, "Atualizado"), " em " + fmtSync(S.lastSync)) : null,
      h("button", {class:"btn", type:"button", onclick:() => { loadBoard(); toast("Dados atualizados."); }}, h("span", {class:"ic", "data-i":"refresh"}), "Atualizar"),
      h("button", {class:"btn primary", type:"button", onclick:exportTableXlsx}, h("span", {class:"ic", "data-i":"download"}), "Exportar Excel")));

  /* Filtros */
  const dateModeSel = h("select", {id:"t-dmode", "aria-label":"Campo de data filtrado"},
    h("option", {value:"start", selected:tf.dateMode === "start"}, "Data de início"),
    h("option", {value:"due", selected:tf.dateMode === "due"}, "Data de entrega"),
    h("option", {value:"either", selected:tf.dateMode === "either"}, "Início ou entrega"),
    h("option", {value:"overlap", selected:tf.dateMode === "overlap"}, "Em execução no período"));
  dateModeSel.addEventListener("change", () => { S.table.dateMode = dateModeSel.value; scheduleRender(); });

  const fromIn = brDateInput({id:"t-from", value:tf.from || "", ariaLabel:"Data inicial do filtro", onChange:v => { S.table.from = v || ""; S.table.preset = "custom"; scheduleRender(); }});
  const toIn = brDateInput({id:"t-to", value:tf.to || "", ariaLabel:"Data final do filtro", onChange:v => { S.table.to = v || ""; S.table.preset = "custom"; scheduleRender(); }});

  const presets = [
    {id:"friday", label:"Desde sexta passada"},
    {id:"7d", label:"Últimos 7 dias"},
    {id:"30d", label:"Últimos 30 dias"},
    {id:"month", label:"Mês atual"},
    {id:"3m", label:"Últimos 3 meses"},
    {id:"all", label:"Todos"}
  ];
  const presetBar = h("div", {class:"t-presets"}, presets.map(p =>
    h("button", {class:"t-preset", type:"button", "aria-pressed":String(tf.preset === p.id),
      onclick:() => { applyTablePreset(p.id); scheduleRender(); }}, p.label)));

  const activeLabels = LABELS.filter(l => labelName(l.key) || S.cards.some(c => (c.labels || []).includes(l.key)));
  const labelBtns = h("div", {class:"t-seg"},
    h("button", {class:"t-seg-btn", type:"button", "aria-pressed":String(tf.label === "all"),
      onclick:() => { S.table.label = "all"; scheduleRender(); }}, "Todos"),
    activeLabels.map(l => {
      const n = labelName(l.key) || l.key;
      return h("button", {class:"t-seg-btn", type:"button", "aria-pressed":String(tf.label === l.key),
        onclick:() => { S.table.label = l.key; scheduleRender(); }},
        h("span", {class:"sw", style:"--c:" + l.color}), n);
    }));

  const userIds = new Set(S.users.filter(u => u.active).map(u => u.id));
  S.cards.forEach(c => (c.assignees || []).forEach(id => userIds.add(id)));
  const sortedUsers = [...userIds].sort((a, b) => nameOf(a).localeCompare(nameOf(b), "pt-BR"));
  const assigneeSel = h("select", {id:"t-assignee", "aria-label":"Responsável"},
    h("option", {value:"all", selected:tf.assignee === "all"}, "Todos"),
    h("option", {value:"__none__", selected:tf.assignee === "__none__"}, "Sem responsável"),
    sortedUsers.map(id => h("option", {value:id, selected:tf.assignee === id}, nameOf(id))));
  assigneeSel.addEventListener("change", () => { S.table.assignee = assigneeSel.value; scheduleRender(); });

  const listBtns = h("div", {class:"t-seg"},
    h("span", {class:"side-meta", style:"font-weight:600;margin-right:2px"}, "Listas:"),
    h("button", {class:"t-seg-btn", type:"button", "aria-pressed":String(tf.lists.size === 0),
      onclick:() => { S.table.lists.clear(); scheduleRender(); }}, "Todas"),
    S.lists.map(l => {
      const on = tf.lists.has(l.id);
      return h("button", {class:"t-seg-btn", type:"button", "aria-pressed":String(on),
        title:on ? "Remover filtro " + l.title : "Mostrar lista " + l.title,
        onclick:() => { if(on) S.table.lists.delete(l.id); else S.table.lists.add(l.id); scheduleRender(); }},
        h("span", {class:"sw", style:"--c:" + listColor(l)}), l.title);
    }));

  const hasPeriod = !!(tf.from || tf.to);
  const undatedChk = h("input", {id:"t-undated", type:"checkbox", checked:!!tf.includeUndated});
  undatedChk.addEventListener("change", () => { S.table.includeUndated = undatedChk.checked; scheduleRender(); });

  const searchIn = h("input", {id:"t-q", type:"search", placeholder:"Filtrar texto…", value:tf.q || "", "aria-label":"Filtrar cartões na tabela"});
  let tqTimer = null;
  searchIn.addEventListener("input", () => {
    clearTimeout(tqTimer);
    const v = searchIn.value;
    tqTimer = setTimeout(() => { S.table.q = v.trim(); scheduleRender(); }, 120);
  });

  const filterCard = h("section", {class:"t-filters", "aria-label":"Filtros da tabela"},
    h("div", {class:"t-frow"},
      h("label", {class:"t-field"}, "Filtrar por", dateModeSel),
      h("label", {class:"t-field"}, "De", fromIn),
      h("label", {class:"t-field"}, "Até", toIn),
      presetBar,
      hasPeriod ? h("label", {class:"check-row", style:"cursor:pointer;font-size:12.5px;padding-bottom:6px;margin-left:4px"}, undatedChk, "Incluir sem data") : null),
    h("div", {class:"t-frow"}, listBtns),
    h("div", {class:"t-frow"},
      labelBtns,
      h("label", {class:"t-field"}, "Responsável", assigneeSel),
      h("label", {class:"t-field t-search-wrap"}, "Buscar", searchIn)));

  /* Indicadores KPI */
  const labelKpis = activeLabels.map(l => {
    const n = rows.filter(c => (c.labels || []).includes(l.key)).length;
    if(!n) return null;
    const nm = (labelName(l.key) || l.key).toLowerCase();
    return h("div", {class:"t-kpi"}, h("b", null, n), h("span", null, nm));
  }).filter(Boolean);

  const kpis = h("div", {class:"t-kpis"},
    h("div", {class:"t-kpi"}, h("b", null, rows.length), h("span", null, rows.length === 1 ? "cartão" : "cartões")),
    h("div", {class:"t-kpi is-ok"}, h("b", null, doneCount), h("span", null, doneCount === 1 ? "concluído" : "concluídos")),
    h("div", {class:"t-kpi"}, h("b", null, openCount), h("span", null, "em aberto")),
    ...labelKpis,
    h("div", {class:"t-kpi" + (lateCount ? " is-late" : "")}, h("b", null, lateCount), h("span", null, "com prazo vencido")));

  /* Tabela ordenável */
  const cols = [
    {id:"title", label:"Cartão"},
    {id:"list", label:"Lista"},
    {id:"label", label:"Etiqueta"},
    {id:"members", label:"Membros"},
    {id:"start", label:"Data de início"},
    {id:"due", label:"Data de entrega"},
    {id:"hours", label:"Horas"}
  ];
  const thead = h("thead", null, h("tr", null, cols.map(col => {
    const active = tf.sortCol === col.id;
    const arr = active ? (tf.sortDir === "asc" ? "▲" : "▼") : "▾";
    return h("th", null,
      h("button", {class:"t-sort", type:"button", "aria-sort":active ? (tf.sortDir === "asc" ? "ascending" : "descending") : null,
        onclick:() => toggleTableSort(col.id)}, col.label, h("span", {class:"arr"}, arr)));
  })));

  const tbody = h("tbody", null, rows.length ? rows.map(c => {
    const sp = splitCardCode(c.title);
    const list = listById(c.listId);
    const labels = (c.labels || []).filter(labelDef);
    const mems = c.assignees || [];
    const startDay = cardStartDay(c);
    const st = tableDueState(c);
    const hrs = cardLoggedHours(c);
    const hrsCell = (hrs > 0 || c.estimatedHours != null)
      ? h("span", {class:"t-date"}, fmtHours(hrs) + (c.estimatedHours != null ? " / " + fmtHours(c.estimatedHours) : ""))
      : h("span", {class:"t-muted"}, "—");
    let dueNode;
    if(!c.due) dueNode = h("span", {class:"t-muted"}, "—");
    else if(st === "ok") dueNode = h("span", {class:"t-due-pill ok"}, fmtBR(c.due) + " · concluído");
    else if(st === "late") dueNode = h("span", {class:"t-due-pill late"}, fmtBR(c.due) + " · vencido");
    else if(st === "soon") dueNode = h("span", {class:"t-due-pill soon"}, fmtBR(c.due));
    else dueNode = h("span", {class:"t-date"}, fmtBR(c.due));

    const tr = h("tr", {tabindex:"0", onclick:() => openCard(c.id),
      onkeydown:e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); openCard(c.id); } }},
      h("td", {class:"t-cell-card"},
        sp.code ? h("span", {class:"t-code"}, sp.code) : null,
        h("div", {class:"t-name"}, sp.title)),
      h("td", null, h("span", {class:"t-pill-list", style:"--lc:" + listColor(list)}, (list && list.title) || "—")),
      h("td", null, labels.length
        ? h("div", {class:"t-tags"}, labels.map(k => {
            const d = labelDef(k); const n = labelName(k) || k;
            return h("span", {class:"t-tag", style:"--c:" + d.color}, n);
          }))
        : h("span", {class:"t-muted"}, "—")),
      h("td", null, mems.length
        ? h("div", {class:"t-members"}, mems.map(id => h("span", {class:"t-member"}, avatar(id), h("span", null, nameOf(id)))))
        : h("span", {class:"t-muted"}, "Sem responsável")),
      h("td", {class:"t-date"}, fmtBR(startDay)),
      h("td", null, dueNode),
      h("td", null, hrsCell));
    return tr;
  }) : h("tr", null, h("td", {colspan:"7", class:"t-empty"}, "Nenhum cartão encontrado para os filtros selecionados.")));

  const tableCard = h("section", {class:"t-card"},
    h("div", {class:"t-scroll"}, h("table", {class:"t-table"}, thead, tbody)));

  const modeDesc = {
    start:"Exibindo cartões cuja Data de início está dentro do período escolhido.",
    due:"Exibindo cartões cuja Data de entrega está dentro do período escolhido.",
    either:"Exibindo cartões cuja Data de início ou Data de entrega está dentro do período escolhido.",
    overlap:"Exibindo cartões em execução que cruzam o período escolhido (do início até a entrega)."
  }[tf.dateMode] || "";

  const foot = h("footer", {class:"t-foot"},
    h("div", null, rows.length + (rows.length === 1 ? " cartão." : " cartões.") + " Clique no nome de uma coluna para ordenar ou em uma linha para abrir o cartão."),
    h("div", null, (hasPeriod ? modeDesc + " " : "") + "Cartões sem a data filtrada ficam ocultos enquanto houver período — marque “Incluir sem data” ou clique em “Todos” para exibi-los."));

  area.replaceChildren(h("div", {class:"t-wrap"}, head, filterCard, kpis, tableCard, foot));
  hydrateIcons(area);
  area.scrollTop = scrollTop;
  restoreFocus(focus);
}

/* ---------- Minhas Tarefas (todos os quadros) ---------- */
async function loadMyTasks(){
  S.myTasks.loading = true;
  if(S.view === "tasks") scheduleRender();
  try {
    const d = await api("GET", "/api/my-tasks?scope=" + encodeURIComponent(S.myTasks.scope));
    S.myTasks.boards = d.boards || [];
    S.myTasks.lists = d.lists || [];
    S.myTasks.cards = d.cards || [];
    S.myTasks.loaded = true;
  } catch(e){
    if(e.status !== 401) toast(e.message || "Erro ao carregar tarefas.");
  } finally {
    S.myTasks.loading = false;
    if(S.view === "tasks") scheduleRender();
  }
}
function openCardFromBoard(boardId, cardId){
  if(S.boardId === boardId && S.boardLoaded && S.cards.some(c => c.id === cardId)){
    openCard(cardId);
    return;
  }
  S.pendingOpenCard = cardId;
  openBoard(boardId);
}
function renderMyTasks(){
  const area = $("#myTasksArea");
  const mt = S.myTasks;
  const bMap = new Map(mt.boards.map(b => [b.id, b]));
  const lMap = new Map(mt.lists.map(l => [l.id, l]));
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const todayStr = toDayStr(today);
  const next7 = new Date(today); next7.setDate(next7.getDate() + 7);
  const next7Str = toDayStr(next7);

  const isDone = c => !!c.done || isDoneList(lMap.get(c.listId));
  const all = mt.cards;
  const late = [], dueToday = [], week = [], later = [], done = [];
  let totalHours = 0;

  for(const c of all){
    totalHours += Number(c.loggedHours) || 0;
    if(isDone(c)){ done.push(c); continue; }
    if(!c.due) later.push(c);
    else if(c.due < todayStr) late.push(c);
    else if(c.due === todayStr) dueToday.push(c);
    else if(c.due <= next7Str) week.push(c);
    else later.push(c);
  }
  totalHours = Math.round(totalHours * 100) / 100;

  const head = h("div", {class:"t-head"},
    h("div", null,
      h("h1", {class:"t-title"}, "Minhas tarefas", h("span", {class:"t-dot"}, "· Todos os quadros")),
      h("p", {class:"t-sub"}, (all.length - done.length) + " em aberto · " + late.length + " atrasada(s) · " + done.length + " concluída(s)")),
    h("div", {class:"t-actions"},
      h("button", {class:"btn", type:"button", onclick:() => { loadMyTasks(); toast("Tarefas atualizadas."); }}, h("span", {class:"ic", "data-i":"refresh"}), "Atualizar")));

  const scopes = [
    {id:"assigned", label:"Atribuídas a mim"},
    {id:"created", label:"Criadas por mim"},
    {id:"unassigned", label:"Sem responsável"}
  ];
  const showDoneChk = h("input", {type:"checkbox", checked:mt.showDone});
  showDoneChk.addEventListener("change", () => { mt.showDone = showDoneChk.checked; scheduleRender(); });
  const bar = h("section", {class:"t-filters"},
    h("div", {class:"t-frow", style:"justify-content:space-between;align-items:center"},
      h("div", {class:"t-seg"}, scopes.map(sc =>
        h("button", {class:"t-seg-btn", type:"button", "aria-pressed":String(mt.scope === sc.id),
          onclick:() => { mt.scope = sc.id; loadMyTasks(); }}, sc.label))),
      h("label", {class:"check-row", style:"cursor:pointer;font-size:13px"}, showDoneChk, "Mostrar concluídas (" + done.length + ")")));

  const kpis = h("div", {class:"t-kpis"},
    h("div", {class:"t-kpi"}, h("b", null, all.length - done.length), h("span", null, "em aberto")),
    h("div", {class:"t-kpi" + (late.length ? " is-late" : "")}, h("b", null, late.length), h("span", null, "atrasadas")),
    h("div", {class:"t-kpi"}, h("b", null, dueToday.length), h("span", null, "para hoje")),
    h("div", {class:"t-kpi"}, h("b", null, week.length), h("span", null, "próximos 7 dias")),
    h("div", {class:"t-kpi"}, h("b", null, fmtHours(totalHours)), h("span", null, "apontadas")));

  const renderGroup = (title, items, cls) => {
    if(!items.length) return null;
    return h("section", {class:"mt-sec"},
      h("div", {class:"mt-sec-head " + (cls || "")}, h("span", null, title), h("span", null, items.length)),
      h("div", {class:"mt-rows"}, items.map(c => {
        const b = bMap.get(c.boardId);
        const l = lMap.get(c.listId);
        const sp = splitCardCode(c.title);
        const cDone = isDone(c);
        const chk = h("input", {class:"mt-chk", type:"checkbox", checked:cDone, "aria-label":"Marcar como concluído"});
        chk.addEventListener("click", e => e.stopPropagation());
        chk.addEventListener("change", async () => {
          c.done = chk.checked;
          scheduleRender();
          await mutate(() => api("PATCH", "/api/cards/" + c.id, {done:chk.checked}));
          loadMyTasks();
        });
        const dueBadge = !c.due ? null
          : cDone ? h("span", {class:"t-due-pill ok"}, fmtBR(c.due))
          : c.due < todayStr ? h("span", {class:"t-due-pill late"}, fmtBR(c.due) + " · vencido")
          : c.due === todayStr ? h("span", {class:"t-due-pill soon"}, "Hoje")
          : h("span", {class:"t-date"}, fmtBR(c.due));
        const hrs = Number(c.loggedHours) || 0;
        const hrsBadge = (hrs > 0 || c.estimatedHours != null)
          ? h("span", {class:"badge"}, h("span", {class:"ic", "data-i":"timer"}), fmtHours(hrs) + (c.estimatedHours != null ? "/" + fmtHours(c.estimatedHours) : ""))
          : null;
        return h("div", {class:"mt-row" + (cDone ? " is-done" : ""), onclick:() => openCardFromBoard(c.boardId, c.id)},
          chk,
          h("div", {class:"mt-main"},
            h("div", {class:"mt-title"}, sp.code ? [h("span", {class:"t-muted", style:"margin-right:6px;font-weight:600;font-size:12px"}, sp.code), sp.title] : sp.title),
            h("div", {class:"mt-meta"},
              b ? h("span", {class:"mt-board"}, h("span", {class:"tint-dot", style:"--tint:" + (TINTS[b.tint] || TINTS.mar)}), b.name) : null,
              l ? h("span", {class:"t-pill-list", style:"--lc:" + listColor(l)}, l.title) : null,
              c.checklistTotal ? h("span", null, "Checklist " + c.checklistDone + "/" + c.checklistTotal) : null,
              c.attachmentsCount ? h("span", null, c.attachmentsCount + " anexo(s)") : null)),
          h("div", {class:"mt-right"}, hrsBadge, dueBadge));
      })));
  };

  let body;
  if(mt.loading && !mt.loaded){
    body = h("div", {class:"t-card"}, h("div", {class:"t-empty"}, "Carregando suas tarefas…"));
  } else {
    const groups = [
      renderGroup("Atrasadas", late, "late"),
      renderGroup("Para hoje", dueToday, "today"),
      renderGroup("Próximos 7 dias", week, ""),
      renderGroup("Mais adiante / Sem prazo", later, ""),
      mt.showDone ? renderGroup("Concluídas", done, "ok") : null
    ].filter(Boolean);
    body = groups.length ? groups : h("div", {class:"t-card"}, h("div", {class:"t-empty"}, "Nenhuma tarefa encontrada neste filtro."));
  }

  area.replaceChildren(h("div", {class:"t-wrap"}, head, bar, kpis, body));
  hydrateIcons(area);
}

/* ---------- Painel WhatsApp ---------- */
let waPollTimer = null;
function stopWaPoll(){ if(waPollTimer){ clearInterval(waPollTimer); waPollTimer = null; } }
function startWaPoll(){
  stopWaPoll();
  waPollTimer = setInterval(async () => {
    if(S.view !== "wa" || !S.wa.qrcode){ stopWaPoll(); return; }
    try {
      const st = await api("GET", "/api/whatsapp/status");
      S.wa.configured = st.configured; S.wa.state = st.state; S.wa.settings = st.settings || S.wa.settings;
      if(st.state === "open"){
        S.wa.qrcode = null; stopWaPoll();
        toast("WhatsApp conectado com sucesso!");
        scheduleRender();
      }
    } catch(e){}
  }, 4000);
}
async function loadWhatsApp(){
  S.wa.loading = true;
  if(S.view === "wa") scheduleRender();
  try {
    const [st, msgs] = await Promise.all([
      api("GET", "/api/whatsapp/status"),
      api("GET", "/api/whatsapp/messages")
    ]);
    S.wa.configured = !!st.configured;
    S.wa.state = st.state || "close";
    S.wa.instance = st.instance || "";
    S.wa.settings = st.settings || S.wa.settings;
    S.wa.messages = msgs || [];
    if(S.wa.state === "open"){ S.wa.qrcode = null; stopWaPoll(); }
    S.wa.loaded = true;
  } catch(e){
    if(e.status !== 401) toast(e.message || "Erro ao carregar WhatsApp.");
  } finally {
    S.wa.loading = false;
    if(S.view === "wa") scheduleRender();
  }
}
async function connectWhatsApp(){
  S.wa.connecting = true; scheduleRender();
  try {
    const r = await api("POST", "/api/whatsapp/connect");
    S.wa.state = r.state || "connecting";
    S.wa.qrcode = r.qrcode || null;
    S.wa.pairingCode = r.pairingCode || null;
    if(S.wa.state === "open"){ S.wa.qrcode = null; toast("WhatsApp já está conectado!"); }
    else if(S.wa.qrcode){ startWaPoll(); toast("Escaneie o QR Code no WhatsApp (Aparelhos conectados)."); }
    else toast("Aguardando conexão da Evolution API. Tente clicar novamente em alguns segundos.");
  } catch(e){
    toast(e.message || "Falha ao conectar WhatsApp.");
  } finally {
    S.wa.connecting = false; scheduleRender();
  }
}
async function quickWhatsAppCard(card){
  const targets = (card.assignees || []).map(id => S.users.find(u => u.id === id)).filter(u => u && u.phone);
  if(!targets.length){
    toast("Os responsáveis deste cartão não têm WhatsApp cadastrado (cadastre no Painel Admin).");
    return;
  }
  const b = curBoard();
  const l = listById(card.listId);
  const defMsg = "📌 Lembrete sobre o cartão *" + card.title + "*"
    + (b ? " (" + b.name + (l ? " · " + l.title : "") + ")" : "")
    + (card.due ? "\nEntrega: " + fmtBR(card.due) : "")
    + "\nPode atualizar o andamento, por favor?";
  const ta = h("textarea", {class:"wa-msg", value:defMsg, maxlength:"4000"});
  openDialog({
    title:"Avisar responsáveis no WhatsApp",
    body:h("div", {style:"display:flex;flex-direction:column;gap:8px"},
      h("div", {class:"side-meta"}, "Destinatários: ", h("b", null, targets.map(u => u.name).join(", "))),
      ta),
    actions:[
      {label:"Cancelar"},
      {label:"Enviar WhatsApp", kind:"wa-send", onClick:async () => {
        const msg = ta.value.trim(); if(!msg) return false;
        try {
          const r = await api("POST", "/api/whatsapp/send", {userIds:targets.map(u => u.id), cardId:card.id, message:msg});
          toast("WhatsApp enviado: " + r.sent + " sucesso(s)" + (r.failed ? ", " + r.failed + " erro(s)." : "."));
        } catch(e){ toast(e.message); return false; }
      }}
    ]
  });
}
function renderWhatsApp(){
  const area = $("#waArea");
  const w = S.wa;
  const focus = captureFocus(area);
  const activeUsers = S.users.filter(u => u.active).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const withPhone = activeUsers.filter(u => u.phone);

  const stateInfo = !w.configured ? {cls:"close", label:"Não configurado"}
    : w.state === "open" ? {cls:"open", label:"Conectado"}
    : w.state === "connecting" ? {cls:"connecting", label:"Aguardando QR Code"}
    : {cls:"close", label:"Desconectado"};

  const head = h("div", {class:"t-head"},
    h("div", null,
      h("h1", {class:"t-title"}, "Mensagens WhatsApp", h("span", {class:"t-dot"}, "· Evolution API")),
      h("p", {class:"t-sub"}, withPhone.length + " de " + activeUsers.length + " colaborador(es) com WhatsApp cadastrado")),
    h("div", {class:"t-actions"},
      h("span", {class:"wa-badge " + stateInfo.cls}, stateInfo.label),
      h("button", {class:"btn", type:"button", onclick:() => loadWhatsApp()}, h("span", {class:"ic", "data-i":"refresh"}), "Atualizar")));

  /* Card 1: Enviar mensagem */
  const userChips = h("div", {class:"wa-users"}, activeUsers.map(u => {
    const on = w.selected.has(u.id);
    const hasP = !!u.phone;
    return h("button", {
      class:"wa-user-chip", type:"button", disabled:!hasP, "aria-pressed":String(on),
      title:hasP ? fmtPhone(u.phone) : "Sem WhatsApp cadastrado (configure no Painel Admin ou no menu da conta)",
      onclick:() => { if(on) w.selected.delete(u.id); else w.selected.add(u.id); scheduleRender(); }
    }, avatar(u.id), u.name, !hasP ? h("span", {class:"t-muted"}, "(sem nº)") : null);
  }));

  const templates = [
    {label:"Lembrete de prazo", text:"Olá! Por favor, confira seus cartões com prazo próximo no Quadro da Equipe: https://projetos.raftec.com.br"},
    {label:"Alinhamento", text:"Pessoal, vamos fazer um alinhamento rápido sobre o andamento dos projetos. Atualizem os cartões antes, por favor!"},
    {label:"Atualizar status", text:"Olá! Poderia atualizar o status e as horas apontadas dos seus cartões no Quadro da Equipe? Obrigado!"}
  ];
  const msgBox = h("textarea", {id:"wa-msg", class:"wa-msg", placeholder:"Digite a mensagem para enviar no WhatsApp… (suporta *negrito* e _itálico_)", maxlength:"4000", value:w.draft});
  msgBox.addEventListener("input", () => { w.draft = msgBox.value; });

  const doSend = async () => {
    const ids = [...w.selected];
    const txt = msgBox.value.trim();
    if(!ids.length){ toast("Selecione pelo menos um destinatário."); return; }
    if(!txt){ toast("Digite a mensagem."); msgBox.focus(); return; }
    w.sending = true; scheduleRender();
    try {
      const r = await api("POST", "/api/whatsapp/send", {userIds:ids, message:txt});
      w.draft = ""; S.dirty["wa-msg"] = false;
      toast("Envio concluído: " + r.sent + " enviada(s)" + (r.failed ? ", " + r.failed + " erro(s)." : "."));
      loadWhatsApp();
    } catch(e){
      toast(e.message || "Falha ao enviar mensagem.");
    } finally {
      w.sending = false; scheduleRender();
    }
  };

  const sendCard = h("section", {class:"wa-card"},
    h("div", {class:"row", style:"justify-content:space-between;flex-wrap:wrap"},
      h("h2", null, "Enviar mensagem"),
      h("div", {class:"row"},
        h("button", {class:"btn", type:"button", onclick:() => { withPhone.forEach(u => w.selected.add(u.id)); scheduleRender(); }}, "Selecionar todos (" + withPhone.length + ")"),
        h("button", {class:"btn", type:"button", onclick:() => { w.selected.clear(); scheduleRender(); }}, "Limpar"))),
    activeUsers.length ? userChips : h("span", {class:"side-meta"}, "Nenhum usuário ativo."),
    h("div", {class:"wa-tpls"},
      h("span", {class:"side-meta", style:"align-self:center"}, "Modelos:"),
      templates.map(t => h("button", {class:"t-preset", type:"button", onclick:() => { w.draft = t.text; S.dirty["wa-msg"] = false; scheduleRender(); }}, t.label))),
    msgBox,
    h("div", {class:"row", style:"justify-content:space-between;flex-wrap:wrap"},
      h("span", {class:"side-meta"}, w.selected.size + " destinatário(s) selecionado(s)"),
      h("button", {class:"btn wa-send", type:"button", disabled:w.sending || w.state !== "open", onclick:doSend},
        h("span", {class:"ic", "data-i":"wa"}), w.sending ? "Enviando…" : "Enviar WhatsApp")));

  /* Card 2: Conexão & Alertas Automáticos */
  const cfg = w.settings || {};
  const saveCfg = async (patch) => {
    try {
      S.wa.settings = await api("PATCH", "/api/whatsapp/settings", patch);
      scheduleRender();
      toast("Configuração de alertas salva.");
    } catch(e){ toast(e.message); }
  };

  const qrNode = w.qrcode ? h("div", {class:"wa-qr-box"},
    h("img", {src:w.qrcode.startsWith("data:") ? w.qrcode : ("data:image/png;base64," + w.qrcode), alt:"QR Code WhatsApp"}),
    h("b", null, "Abra o WhatsApp no celular → Aparelhos conectados → Conectar aparelho"),
    h("span", {style:"font-size:12px;color:#5b6977"}, "Esta tela atualiza automaticamente assim que conectar.")) : null;

  const connActs = S.me.isAdmin ? h("div", {class:"row", style:"flex-wrap:wrap"},
    w.state !== "open"
      ? h("button", {class:"btn primary", type:"button", disabled:w.connecting || !w.configured, onclick:connectWhatsApp}, w.connecting ? "Gerando QR Code…" : "Conectar / Gerar QR Code")
      : h("button", {class:"btn danger", type:"button", onclick:async () => {
          const ok = await confirmBox("Desconectar o WhatsApp da equipe? Os envios automáticos serão pausados até reconectar.", "Desconectar");
          if(!ok) return;
          try { await api("POST", "/api/whatsapp/logout"); toast("WhatsApp desconectado."); loadWhatsApp(); }
          catch(e){ toast(e.message); }
        }}, "Desconectar WhatsApp"),
    h("button", {class:"btn", type:"button", onclick:openAdminUsers}, h("span", {class:"ic", "data-i":"users"}), "Telefones da equipe")) : null;

  const chkEnabled = h("input", {type:"checkbox", checked:!!cfg.enabled, disabled:!S.me.isAdmin});
  chkEnabled.addEventListener("change", () => saveCfg({enabled:chkEnabled.checked}));
  const chkAssign = h("input", {type:"checkbox", checked:!!cfg.notifyAssign, disabled:!S.me.isAdmin});
  chkAssign.addEventListener("change", () => saveCfg({notifyAssign:chkAssign.checked}));
  const chkComment = h("input", {type:"checkbox", checked:!!cfg.notifyComment, disabled:!S.me.isAdmin});
  chkComment.addEventListener("change", () => saveCfg({notifyComment:chkComment.checked}));
  const chkDaily = h("input", {type:"checkbox", checked:!!cfg.notifyDueDaily, disabled:!S.me.isAdmin});
  chkDaily.addEventListener("change", () => saveCfg({notifyDueDaily:chkDaily.checked}));
  const timeIn = h("input", {type:"time", value:cfg.dailyHour || "08:30", disabled:!S.me.isAdmin});
  timeIn.addEventListener("change", () => { if(timeIn.value) saveCfg({dailyHour:timeIn.value}); });

  const connCard = h("section", {class:"wa-card"},
    h("h2", null, "Conexão e Alertas Automáticos"),
    !w.configured ? h("div", {class:"auth-err"}, "Evolution API ainda não configurada no servidor (defina EVOLUTION_API_URL e EVOLUTION_API_KEY no .env).") : null,
    connActs,
    qrNode,
    h("div", {class:"wa-cfg"},
      h("div", {class:"wa-cfg-row"}, h("label", null, chkEnabled, h("b", null, "Ativar alertas automáticos"))),
      h("div", {class:"wa-cfg-row"}, h("label", null, chkAssign, "Avisar quando atribuírem um cartão a alguém")),
      h("div", {class:"wa-cfg-row"}, h("label", null, chkComment, "Avisar responsáveis quando houver novo comentário")),
      h("div", {class:"wa-cfg-row"},
        h("label", null, chkDaily, "Resumo diário de atrasados / vencendo hoje"),
        timeIn),
      S.me.isAdmin ? h("div", {class:"row", style:"margin-top:4px"},
        h("button", {class:"btn", type:"button", disabled:w.state !== "open", onclick:async () => {
          try {
            const r = await api("POST", "/api/whatsapp/daily-now");
            toast("Resumo enviado para " + r.sent + " pessoa(s)" + (r.failed ? " (" + r.failed + " erro)." : "."));
            loadWhatsApp();
          } catch(e){ toast(e.message); }
        }}, "Enviar resumo de prazos agora")) : null));

  /* Card 3: Histórico */
  const kindLabel = {manual:"Manual", card:"Cartão", assign:"Atribuição", comment:"Comentário", daily:"Resumo diário", recovery:"Recuperação"};
  const histRows = w.messages.length ? w.messages.map(m => h("tr", null,
    h("td", {class:"t-date"}, ago(m.at)),
    h("td", null, h("b", null, m.recipient || "—"), h("div", {class:"side-meta"}, fmtPhone(m.phone))),
    h("td", null, h("span", {class:"t-pill-list", style:"--lc:#2569d4"}, kindLabel[m.kind] || m.kind)),
    h("td", {class:"wa-hist-msg"}, m.message, m.error ? h("span", {class:"wa-err-txt"}, "Erro: " + m.error) : null),
    h("td", null, m.status === "sent"
      ? h("span", {class:"t-due-pill ok"}, "Enviado")
      : h("span", {class:"t-due-pill late"}, "Erro"))))
    : h("tr", null, h("td", {colspan:"5", class:"t-empty"}, "Nenhuma mensagem enviada ainda."));

  const histCard = h("section", {class:"t-card"},
    h("div", {style:"padding:12px 16px;border-bottom:1px solid var(--line);font-family:var(--font-display);font-weight:700;font-size:15.5px"}, "Histórico de envios (" + w.messages.length + ")"),
    h("div", {class:"t-scroll"},
      h("table", {class:"t-table"},
        h("thead", null, h("tr", null,
          h("th", {style:"padding:10px 12px"}, "Quando"),
          h("th", {style:"padding:10px 12px"}, "Destinatário"),
          h("th", {style:"padding:10px 12px"}, "Tipo"),
          h("th", {style:"padding:10px 12px"}, "Mensagem"),
          h("th", {style:"padding:10px 12px"}, "Status"))),
        h("tbody", null, histRows))));

  area.replaceChildren(h("div", {class:"t-wrap"}, head, h("div", {class:"wa-grid"}, sendCard, connCard), histCard));
  hydrateIcons(area);
  restoreFocus(focus);
}

/* ---------- Cabeçalho e teclado ---------- */
function setView(v){
  if(S.view === v) return;
  if(S.view === "wa") stopWaPoll();
  S.view = v;
  lsSet("view", v);
  if(v === "tasks") loadMyTasks();
  if(v === "wa") loadWhatsApp();
  scheduleRender();
}
function bindHeader(){
  $("#boardBtn").addEventListener("click", e => { if(POP && POP.anchor === e.currentTarget){ closePop(); return; } boardMenu(e.currentTarget); });
  $("#userBtn").addEventListener("click", e => { if(POP && POP.anchor === e.currentTarget){ closePop(); return; } userMenu(e.currentTarget); });
  $("#viewBoardBtn").addEventListener("click", () => setView("board"));
  $("#viewTableBtn").addEventListener("click", () => setView("table"));
  $("#viewTasksBtn").addEventListener("click", () => setView("tasks"));
  $("#viewWaBtn").addEventListener("click", () => setView("wa"));
  document.addEventListener("paste", e => {
    if(!S.openCard || S.uploadingAtt) return;
    if(e.target && e.target.closest && e.target.closest(".rich-ed")) return;
    const items = (e.clipboardData && e.clipboardData.items) || [];
    for(const it of items){
      if(it.kind === "file" && it.type && it.type.startsWith("image/")){
        const f = it.getAsFile();
        if(f){ e.preventDefault(); uploadAttachment(S.openCard, f); return; }
      }
    }
  });
  let t = null;
  $("#q").addEventListener("input", e => { clearTimeout(t); const v = e.target.value; t = setTimeout(() => { S.filter.q = v.trim(); scheduleRender(); }, 120); });
  $("#mineBtn").addEventListener("click", () => { S.filter.mine = !S.filter.mine; scheduleRender(); });
  document.addEventListener("keydown", e => {
    if(e.key !== "Escape") return;
    if(lightboxEl){ closeLightbox(); return; }
    if(closeDialogFn){ closeDialogFn(); return; }
    if(POP){ const a = POP.anchor; closePop(); a.focus(); return; }
    if(S.openCard){
      const a = document.activeElement;
      if(a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable) && a.closest(".modal")){ a.blur(); return; }
      closeCard();
    }
  });
}

boot();
})();
