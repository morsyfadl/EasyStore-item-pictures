'use strict';
/* Item Pictures - the window. It prepares pictures here and asks server.ps1 to save them. */
const pics = n => n === 1 ? 'صورة واحدة' : n === 2 ? 'صورتين' : n % 100 >= 3 && n % 100 <= 10 ? `${n} صور` : `${n} صورة`;
const T = {
  ar: {
    title: 'صور الأصناف', tabAdd: 'إضافة صور', tabDone: 'اللي اتضاف', tabWho: 'مين ضاف كام', qty: n => `متاح ${n}`, off: 'غير نشط',
    fromSite: n => `صور من موقعنا (${n})`, siteLoading: 'بيجيب صور الموقع…', google: 'صور Google', googleOut: 'افتحها في شباك لوحدها', googleClose: 'اقفل Google', googleTop: 'أظهر أول صفحة Google', googleCut: 'اخفي أول صفحة Google', googleTip: 'دوس على الصورة عشان تكبر، وبعدها كليك يمين عليها واختار Copy image. هتظهرلك عشان تتأكد منها.', googleAsk: 'لو Edge سأل عن الحافظة (clipboard)، دوس Allow أو السماح. ده مرة واحدة بس.', googlePaste: 'دوس على الصورة عشان تكبر، وبعدها كليك يمين عليها واختار Copy image. حرّك الماوس هنا ودوس Ctrl+V.', took: c => `اتضافت صورة ${c} ✓`, g0: 'على موقعنا، وموجود في المخزن', g1: 'على موقعنا، ومش في المخزن', g2: 'موجود في المخزن', g3: 'مش في المخزن', gSite: 'على موقعنا', gRest: 'باقي الأصناف', siteWait: 'بيشوف مين له صورة على موقعنا…', newsTitle: v => `الجديد في نسخة ${v}`, newsAll: 'الجديد في كل نسخة', onSite: 'موقعنا', notOnSite: 'الكود ده مالوش صورة على موقعنا.', small: 'صورة صغيرة، ممكن تطلع مش واضحة', skip: 'اللي بعده', siteTag: 'موقعنا',
    siteSays: 'على الموقع', sitePrice: p => `${p} جنيه`, checkSite: 'السعر مختلف عن الموقع. ممكن الكود يكون لمنتج تاني هناك، اتأكد كويس.', isIt: 'هي دي صورة الصنف ده؟', isItOf: (a, b) => `${a} من ${b}`, yes: 'أيوه، هي دي', no: 'لا، شيلها', needCheck: 'محتاجة تتأكد منها', check: 'اتأكد منها', lookAt: 'قارن الصورة بالاسم: نفس القطعة، ونفس الموديل والمقاس؟', tick: 'بصيت على كل الصور وكل واحدة فوق الصنف الصح',
    whoTitle: 'مين ضاف كام', whoName: 'الاسم', whoWeek: 'آخر 7 أيام', whoAll: 'الكل', goalStock: (a, b) => `الموجود في المخزن: ${a} من ${b} ليهم صورة`, goalAll: (a, b) => `كل الأصناف: ${a} من ${b}`, newName: 'أو اكتب اسم جديد', help: 'المساعدة', helpBack: 'رجوع لإضافة الصور', lang: 'English',
    count: (a, b) => `<b>${a}</b> من ${b} صنف ليهم صورة`, who: n => `الاسم: ${n}`,
    search: 'ابحث بالكود أو الاسم', onlyMissing: 'اللي من غير صورة بس',
    none: 'مفيش صنف بالاسم أو الكود ده.', has: 'له صورة',
    dropTitle: 'اسحب الصور هنا', dropText: 'لو اسم الصورة هو كود الصنف (زي E066.jpg) هتتعرف لوحدها.',
    targetTitle: c => `ضيف صورة للصنف ${c}`, targetText: 'اسحب الصورة هنا، أو الصقها (Ctrl+V)، أو اختارها من الجهاز.',
    pickFiles: 'اختار صور', pickFolder: 'اختار فولدر', untarget: 'إلغاء اختيار الصنف',
    e1: 'اختار صنف من القايمة. اللي ليهم صورة على موقعنا في الأول.', e2: 'دوس على صورته من موقعنا، أو دوس «صور Google» وانسخ صورة من هناك.', e3: 'راجع إن كل صورة فوق الاسم الصح، وبعدها دوس رفع.', eHead: 'إزاي تضيف صور', eMore: 'الشرح الكامل',
    working: 'بتتجهز…', ready: 'جاهزة للرفع', done: 'اترفعت', sending: 'بتترفع…',
    noItem: 'اختار الصنف', noItemHint: 'الكود أو الاسم', shared: n => n === 2 ? 'الكود ده على صنفين، اختار الصح' : `الكود ده على ${n} أصناف، اختار الصح`, dup: 'فيه صورتين لنفس الصنف، شيل واحدة', hasPic: 'الصنف له صورة، مش هتترفع', broken: 'الصورة مش بتفتح، احفظها JPG وجرب تاني', failed: 'ماترفعتش، جرب تاني',
    pasted: 'صورة منسوخة', remove: 'شيل', clear: 'فضّي القايمة', send: n => n ? `رفع ${pics(n)}` : 'رفع',
    sum: (r, f, s, d) => [r && `${r} جاهزة`, f && `${f} محتاجة تتصلح`, s && `${s} لها صورة قبل كده`, d && `${d} اترفعت`].filter(Boolean).join('، '),
    askTitle: n => `ترفع ${pics(n)} على Easy Store؟`, askText: 'راجعت إن كل صورة مطابقة لاسم الصنف؟', askYes: 'رفع', back: 'رجوع',
    sent: n => `تم رفع ${pics(n)}. لو الصنف مفتوح في Easy Store، اقفله وافتحه تاني عشان الصورة تظهر.`,
    noFiles: 'مفيش صور في اللي اخترته. لو بتسحب صورة من موقع، انسخها والصقها هنا.',
    doneTop: 'كل الصور اللي اتضافت بالبرنامج ده، من أي جهاز. لو صورة غلط، بدّلها أو شيلها.', showMore: n => `اعرض كمان (${n})`, swap: 'بدّلها', swapTitle: c => `تبدّل صورة ${c}؟`, swapText: 'الصورة القديمة هتتشال دلوقتي، وبعدها ضيف الجديدة.', ver: v => `صور الأصناف، نسخة ${v}`, repo: 'صفحة البرنامج على GitHub', doneNone: 'لسه مفيش صور اتضافت.', takeOff: 'شيلها',
    offTitle: c => `تشيل صورة ${c}؟`, offText: 'الصنف نفسه مش هيتغير، الصورة بس اللي هتتشال.', offYes: 'شيل الصورة', by: n => `ضافها ${n}`, ago: s => s < 3600 ? `من ${Math.max(1, Math.round(s / 60))} دقيقة` : s < 86400 ? `من ${Math.round(s / 3600)} ساعة` : `من ${Math.round(s / 86400)} يوم`,
    nameTitle: 'مين بيستخدم البرنامج؟', nameText: 'بيتسجل مع كل صورة عشان نعرف مين ضافها.', save: 'حفظ', ok: 'تمام', retry: 'جرب تاني',
    loading: 'بيفتح Easy Store…', loadingText: 'ثواني.', gateTitle: 'مش قادر يكمل', closedTitle: 'البرنامج اتقفل', 
    err: { no_easystore: 'برنامج Easy Store مش متسطب على الجهاز ده.\nافتح البرنامج ده من جهاز عليه Easy Store.', no_server: 'مش قادر يوصل لـ Easy Store.\nاتأكد من النت وجرب تاني.', no_setup: 'البرنامج مش متفعل على Easy Store.\nكلم فضل.', too_many_rights: 'الصلاحيات مش مظبوطة، فالبرنامج وقف للأمان.\nكلم فضل.', has_picture: 'الصنف ده بقى له صورة، أو كوده اتغير.', bad_picture: 'الصورة دي مش مقبولة. جرب صورة تانية.', not_saved: 'الصورة ماتحفظتش. جرب تاني.', not_ours: 'الصورة دي اتغيرت من Easy Store، فمش هينفع تتشال من هنا.', no_name: 'اكتب اسمك الأول.', no_log: 'مش قادر يوصل لسجل الصور على النت، فالبرنامج وقف قبل ما يغيّر حاجة.\nاتأكد من النت وجرب تاني.', log_refused: 'سجل الصور رفض الجهاز ده.\nكلم فضل.', web_failed: 'الموقع ده مش بيسمح بتحميل الصورة. اختار واحدة تانية، أو كليك يمين عليها واختار Copy image والصقها هنا بـ Ctrl+V.', web_refused: 'العنوان ده مش مسموح.', closed: 'اقفل الشباك ده وافتح Item Pictures من جديد.', other: 'حصلت مشكلة. جرب تاني، ولو اتكررت كلم فضل.' }
  },
  en: {
    title: 'Item pictures', tabAdd: 'Add pictures', tabDone: 'Added', tabWho: 'Who added what', qty: n => `stock ${n}`, off: 'inactive',
    fromSite: n => `Pictures from our website (${n})`, siteLoading: 'Getting the website pictures…', google: 'Google Images', googleOut: 'Open in a separate window', googleClose: 'Close Google', googleTop: 'Show the top of Google', googleCut: 'Hide the top of Google', googleTip: 'Press a picture to make it bigger, then right-click it and choose Copy image. It opens here for you to check.', googleAsk: 'If Edge asks about the clipboard, press Allow. It asks only once.', googlePaste: 'Press a picture to make it bigger, then right-click it and choose Copy image. Move the mouse here and press Ctrl+V.', took: c => `Picture added for ${c} ✓`, g0: 'On our website, in stock', g1: 'On our website, not in stock', g2: 'In stock', g3: 'Not in stock', gSite: 'On our website', gRest: 'Other items', siteWait: 'Checking which items have a picture on our website…', newsTitle: v => `What is new in version ${v}`, newsAll: 'What is new in each version', onSite: 'website', notOnSite: 'This code has no picture on our website.', small: 'Small picture, it may look blurry', skip: 'Next item', siteTag: 'Our website',
    siteSays: 'On the website', sitePrice: p => `${p} EGP`, checkSite: 'The website price is different. The code may belong to another product there, so look carefully.', isIt: 'Is this the picture of this item?', isItOf: (a, b) => `${a} of ${b}`, yes: 'Yes, this is it', no: 'No, remove it', needCheck: 'Needs your check', check: 'Check it', lookAt: 'Compare the picture with the name: same part, same model, same size?', tick: 'I looked at every picture and each one is above the right item',
    whoTitle: 'Who added what', whoName: 'Name', whoWeek: 'Last 7 days', whoAll: 'All', goalStock: (a, b) => `In stock: ${a} of ${b} have a picture`, goalAll: (a, b) => `All items: ${a} of ${b}`, newName: 'Or type a new name', help: 'Help', helpBack: 'Back to adding pictures', lang: 'عربي',
    count: (a, b) => `<b>${a}</b> of ${b} items have a picture`, who: n => `Name: ${n}`,
    search: 'Search by code or name', onlyMissing: 'Only items without a picture',
    none: 'No item with that code or name.', has: 'has picture',
    dropTitle: 'Drop pictures here', dropText: 'A picture named with the item code (like E066.jpg) is matched for you.',
    targetTitle: c => `Add a picture for ${c}`, targetText: 'Drag the picture here, paste it (Ctrl+V), or choose it from this computer.',
    pickFiles: 'Choose pictures', pickFolder: 'Choose a folder', untarget: 'Deselect item',
    e1: 'Choose an item from the list. Items with a picture on our website come first.', e2: 'Press its website picture, or press Google Images and copy a picture there.', e3: 'Check that each picture sits above the right name, then press Upload.', eHead: 'How to add pictures', eMore: 'Full guide',
    working: 'Preparing…', ready: 'Ready to upload', done: 'Uploaded', sending: 'Uploading…',
    noItem: 'Choose the item', noItemHint: 'Code or name', shared: n => `${n} items share this code, choose the right one`, dup: 'Two pictures for the same item, remove one', hasPic: 'Already has a picture, will not upload', broken: 'Cannot open this picture, save it as JPG and try again', failed: 'Not uploaded, try again',
    pasted: 'Pasted picture', remove: 'Remove', clear: 'Clear list', send: n => n ? `Upload ${n} picture${n > 1 ? 's' : ''}` : 'Upload',
    sum: (r, f, s, d) => [r && `${r} ready`, f && `${f} to fix`, s && `${s} already have a picture`, d && `${d} uploaded`].filter(Boolean).join(', '),
    askTitle: n => `Upload ${n} picture${n > 1 ? 's' : ''} to Easy Store?`, askText: 'Have you checked that each picture matches its item name?', askYes: 'Upload', back: 'Go back',
    sent: n => `${n} picture${n > 1 ? 's' : ''} uploaded. If an item is open in Easy Store, close and reopen it to see the picture.`,
    noFiles: 'No pictures in what you chose. To use a picture from a website, copy it and paste it here.',
    doneTop: 'Every picture added with this tool, from any computer. If one is wrong, replace or remove it.', showMore: n => `Show more (${n})`, swap: 'Replace', swapTitle: c => `Replace the picture of ${c}?`, swapText: 'The old picture is removed now, then you add the new one.', ver: v => `Item Pictures, version ${v}`, repo: 'The program\'s page on GitHub', doneNone: 'No pictures added yet.', takeOff: 'Remove',
    offTitle: c => `Remove the picture of ${c}?`, offText: 'The item itself does not change, only its picture is removed.', offYes: 'Remove picture', by: n => `Added by ${n}`, ago: s => s < 3600 ? `${Math.max(1, Math.round(s / 60))} min ago` : s < 86400 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} d ago`,
    nameTitle: 'Who is using the program?', nameText: 'It is saved with each picture so we know who added it.', save: 'Save', ok: 'OK', retry: 'Try again',
    loading: 'Opening Easy Store…', loadingText: 'A few seconds.', gateTitle: 'Cannot continue', closedTitle: 'The tool has closed',
    err: { no_easystore: 'Easy Store is not installed on this computer.\nUse a computer that has Easy Store.', no_server: 'Cannot reach Easy Store.\nCheck the internet and try again.', no_setup: 'This tool is not enabled on Easy Store.\nAsk Fadl.', too_many_rights: 'The permissions are not right, so the tool stopped to be safe.\nAsk Fadl.', has_picture: 'This item now has a picture, or its code changed.', bad_picture: 'This picture is not accepted. Try another one.', not_saved: 'The picture was not saved. Try again.', not_ours: 'This picture was changed in Easy Store, so it cannot be removed here.', no_name: 'Enter your name first.', no_log: 'Cannot reach the picture log on the internet, so nothing was changed.\nCheck the internet and try again.', log_refused: 'The picture log refused this computer.\nAsk Fadl.', web_failed: 'That website does not let the picture be downloaded. Choose another one, or right-click it, choose Copy image, and paste it here with Ctrl+V.', web_refused: 'That address is not allowed.', closed: 'Close this window and open Item Pictures again.', other: 'Something went wrong. Try again, and if it repeats ask Fadl.' }
  }
};
const MAX_SIDE = 800, QUALITY = 0.85, KEEP_BYTES = 300000;
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const store = { get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { } } };

const token = location.hash.slice(1) || sessionStorage.getItem('t') || '';
try { sessionStorage.setItem('t', token); } catch { }
history.replaceState(null, '', '/');

let lang = store.get('lang') === 'en' ? 'en' : 'ar', t = T[lang], who = '', people = [];
let items = [], byId = new Map(), byCode = new Map();
let version = '', loadedAt = 0, hasStock = false, hasShop = false, site = new Map();
let cards = [], nextId = 1, target = null, busy = false;

/* ---------- talking to server.ps1 ---------- */
class Problem extends Error { constructor(code) { super(code); this.code = code; } }
async function call(name, params, body, opts) {
  const qs = params ? '?' + Object.entries(params).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&') : '';
  let r;
  try { r = await fetch('/api/' + name + qs, { method: 'POST', headers: { 'X-Token': token }, body, ...opts }); } catch { throw new Problem('closed'); }
  if (r.status === 403 || r.status === 404) throw new Problem('closed');
  if (r.headers.get('content-type').startsWith('image/')) return r.blob();
  const j = await r.json();
  if (j.error) throw new Problem(j.error);
  return j;
}
const explain = e => t.err[e.code] || t.err.other;
const FATAL = ['closed', 'no_easystore', 'no_server', 'no_setup', 'too_many_rights'];

function gate(title, text, retry) {
  $('gate').hidden = !title;
  $('gateTitle').textContent = title || ''; $('gateText').textContent = text || ''; $('gateRetry').hidden = !retry;
}
function notice(text, good) { $('alert').hidden = !text; $('alert').classList.toggle('good', !!good); $('alertText').textContent = text || ''; }

function takeItems(j) {
  const old = byId;
  version = j.version; loadedAt = Date.now(); hasStock = j.stock; hasShop = j.shop;
  items = j.items.map(([id, code, name, active, has, stock = 0, price = 0]) => Object.assign(old.get(id) || {}, { id, code, name, active: !!active, has: !!has, stock, price, key: (code + ' ' + name).toLowerCase() }));
  byId = new Map(items.map(i => [i.id, i]));
  byCode = new Map();
  for (const i of items) byCode.set(i.code, [...(byCode.get(i.code) || []), i]);
  items.forEach((i, n) => { i.n = n; });
  order();
}
// Four groups: on our website (in stock, then not), then the others (in stock, then not).
// Inside each group the order is EasyStore's own. Nothing is left out.
const groupOf = i => (siteFor(i) ? 0 : 2) + (i.stock > 0 ? 0 : 1);
function order() { items.sort((a, b) => groupOf(a) - groupOf(b) || a.n - b.n); }
async function load() {
  gate(t.loading, t.loadingText);
  try {
    takeItems(await call('items'));
    try { await document.fonts.ready; } catch { }
    gate();
    draw();
    await loadPeople();
    const last = store.get('version');
    if (last && last !== version) news = NEWS.filter(([v]) => newer(v, last) && !newer(v, version));
    store.set('version', version);
    askName(); loadSite();
  } catch (e) { gate(e.code === 'closed' ? t.closedTitle : t.gateTitle, explain(e), e.code !== 'closed'); }
}
// someone else may have added pictures meanwhile: refresh quietly when coming back to the window
async function refresh() {
  if (busy || !loadedAt || Date.now() - loadedAt < 180000) return;
  loadedAt = Date.now();
  try { const j = await call('items'); if (!busy) { takeItems(j); draw(); pump(); } } catch { }
}

/* ---------- preparing a picture ---------- */
// A JPEG that is already small enough, upright and plain is used exactly as it is: no second compression.
function plainJpeg(b) {
  if (b.length > KEEP_BYTES || b[0] !== 0xFF || b[1] !== 0xD8) return null;
  let i = 2;
  while (i + 9 < b.length && b[i] === 0xFF) {
    const m = b[i + 1], len = b[i + 2] * 256 + b[i + 3];
    if (m === 0xFF) { i++; continue; }
    if (m === 0xE1 || m === 0xE2) return null;            // camera data (rotation, place) or a colour profile
    if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) {
      const h = b[i + 5] * 256 + b[i + 6], w = b[i + 7] * 256 + b[i + 8], parts = b[i + 9];
      return w && h && w <= MAX_SIDE && h <= MAX_SIDE && (parts === 1 || parts === 3) ? { w, h } : null;
    }
    i += 2 + len;
  }
  return null;
}
async function prepare(file) {
  if (plainJpeg(new Uint8Array(await file.arrayBuffer()))) {
    const bmp = await createImageBitmap(file); bmp.close();   // make sure it really opens
    return file.slice(0, file.size, 'image/jpeg');
  }
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
  const g = c.getContext('2d', { alpha: false });
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  const out = await new Promise(r => c.toBlob(r, 'image/jpeg', QUALITY));
  if (!out) throw new Error('no picture');
  return out;
}
let preparing = 0;
async function pump() {
  while (preparing < 3) {
    // pictures that will not be uploaded are never prepared
    const c = cards.find(c => !c.blob && !c.broken && !c.working && c.item && !c.item.has && !c.done && c.file);
    if (!c) return;
    preparing++; c.working = true;
    prepare(c.file).then(b => { c.blob = b; }, () => { c.broken = true; })
      .finally(() => { c.working = false; preparing--; drawCards(); pump(); });
  }
}

/* ---------- the list of pictures ---------- */
const PIC = /\.(jpe?g|jfif|png|webp|gif|bmp|avif|tiff?|hei[cf])$/i;
function matchName(name) {
  let base = name.replace(/\.[^.]+$/, '').trim().toUpperCase();
  let hit = byCode.get(base);
  if (!hit) hit = byCode.get(base.replace(/(\s*\(\d+\)|\s*-\s*COPY)+$/, '').trim());   // "E066 (1)", "E066 - Copy"
  return hit || null;
}
function addFiles(list, pasted) {
  const files = [...list].filter(f => f.type.startsWith('image/') || PIC.test(f.name));
  if (!files.length) { notice(t.noFiles); return; }
  notice();
  if (cards.length && cards.every(c => c.done)) dropCards(() => false);
  const only = target && files.length === 1 ? target : null;
  for (const f of files) {
    const hit = only ? [only] : pasted ? null : matchName(f.name);
    cards.push({ id: nextId++, file: f, pasted, url: URL.createObjectURL(f), item: hit && hit.length === 1 ? hit[0] : null, sharedBy: hit && hit.length > 1 ? hit.length : 0, ok: !only });
  }
  draw(); pump();
  if (only) confirmFor(only, cards[cards.length - 1]);
}
function dropCards(keep) { cards = cards.filter(c => { if (keep(c)) return true; URL.revokeObjectURL(c.url); return false; }); }
function stateOf(c) {
  if (c.done) return ['done', t.done];
  if (c.sending) return ['', t.sending];
  if (c.sharedBy) return ['fix', t.shared(c.sharedBy)];
  if (!c.item) return ['fix', t.noItem];
  if (c.item.has) return ['skip', t.hasPic];
  if (c.broken) return ['fix', t.broken];
  if (!c.ok) return ['fix', t.needCheck];
  if (cards.some(o => o !== c && !o.done && o.item === c.item)) return ['fix', t.dup];
  if (!c.blob) return ['', t.working];
  if (c.problem) return ['ready', t.failed];
  return ['ready', t.ready];
}
const readyCards = () => cards.filter(c => !c.done && !c.sending && stateOf(c)[0] === 'ready');

function picker(c) {
  const box = el('div', 'pick'), inp = el('input'), ul = el('ul');
  inp.type = 'text'; inp.placeholder = t.noItemHint; inp.setAttribute('aria-label', t.noItem); ul.hidden = true;
  const choose = i => { c.item = i; c.sharedBy = 0; c.ok = false; draw(); pump(); review([c]); };
  inp.oninput = () => {
    const found = search(inp.value, false).slice(0, 8);
    ul.replaceChildren(...found.map(i => { const li = el('li'), b = el('button', '', `${i.code}  ${i.name}`); b.dir = 'auto'; b.onclick = () => choose(i); li.append(b); return li; }));
    ul.hidden = !found.length; c.node.classList.toggle('open', !!found.length);
  };
  inp.onkeydown = e => {
    if (e.key !== 'Enter') return;
    const exact = byCode.get(inp.value.trim().toUpperCase());
    if (exact && exact.length === 1) choose(exact[0]);
  };
  if (c.sharedBy) { inp.value = c.file.name.replace(/\.[^.]+$/, ''); inp.onfocus = inp.oninput; }
  box.append(inp, ul);
  return box;
}
function drawCard(c) {
  const [cls, text] = stateOf(c), sig = [cls, text, c.item && c.item.id, lang, !!c.url, !!c.small].join('|');
  if (c.node && c.sig === sig) return c.node;
  const n = c.node && c.node.contains(document.activeElement) && c.sig && c.sig.split('|')[2] === sig.split('|')[2] && document.activeElement.tagName === 'INPUT' ? null : el('article', 'card ' + cls);
  if (!n) return c.node;                                  // someone is typing in this card
  const pic = el('div', 'pic');
  if (c.broken) pic.textContent = t.broken;
  else { const im = el('img'); im.src = c.url; im.alt = ''; im.onload = () => { if (Math.max(im.naturalWidth, im.naturalHeight) < 250 && !c.small) { c.small = true; drawCards(); } }; im.onerror = () => { if (!c.broken) { c.broken = true; drawCards(); } }; pic.append(im); }
  const body = el('div', 'body');
  if (c.item) { const nm = el('div', 'name', c.item.name); nm.dir = 'auto'; body.append(el('div', 'code', c.item.code), nm); }
  else body.append(picker(c));
  if (c.site) { const w = el('div', 'site', t.siteSays + (c.site.price ? ' (' + t.sitePrice(c.site.price) + ')' : '')), nm = el('div', '', c.site.name); nm.dir = 'auto'; w.append(nm); body.append(w); }
  const f = el('div', 'file', c.pasted ? t.pasted : c.file.name); f.dir = 'auto'; f.title = f.textContent;
  body.append(f);
  if (c.small && !c.done) body.append(el('div', 'small', t.small));
  body.append(el('div', 'state', text));
  if (c.item && !c.ok && !c.item.has && !c.done && !c.broken) { const y = el('button', 'same', t.check); y.onclick = () => review(cards.filter(o => o === c)); body.append(y); }
  n.append(pic, body);
  if (!c.done && !c.sending) { const x = el('button', 'x', '×'); x.title = t.remove; x.setAttribute('aria-label', t.remove); x.disabled = busy; x.onclick = () => { dropCards(o => o !== c); draw(); }; n.append(x); }
  if (c.node && c.node.isConnected) c.node.replaceWith(n);
  c.node = n; c.sig = sig;
  return n;
}
function drawCards() {
  const tray = $('tray');
  if (!cards.length) {
    const e = el('div', 'empty'), ol = el('ol');
    for (const k of ['e1', 'e2', 'e3']) ol.append(el('li', '', t[k]));
    const more = el('button', 'text', t.eMore); more.onclick = () => tab('help');
    e.append(el('strong', '', t.eHead), ol, more); tray.replaceChildren(e);
  } else {
    const nodes = cards.map(drawCard);
    if (nodes.length !== tray.children.length || nodes.some((n, i) => tray.children[i] !== n)) tray.replaceChildren(...nodes);
  }
  const s = cards.map(c => stateOf(c)[0]), n = k => s.filter(x => x === k).length;
  $('bar').hidden = !cards.length;
  $('sum').textContent = t.sum(n('ready'), n('fix'), n('skip'), n('done'));
  $('send').textContent = t.send(n('ready')); $('send').disabled = busy || !n('ready') || preparing > 0;
  $('clear').disabled = busy;
}

/* ---------- the shelf list ---------- */
function search(q, missingOnly) {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean), code = q.trim().toUpperCase();
  const r = items.filter(i => !(missingOnly && i.has) && words.every(w => i.key.includes(w)));
  return code ? r.sort((a, b) => (b.code === code) - (a.code === code) || b.code.startsWith(code) - a.code.startsWith(code)) : r;
}
let rowsShown = 200, rowsFor = '', siteLoading = false;
function row(i) {
  const li = el('li'), b = el('button'), nm = el('span', '', i.name);
  nm.dir = 'auto'; nm.title = i.name;
  const line = el('span', 'line');
  if (i.has) { line.append(el('span', 'has', t.has)); b.disabled = true; }
  line.append(nm);
  if (!i.has && siteFor(i)) line.append(el('span', 'qty web', t.onSite));
  if (i.stock > 0) line.append(el('span', 'qty', t.qty(+i.stock.toFixed(2))));
  if (!i.active) line.append(el('span', 'qty', t.off));
  b.append(el('b', '', i.code), line);
  b.setAttribute('aria-pressed', target === i);
  b.onclick = () => setTarget(target === i ? null : i);
  li.append(b); return li;
}
function drawRows() {
  const q = $('q').value.trim(), all = search(q, $('only').checked), ul = $('rows'), key = q + '|' + $('only').checked;
  if (key !== rowsFor) { rowsFor = key; rowsShown = 200; ul.scrollTop = 0; }
  if (target) rowsShown = Math.max(rowsShown, all.indexOf(target) + 100);
  const size = {}; if (!q) for (const i of all) size[groupOf(i)] = (size[groupOf(i)] || 0) + 1;
  const out = []; let at = -1;
  if (siteLoading && !q) { const w = el('li', 'note wait-line', t.siteWait); w.prepend(el('span', 'spin')); out.push(w); }
  for (const i of all.slice(0, rowsShown)) {
    const g = groupOf(i);
    if (!q && g !== at) { at = g; out.push(el('li', 'group', `${hasStock ? t['g' + g] : g < 2 ? t.gSite : t.gRest} (${size[g]})`)); }
    out.push(row(i));
  }
  if (!all.length) out.push(el('li', 'note', t.none));
  ul.replaceChildren(...out);
  ul.dataset.left = Math.max(0, all.length - rowsShown);
}
$('rows').onscroll = () => { const u = $('rows'); if (+u.dataset.left && u.scrollTop + u.clientHeight > u.scrollHeight - 900) { rowsShown += 300; drawRows(); } };
const showTarget = () => { const b = $('rows').querySelector('[aria-pressed=true]'); if (b) b.scrollIntoView({ block: 'nearest' }); };
function setTarget(i) {
  target = i; drawRows(); drawDrop();
  $('look').hidden = !i; $('finds').replaceChildren();
  if (!i) { web(false); return; }
  $('words').value = i.name.replace(/["()]+/g, ' ').replace(/\s+/g, ' ').trim();
  showFinds(!siteFor(i) && site.size ? t.notOnSite : '');
  if (webOn) web(true);
}

function drawDrop() {
  $('drop').classList.toggle('target', !!target);
  $('dropTitle').textContent = target ? t.targetTitle(target.code) : t.dropTitle;
  $('dropText').textContent = target ? target.name + '\n' + (webOn ? (clipState === 'denied' ? t.googlePaste : t.googleTip) + (clipState === 'prompt' ? '\n' + t.googleAsk : '') : t.targetText) : t.dropText;
  $('dropText').style.whiteSpace = 'pre-line'; $('took').textContent = webOn && tookFor ? t.took(tookFor) : '';
  const n = siteLeft().length; $('fromSite').hidden = !!target || !n; $('fromSite').textContent = t.fromSite(n);
  $('pickFolder').hidden = !!target; $('untarget').hidden = !target;
}
function drawTop() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t.title;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t[e.dataset.t];
  $('lang').textContent = t.lang; $('who').textContent = who ? t.who(who) : ''; $('q').placeholder = t.search; $('q').setAttribute('aria-label', t.search); $('q2').placeholder = t.search; $('q2').setAttribute('aria-label', t.search); $('ver').textContent = version ? t.ver(version) : '';
  const on = items;
  $('count').innerHTML = on.length ? t.count(on.filter(i => i.has).length, on.length) : '';
}
function draw() { drawTop(); drawRows(); drawDrop(); drawCards(); }

/* ---------- pictures from the company website and from a search ---------- */
// The website uses our item codes, but a few codes belong to another product there, so a person always checks.
async function loadSite() {
  if (!hasShop) return;
  const put = list => { site = new Map(list); order(); draw(); if (target) showTarget(); };
  try { const o = JSON.parse(store.get('site2') || '{}'); if (o.list && o.list.length) { put(o.list); if (o.at > Date.now() - 86400000) return; } } catch { }
  const m = new Map(); siteLoading = !site.size; drawRows();
  try {
    for (let page = 1; page <= 40; page++) {
      const list = await call('shop', { page });
      if (!Array.isArray(list) || !list.length) break;
      for (const p of list) {
        const code = String(p.sku || '').trim().toUpperCase(), pics = (p.images || []).filter(i => i.src).slice(0, 5).map(i => [i.src, i.thumbnail || i.src]);
        if (!code || !pics.length || !byCode.has(code)) continue;
        const d = el('textarea'); d.innerHTML = String(p.name).replace(/</g, '&lt;');
        m.set(code, { name: d.value, price: p.prices ? Number(p.prices.price) / 10 ** (p.prices.currency_minor_unit || 0) : 0, pics });
      }
    }
  } catch { siteLoading = false; drawRows(); return; }      // no website, no problem: everything else still works
  siteLoading = false; store.set('site2', JSON.stringify({ at: Date.now(), list: [...m] })); store.set('site', ''); put(m);
}
const siteFor = i => (byCode.get(i.code) || []).length === 1 ? site.get(i.code) : null;
const siteLeft = () => items.filter(i => !i.has && siteFor(i) && !rejected.has(i.code) && !cards.some(c => c.item === i));
const samePrice = (i, s) => i.price > 0 && s.price > 0 && Math.abs(i.price - s.price) <= 0.25 * Math.max(i.price, s.price);
const toFile = async url => { const b = await call('fetch', { url }); return new File([b], decodeURIComponent(url.split(/[?#]/)[0].split('/').pop() || 'picture').slice(0, 120), { type: b.type }); };
function addCard(item, file, more) {
  const c = { id: nextId++, file, url: URL.createObjectURL(file), item, sharedBy: 0, ok: false, ...more };
  cards.push(c); return c;
}
/* ---------- is this the right picture? ----------
   A picture put on one item, or brought from the website, counts only after a person says yes here.
   Closing the box without an answer keeps the picture waiting; it cannot be uploaded like that. */
let reviewing = false;
const rejected = new Set((() => { try { return JSON.parse(store.get('siteNo') || '[]'); } catch { return []; } })());
async function review(list) {
  if (reviewing) return 0;
  reviewing = true; let yes = 0;
  const d = $('sure');
  for (const [n, c] of list.entries()) {
    if (!cards.includes(c) || !c.item || c.item.has || c.broken) continue;
    const i = c.item, im = el('img'); im.alt = ''; im.src = c.url;
    try { await im.decode(); } catch { c.broken = true; drawCards(); continue; }
    $('sureCount').textContent = list.length > 1 ? t.isItOf(n + 1, list.length) : '';
    $('surePic').replaceChildren(im); $('sureCode').textContent = i.code; $('sureName').textContent = i.name;
    const warn = [];
    if (c.site) {
      $('sureSite').replaceChildren(t.siteSays + (c.site.price ? ' (' + t.sitePrice(c.site.price) + ')' : '')); const nm = el('div', '', c.site.name); nm.dir = 'auto'; $('sureSite').append(nm);
      if (c.check) warn.push(t.checkSite);
    } else $('sureSite').replaceChildren();
    if (Math.max(im.naturalWidth, im.naturalHeight) < 250) warn.push(t.small);
    $('sureWarn').replaceChildren(...warn.map(w => el('p', '', w)));
    d.returnValue = ''; $('sureYes').disabled = true; d.showModal(); $('surePic').focus();
    const wait = setTimeout(() => { $('sureYes').disabled = false; }, 700);     // a double click must not answer by accident
    const a = await new Promise(done => { d.onclose = () => done(d.returnValue); });
    clearTimeout(wait);
    if (a === 'yes') { c.ok = true; yes++; dropCards(o => o === c || o.item !== i || o.done); }       // the newest choice for an item wins
    else if (a === 'no') { if (c.site) { rejected.add(i.code); store.set('siteNo', JSON.stringify([...rejected])); } dropCards(o => o !== c); }
    drawCards(); pump();
    if (!a) break;
  }
  reviewing = false; draw();
  return yes;
}
$('sureYes').onclick = () => $('sure').close('yes'); $('sureNo').onclick = () => $('sure').close('no');
// only a yes moves on to the next item
async function confirmFor(i, c) {
  if (!await review([c])) return;
  if (webOn) { tookFor = i.code; next(i); } else if (c.site) next(i); else setTarget(null);
}
let fetching = false;
$('fromSite').onclick = async () => {
  if (fetching || busy) return;
  fetching = true; $('fromSite').disabled = true; $('fromSite').textContent = t.siteLoading; notice();
  if (cards.length && cards.every(c => c.done)) dropCards(() => false);
  const got = [];
  for (const i of siteLeft().slice(0, 20)) {
    const s = siteFor(i);
    try { got.push(addCard(i, await toFile(s.pics[0][0]), { site: s, check: !samePrice(i, s) })); drawCards(); pump(); } catch (e) { if (e.code === 'closed') break; site.delete(i.code); }
  }
  fetching = false; $('fromSite').disabled = false; draw(); pump();
  review(got);
};
function showFinds(text) {
  const i = target, s = i && siteFor(i), tiles = (s ? s.pics : []).map(([url, small]) => {
    const b = el('button'); b.type = 'button'; b.title = s.name;
    b.append(el('span', 'spin'), el('span', 'tag', t.siteTag)); b.onclick = () => take({ url, site: s }, b);
    return { b, url, small };
  });
  $('finds').replaceChildren(...tiles.map(x => x.b), ...(text ? [el('p', '', text)] : []));
  // one after the other, and no longer than the item stays chosen
  (async () => {
    for (const x of tiles) {
      if (!x.b.isConnected) return;
      try {
        const u = URL.createObjectURL(await call('fetch', { url: x.small }).catch(e => { if (x.small === x.url) throw e; return call('fetch', { url: x.url }); }));
        const im = el('img'); im.alt = ''; im.src = u; await im.decode(); URL.revokeObjectURL(u);
        x.b.querySelector('.spin').replaceWith(im);
      } catch { x.b.remove(); }
    }
  })();
}
async function take(f, b) {
  const i = target; if (!i || fetching) return;
  fetching = true; b.disabled = true; b.style.opacity = .4;
  try {
    const c = addCard(i, await toFile(f.url), { site: f.site, check: !samePrice(i, f.site) });
    fetching = false; b.disabled = false; b.style.opacity = ''; notice(); draw(); pump();
    confirmFor(i, c); return;
  } catch (e) { if (e.code === 'closed') gate(t.closedTitle, explain(e)); else { notice(explain(e)); b.remove(); } }
  fetching = false; draw(); pump();
}
// the next item in the list that still needs a picture
function next(from) {
  const l = search($('q').value, true).filter(i => i === from || !cards.some(c => c.item === i)), k = l.indexOf(from), n = l[k + 1] || null;
  setTarget(n);
  if (n) showTarget();
}
$('skip').onclick = () => { if (target) next(target); };
// Google Images inside this window. Google's own page is shown in a frame that cannot reach this one;
// the browser does not let a picture be dragged out of it, so the person copies it there and this window takes it.
let webOn = false, webFor = '';
function web(on) {
  webOn = on && !!target; if (!webOn) tookFor = '';
  $('web').hidden = !webOn; $('viewAdd').classList.toggle('web', webOn); drawDrop();
  const q = webOn ? $('words').value.trim().slice(0, 200) : '';
  if (q === webFor) return;
  webFor = q;
  // a fresh frame each time, so the frame's history never mixes with this window's
  const f = el('iframe'); f.id = 'frame'; f.title = t.google; f.referrerPolicy = 'no-referrer';
  f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
  f.src = q ? 'https://www.google.com/search?igu=1&udm=2&q=' + encodeURIComponent(q) : 'about:blank';
  if (q) { const off = () => { if (f.isConnected) $('web').classList.remove('loading'); }; $('web').classList.add('loading'); f.onload = off; setTimeout(off, 6000); }
  $('frame').replaceWith(f);
}

// While Google is open here, a picture copied from a web page goes to the chosen item by itself.
// Anything else on the clipboard (text, a screenshot, a file) is left alone.
let clipState = '', clipLast = '', tookAt = -1e9, tookFor = '', watching = 0;
async function copiedPicture() {
  const [c] = await navigator.clipboard.read();
  if (!c || !c.types.includes('image/png') || !c.types.includes('text/html')) return null;
  const html = await (await c.getType('text/html')).text(); if (!/<img\b/i.test(html)) return null;
  const png = await c.getType('image/png');
  return { png, sig: html + '|' + png.size };
}
async function watchClipboard() {
  const me = ++watching;
  if (!navigator.clipboard || !navigator.clipboard.read) { clipState = 'denied'; drawDrop(); return; }
  try { clipState = (await navigator.permissions.query({ name: 'clipboard-read' })).state; } catch { clipState = 'prompt'; }
  drawDrop();
  try { const c = await copiedPicture(); clipLast = c ? c.sig : ''; clipState = 'granted'; }     // what was copied before is not for this item
  catch (e) { if (e.name === 'NotAllowedError' && document.hasFocus()) { clipState = 'denied'; drawDrop(); return; } clipState = 'granted'; }
  drawDrop();
  while (webOn && me === watching) {
    await new Promise(r => setTimeout(r, 700));
    if (!webOn || me !== watching || !document.hasFocus() || document.querySelector('dialog[open]')) continue;
    let c; try { c = await copiedPicture(); } catch { continue; }
    if (!c) { clipLast = ''; continue; }
    if (c.sig === clipLast) continue;
    clipLast = c.sig;
    if (!webOn || !target || busy || fetching || performance.now() - lastPaste < 2500) continue;   // already taken with Ctrl+V
    tookAt = performance.now();
    addFiles([new File([c.png], 'picture.png', { type: 'image/png' })], true);
  }
}
$('look').onsubmit = e => {
  e.preventDefault(); if (!$('words').value.trim()) return;
  if (cards.length && cards.every(c => c.done)) { dropCards(() => false); drawCards(); }   // room for Google
  notice(); web(true); watchClipboard();
};
$('googleClose').onclick = () => web(false);
// Google's own search box and tabs are cut off (the words are typed above). The link brings them back, for when Google asks something there.
$('googleTop').onclick = () => { const all = $('web').classList.toggle('all'); $('googleTop').dataset.t = all ? 'googleCut' : 'googleTop'; $('googleTop').textContent = t[$('googleTop').dataset.t]; };
$('googleOut').onclick = () => { const q = $('words').value.trim(); if (q) call('google', { q }).catch(e => notice(explain(e))); };
// After a click inside Google the keyboard belongs to it. Coming back over the box takes it back, so Ctrl+V lands here.
$('drop').onpointerenter = () => { if (document.activeElement === $('frame')) $('frame').blur(); };

/* ---------- who added what ---------- */
async function drawWho() {
  const goal = (text, a, b) => { const d = el('div', 'goal', text), p = el('progress'); p.max = b || 1; p.value = a; d.append(p); return d; };
  const st = items.filter(i => i.stock > 0);
  $('bars').replaceChildren(...(hasStock ? [goal(t.goalStock(st.filter(i => i.has).length, st.length), st.filter(i => i.has).length, st.length)] : []), goal(t.goalAll(items.filter(i => i.has).length, items.length), items.filter(i => i.has).length, items.length));
  await loadPeople();
  $('whoRows').replaceChildren(...people.map(p => { const r = el('tr'), n = el('td', '', p.name); n.dir = 'auto'; r.append(n, el('td', '', p.week), el('td', '', p.total)); return r; }));
}

/* ---------- questions ---------- */
function ask(title, text, yes, list) {
  $('askTitle').textContent = title; $('askText').textContent = text; $('askYes').textContent = yes;
  $('askList').replaceChildren(...(list || []).map(c => {
    const d = el('div', 'one'), im = el('img'), nm = el('span', '', c.item.name); im.src = c.url; im.alt = ''; nm.dir = 'auto';
    d.append(im, el('b', '', c.item.code), nm); return d;
  }));
  $('askList').hidden = $('askTickRow').hidden = !list; $('askTick').checked = false; $('askYes').disabled = !!list;
  const d = $('ask'); d.classList.toggle('wide', !!list); d.returnValue = ''; d.showModal(); $('askNo').focus(); $('askList').scrollTop = 0;
  return new Promise(r => { d.onclose = () => { $('askList').replaceChildren(); r(d.returnValue === 'yes'); }; });
}
$('askTick').onchange = () => { $('askYes').disabled = !$('askTick').checked; };
$('askYes').onclick = () => $('ask').close('yes');
$('askNo').onclick = () => $('ask').close('');
const plainName = p => p.replace(/ \([^()]*\)$/, '').trim();
async function loadPeople() {
  const m = new Map();
  try { for (const [p, total, week] of (await call('people')).people) { const n = plainName(p), o = m.get(n) || { name: n, total: 0, week: 0 }; o.total += total; o.week += week; m.set(n, o); } } catch { }
  people = [...m.values()].sort((a, b) => b.total - a.total);
}
let news = [];
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
function newsParts(list, title) {
  return list.flatMap(([v, text]) => { const ul = el('ul'); for (const x of text[lang]) { const li = el('li'); li.append(guideText(x)); ul.append(li); } return [el(title, '', t.newsTitle(v)), ul]; });
}
// after an update: what changed since this computer's last version, once
function showNews() { if (!news.length) return; $('newsText').replaceChildren(...newsParts(news, 'h2')); news = []; $('newsBox').showModal(); }
$('newsOk').onclick = () => $('newsBox').close();
function setWho(n) { who = n; store.set('who', n); $('nameBox').close(); drawTop(); showNews(); }
function askName() {
  const last = store.get('who'), names = [...new Set([last, ...people.map(p => p.name)])].filter(n => n && !n.includes('\\'));
  $('names').replaceChildren(...names.map(n => { const b = el('button', n === last ? 'last' : '', n); b.type = 'button'; b.dir = 'auto'; b.onclick = () => setWho(n); return b; }));
  $('names').hidden = !names.length; $('newName').hidden = !names.length;
  $('name').value = ''; if (!$('nameBox').open) $('nameBox').showModal();
  (names.length ? $('names').firstChild : $('name')).focus();
}
$('nameForm').onsubmit = e => {
  e.preventDefault();
  const v = $('name').value.trim().replace(/\s+/g, ' ').replace(/[()\\]/g, ''); if (!v) { $('name').focus(); return; }
  setWho((people.find(p => p.name.toLowerCase() === v.toLowerCase()) || { name: v }).name);
};
$('nameBox').oncancel = e => { if (!who) e.preventDefault(); };

/* ---------- upload and remove ---------- */
$('send').onclick = async () => {
  if (!who) { askName(); return; }
  const list = readyCards();
  web(false);
  if (!list.length || busy || !await ask(t.askTitle(list.length), t.askText, t.askYes, list)) return;
  busy = true; notice(); let ok = 0, stop = null;
  $('prog').hidden = false; $('prog').max = list.length; $('prog').value = 0;
  for (const c of list) {
    c.sending = true; c.problem = null; drawCards();
    try {
      await call('add', { item: c.item.id, code: c.item.code, file: c.pasted ? 'pasted' : c.file.name, who }, c.blob);
      c.done = true; c.item.has = true; c.blob = null; ok++;
    } catch (e) {
      c.problem = e.code; stop = e;
      if (e.code === 'has_picture') { c.item.has = true; stop = null; }
      else if (e.code === 'bad_picture') { c.broken = true; stop = null; }
    }
    c.sending = false; $('prog').value++;
    drawCards();
    if (stop) break;
  }
  busy = false; $('prog').hidden = true; draw();
  if (stop && stop.code === 'closed') gate(t.closedTitle, explain(stop));
  else notice([ok && t.sent(ok), stop && explain(stop)].filter(Boolean).join(' '), !stop);
};
let added = [], shown = 60;
async function loadDone() {
  $('doneTray').replaceChildren(el('div', 'empty', t.loadingText));
  try { added = (await call('recent')).recent.map(([id, age, by]) => ({ item: byId.get(id) || { id, code: '', name: '', key: '' }, age, by })); }
  catch (e) { $('doneTray').replaceChildren(el('div', 'empty', explain(e))); return; }
  drawDone();
}
const seen = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { seen.unobserve(e.target); showPicture(e.target); } });
async function showPicture(box) {
  try {
    const u = URL.createObjectURL(await call('picture', { item: box.dataset.id })), im = el('img');
    im.alt = ''; im.onload = () => URL.revokeObjectURL(u); im.src = u; box.replaceChildren(im);
  } catch { box.textContent = '—'; }
}
async function takeOff(a, node, swap) {
  const i = a.item;
  if (!who) { askName(); return; }
  if (!await ask(swap ? t.swapTitle(i.code) : t.offTitle(i.code), swap ? t.swapText : t.offText, swap ? t.swap : t.offYes)) return;
  for (const b of node.querySelectorAll('button')) b.disabled = true;
  try {
    await call('remove', { item: i.id, who });
    i.has = false; added = added.filter(x => x !== a);
    dropCards(c => c.item !== i);                         // the old picture must not be offered again
    if (swap) { tab('add'); $('q').value = i.code; draw(); setTarget(i); } else { drawDone(); draw(); }
    pump();
  } catch (e) {
    for (const b of node.querySelectorAll('button')) b.disabled = false;
    let m = node.querySelector('.state'); if (!m) { m = el('div', 'state'); node.querySelector('.pair').before(m); }
    m.textContent = explain(e); node.classList.add('fix');
  }
}
function drawDone() {
  const tray = $('doneTray'), words = $('q2').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = added.filter(a => words.every(w => a.item.key.includes(w) || a.by.toLowerCase().includes(w)));
  if (!list.length) { tray.replaceChildren(el('div', 'empty', added.length ? t.none : t.doneNone)); return; }
  tray.replaceChildren(...list.slice(0, shown).map(a => {
    const i = a.item, n = el('article', 'card'), pic = el('div', 'pic'), body = el('div', 'body'), nm = el('div', 'name', i.name), two = el('div', 'pair'), sw = el('button', '', t.swap), off = el('button', '', t.takeOff);
    pic.dataset.id = i.id; pic.append(el('span', 'spin')); nm.dir = 'auto';
    const b = el('div', 'file', t.by('\u2068' + a.by.replace(/ \([^()]*\)$/, '') + '\u2069') + (lang === 'ar' ? '، ' : ', ') + t.ago(a.age)); b.title = a.by;
    sw.onclick = () => takeOff(a, n, true); off.onclick = () => takeOff(a, n, false);
    two.append(sw, off); body.append(el('div', 'code', i.code), nm, b, two); n.append(pic, body); seen.observe(pic); return n;
  }));
  if (list.length > shown) { const m = el('button', 'more', t.showMore(list.length - shown)); m.onclick = () => { shown += 60; drawDone(); }; tray.append(m); }
}
// The guide lives in guide.js. {name} in it is the label of a real button, so the guide always shows the words on the screen.
function guideText(text) {
  const out = document.createDocumentFragment();
  for (const part of text.split(/(\{\w+\}|\*[^*]+\*)/)) {
    if (part[0] === '{') { const v = t[part.slice(1, -1)]; out.append(el('span', 'key', (typeof v === 'function' ? v('') : v).replace(/\s*\(\)/, ''))); }
    else if (part[0] === '*') out.append(el('b', '', part.slice(1, -1)));
    else out.append(part);
  }
  return out;
}
function drawHelp() {
  const g = GUIDE[lang], nav = $('helpNav'), body = $('helpBody');
  nav.replaceChildren(); body.replaceChildren();
  for (const [title, ...blocks] of g) {
    const sec = el('section'), h = el('h2', '', title), go = el('button', 'text', title);
    go.onclick = () => sec.scrollIntoView({ block: 'start' }); nav.append(go); sec.append(h);
    for (const b of blocks) {
      if (typeof b === 'string') { const p = el('p'); p.append(guideText(b)); sec.append(p); continue; }
      const list = el(b.steps ? 'ol' : b.table ? 'table' : 'ul');
      for (const x of b.steps || b.list || b.table) {
        if (b.table) { const r = el('tr'); for (const c of x) { const d = el('td'); d.append(guideText(c)); r.append(d); } list.append(r); }
        else { const li = el('li'); li.append(guideText(x)); list.append(li); }
      }
      sec.append(list);
    }
    body.append(sec);
  }
  const sec = el('section'), go = el('button', 'text', t.newsAll); go.onclick = () => sec.scrollIntoView({ block: 'start' });
  nav.append(go); sec.append(el('h2', '', t.newsAll), ...newsParts(NEWS, 'h3')); body.append(sec);
  $('viewHelp').querySelector('.help-view').scrollTop = 0;
}
function tab(name) {
  for (const [v, b] of [['Add', 'add'], ['Done', 'done'], ['Who', 'who'], ['Help', 'help']]) { $('view' + v).hidden = b !== name; const x = $('tab' + v); if (x) x.setAttribute('aria-selected', b === name); }
  if (name === 'done') { shown = 60; $('q2').value = ''; loadDone(); }
  if (name === 'who') drawWho();
  if (name === 'help') drawHelp();
}

/* ---------- wiring ---------- */
$('tabAdd').onclick = () => tab('add'); $('tabDone').onclick = () => tab('done'); $('tabWho').onclick = () => tab('who');
$('lang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; t = T[lang]; store.set('lang', lang); notice(); draw(); if (!$('viewDone').hidden) drawDone(); if (!$('viewWho').hidden) drawWho(); if (!$('viewHelp').hidden) drawHelp(); if (target) setTarget(target); };
$('q2').oninput = () => { shown = 60; drawDone(); };
addEventListener('focus', refresh);
$('who').onclick = askName; $('help').onclick = () => tab('help'); $('repo').onclick = () => call('repo').catch(() => { }); $('helpBack').onclick = () => tab('add');
$('alertClose').onclick = () => notice(); $('gateRetry').onclick = load; $('untarget').onclick = () => setTarget(null);
$('q').oninput = drawRows; $('only').onchange = drawRows;
$('pickFiles').onclick = () => $('files').click(); $('pickFolder').onclick = () => $('folder').click();
for (const id of ['files', 'folder']) $(id).onchange = e => { if (e.target.files.length) addFiles(e.target.files); e.target.value = ''; };
$('clear').onclick = () => { dropCards(() => false); notice(); draw(); };
let over = 0, lastPaste = 0;
addEventListener('dragover', e => { e.preventDefault(); $('drop').classList.add('over'); clearTimeout(over); over = setTimeout(() => $('drop').classList.remove('over'), 200); });
addEventListener('drop', async e => {
  e.preventDefault(); $('drop').classList.remove('over');
  if (busy || !$('gate').hidden) return;
  tab('add');
  const roots = [...e.dataTransfer.items].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean), plain = [...e.dataTransfer.files];
  const im = new DOMParser().parseFromString(e.dataTransfer.getData('text/html'), 'text/html').querySelector('img'), u = im ? im.getAttribute('src') || '' : '';
  if (u && !fetching) {                                    // dragged from a web page
    const i = target; fetching = true; $('drop').classList.add('wait'); notice();
    try {
      const inline = /^data:(image\/(?:png|jpeg|webp|gif));base64,/i.exec(u);
      if (inline) addFiles([new File([Uint8Array.from(atob(u.slice(inline[0].length)), c => c.charCodeAt(0))], 'picture', { type: inline[1] })], true);
      else if (/^https?:/i.test(u)) { const f = await toFile(u); if (target !== i) setTarget(i); addFiles([f], true); }   // for the item it was dropped on
      else notice(t.noFiles);
    } catch (x) { if (plain.length) addFiles(plain, true); else notice(explain(x)); }
    fetching = false; $('drop').classList.remove('wait');
    return;
  }
  if (!roots.length && !plain.length) { notice(t.noFiles); return; }
  if (!roots.some(r => r.isDirectory)) { addFiles(plain); return; }
  const out = [];
  const walk = async en => {
    if (en.isFile) { out.push(await new Promise((a, b) => en.file(a, b))); return; }
    const rd = en.createReader(); for (;;) { const part = await new Promise((a, b) => rd.readEntries(a, b)); if (!part.length) break; for (const p of part) await walk(p); }
  };
  try { for (const r of roots) await walk(r); } catch { }
  addFiles(out);
});
addEventListener('paste', e => {
  const f = [...e.clipboardData.files].filter(f => f.type.startsWith('image/'));
  if (!f.length || busy || !$('gate').hidden || document.querySelector('dialog[open]')) return;
  e.preventDefault();
  if (e.timeStamp - lastPaste < 1500 || e.timeStamp - tookAt < 4000) return;              // a double Ctrl+V must not put the same picture on the next item
  lastPaste = e.timeStamp; tab('add'); addFiles(f.slice(0, 1), true);
});
addEventListener('beforeunload', e => { if (busy) e.preventDefault(); });
addEventListener('pagehide', () => { fetch('/api/bye', { method: 'POST', headers: { 'X-Token': token }, keepalive: true }).catch(() => { }); });
setInterval(() => call('ping').catch(e => { if (e.code === 'closed' && !busy) gate(t.closedTitle, t.err.closed); }), 20000);
drawTop(); load();
