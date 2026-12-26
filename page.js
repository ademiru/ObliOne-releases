/* Language, theme, the station's switches, the window's views, the newest release. */
const TR = {
  news: "Sohbeti kenar çubuğundan sürükleyip ekranı böl, ajanın ne kadar düşüneceğini tek sürüklemeyle ayarla, istasyon robotunun getirdiği karttan cevap ver.",
  guide: "Rehberi oku →",
  title: "ObliOne: her ajana bir oda",
  "nav.app": "Uygulama", "nav.what": "Neler yapar", "nav.docs": "Belgeler", "nav.rel": "Sürümler", "nav.get": "İndir", theme: "Gece ya da gündüz",
  h1: "Her ajana bir oda.",
  lead: "Claude Code, Codex ve omp tek bir Windows penceresinde yan yana çalışır. Boşta kalan uyur, belleğini geri verir. İşi biten gelip sana haber verir.",
  get: "Windows için indir", needs: "Windows 10 veya 11, 64 bit. Yönetici izni gerekmez.",
  scene: "Kesiti görünen piksel uzay istasyonu: altı oda, her birinde çalışan bir ajan",
  hint: "Bir odaya tıkla, ajanı uyusun. Bellek değeri tek bir omp ajanında ölçtüğümüz rakam: yaklaşık 255 MB. Uyuduğunda tamamı geri gelir.",
  "win.h": "Aynı istasyon, pencere hâliyle.", "win.p": "Solda projelerin, ortada konuşma, sağda değişen dosyalar. Bu bir çizim değil, uygulamanın kendisi.",
  "v.work": "Konuşma ve plan", "v.work.d": "Ajan ilerledikçe her adım", "v.changes": "Değişiklikler", "v.changes.d": "Yerinde oku, commit'le, push'la", "v.processes": "Süreçler", "v.processes.d": "Portlar, bellek ve durdurma düğmesi", "v.palette": "Her yerde ara", "v.palette.d": "Proje, sekme ya da ajan",
  "six.h": "İstasyonda bir gün.", "six.p": "Ajanların tek yerde toplanınca elle yapmayı bırakacağın altı şey.",
  s1: "Kimse istemiyorsa ışıklar söner", "s1.d": "Uyuyan sohbeti ajanı başlatmadan oku. Yazmaya başladığında ajan kaldığı yerden devam eder.",
  s2: "Haber seni bulur", "s2.d": "ObliOne açıkken istasyon robotu kartı mesaj kutuna kadar getirir; oradan cevapla ya da onayla. Başka uygulamadayken köşede küçük bir kart, yazdığını hiç bölmez.",
  s3: "Projesiz de konuş", "s3.d": "Hızlı bir soru için klasör gerekmez. Sohbeti tek başına başlat, proje çıkınca seçersin.",
  s4: "İşi devret", "s4.d": "Bir planın hakkı bitince sıradaki ajan işi bütün konuşmasıyla devralır. Yedeklerini önceden sıraya koy.",
  s5: "Bitince push'la", "s5.d": "Düğmeyi aç ve kalk. Ajan işini bitirince ObliOne commit'ler ve push'lar.",
  s6: "Ajanın da kullandığı tarayıcı", "s6.d": "Geliştirme sunucun, onu yazan ajanın yanında açılır. Ajan sayfaya bakar, tıklar, yazar.",
  "key.h": "Ellerin yerinde kalsın.", "key.p": "Her şey Ctrl+Shift üstünde. Düz Ctrl terminalinin ve ajanlarının.",
  "end.h": "Ajanlarını taşı.", "end.p": "Kur, bir klasör aç, ne istediğini söyle. ObliOne bundan sonra kendini günceller.", "end.docs": "Önce belgeleri oku",
};
const CREW = [
  ["claude", "Claude Code", "Fixing the checkout", "Ödeme adımını düzeltiyor"], ["codex", "Codex", "Writing the tests", "Testleri yazıyor"], ["omp", "omp", "Reading server logs", "Sunucu günlüğünü okuyor"],
  ["browser", ["Browser", "Tarayıcı"], "Trying the page", "Sayfayı deniyor"], ["git", "Git", "Packing the changes", "Değişiklikleri paketliyor"], ["rest", "ObliChat", "Waiting for a topic", "Yeni konu bekliyor"],
];
const KEYS = [["Ctrl+Shift+O", "New omp tab", "Yeni omp sekmesi"], ["Ctrl+Shift+T", "New terminal", "Yeni terminal"], ["Ctrl+Shift+P", "Search everywhere", "Her yerde ara"], ["Ctrl+Shift+J", "Go to the agent waiting on you", "Seni bekleyen ajana git"], ["Ctrl+Shift+D", "Split to the right", "Sağa böl"], ["Ctrl+Shift+E", "Split downwards", "Aşağı böl"], ["Ctrl+Shift+B", "Browser beside the agent", "Ajanın yanında tarayıcı"], ["Ctrl+Shift+G", "Changes", "Değişiklikler"], ["Ctrl+Shift+K", "Push when it finishes", "Bitince push'la"], ["Ctrl+Shift+U", "Usage and limits", "Kullanım ve sınırlar"]];
const MB = 255;
const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const EN = {}; for (const el of $$("[data-t]")) EN[el.dataset.t] = el.textContent; for (const el of $$("[data-a]")) { const [a, k] = el.dataset.a.split(":"); EN[k] = el.getAttribute(a); }
const LANG = "oblione.site.lang"; let lang = store.get(LANG) ?? (navigator.language.startsWith("tr") ? "tr" : "en");
const awake = { claude: true, codex: true, omp: true, browser: true, git: true, rest: false };

let world; const doors = {};
const crew = $("#crew"); crew.innerHTML = CREW.map(([k, name]) => `<button data-k="${k}"><b><i></i><em>${name}</em></b><span></span></button>`).join("") + `<div class="ram"><div><label></label><output></output></div><p class="cells" aria-hidden="true">${"<u></u>".repeat(12)}</p></div>`;
function paintCrew() {
  const tr = lang === "tr"; for (const [k, name, en, t] of CREW) { const b = crew.querySelector(`[data-k=${k}]`); if (Array.isArray(name)) b.querySelector("em").textContent = name[+tr]; b.setAttribute("aria-pressed", awake[k]); b.lastElementChild.textContent = awake[k] ? (tr ? t : en) : tr ? "Uyuyor" : "Asleep"; doors[k]?.setAttribute("aria-label", b.innerText.replace("\n", ": ")); doors[k]?.setAttribute("aria-pressed", awake[k]); }
  const n = Object.values(awake).filter(Boolean).length; crew.querySelector("label").textContent = tr ? "Bellek" : "Memory"; crew.querySelector("output").textContent = (n * MB).toLocaleString(lang) + " MB"; crew.querySelectorAll("u").forEach((u, i) => u.classList.toggle("on", i < n * 2));
}
const flip = (k) => { awake[k] = !awake[k]; paintCrew(); world.redraw(); };
const hot = (k) => { world.hover(k); for (const b of crew.querySelectorAll("button")) b.classList.toggle("hot", b.dataset.k === k); };
const wire = (el, k) => { el.addEventListener("click", () => flip(k)); el.addEventListener("pointerenter", () => hot(k)); el.addEventListener("pointerleave", () => hot(null)); };
const stage = $("#station");
world = Pixel.station(stage.querySelector("canvas"), awake, (rooms) => { for (const r of rooms) { let d = doors[r.kind]; if (!d) { d = doors[r.kind] = document.createElement("button"); d.className = "door"; d.tabIndex = -1; wire(d, r.kind); stage.append(d); } d.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`; } });
for (const b of crew.querySelectorAll("button")) wire(b, b.dataset.k);
stage.addEventListener("click", (e) => { const r = world.rocket(), box = stage.getBoundingClientRect(); if (!r) return; const x = e.clientX - box.left, y = e.clientY - box.top; if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) world.launch(); });

let view = "work"; const paper = () => document.documentElement.dataset.theme === "paper";
function paintView() { const src = `img/${view}-${lang}-${paper() ? "paper" : "oled"}.webp`; const img = $("#shot"); if (!img.src.endsWith(src)) img.src = src; const tab = $(`[data-view=${view}]`); img.alt = `ObliOne: ${tab.innerText.replace("\n", ", ")}`; for (const b of $$("[data-view]")) b.setAttribute("aria-selected", b === tab); }
for (const b of $$("[data-view]")) b.addEventListener("click", () => { view = b.dataset.view; paintView(); });
$("#views").addEventListener("keydown", (e) => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return; const all = $$("[data-view]"); const next = all[(all.findIndex((b) => b.dataset.view === view) + step + all.length) % all.length]; next.focus(); next.click(); });

function paintLang() {
  const tr = lang === "tr"; document.documentElement.lang = lang; for (const el of $$("[data-t]")) el.textContent = tr ? TR[el.dataset.t] : EN[el.dataset.t]; for (const el of $$("[data-a]")) { const [a, k] = el.dataset.a.split(":"); el.setAttribute(a, tr ? TR[k] : EN[k]); }
  const b = $("#lang"); b.textContent = tr ? "English" : "Türkçe"; b.lang = tr ? "en" : "tr"; $("#keys").innerHTML = KEYS.map(([k, en, t]) => `<li><span>${tr ? t : en}</span><small>${k}</small></li>`).join(""); paintCrew(); paintView();
}
$("#lang").addEventListener("click", () => { lang = lang === "tr" ? "en" : "tr"; store.set(LANG, lang); paintLang(); });

function paintTheme() {
  const c = $("#theme canvas"), x = c.getContext("2d"); x.clearRect(0, 0, 9, 9); x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--fg");
  (paper() ? ["...aaa...", "..aaa....", ".aaa.....", ".aaa.....", ".aaa.....", ".aaaa...a", "..aaaaaa.", "...aaaa..", "........."] : ["....a....", ".a.....a.", "...aaa...", "..aaaaa..", "a.aaaaa.a", "..aaaaa..", "...aaa...", ".a.....a.", "....a...."]).forEach((r, j) => [...r].forEach((v, i) => v === "a" && x.fillRect(i, j, 1, 1)));
  $("meta[name=theme-color]").content = paper() ? "#ede7da" : "#18181c";
}
$("#theme").addEventListener("click", () => { const next = paper() ? "oled" : "paper"; document.documentElement.dataset.theme = next; store.set("oblione.site.theme", next); paintTheme(); paintView(); dispatchEvent(new Event("oblione:theme")); });
paintTheme(); paintLang();

// The newest version's number and size; the button works without it.
fetch("https://api.github.com/repos/ademiru/ObliOne-releases/releases/latest").then((r) => (r.ok ? r.json() : Promise.reject())).then((r) => { const exe = r.assets.find((a) => a.name === "ObliOne-setup.exe"); if (exe) for (const el of $$(".ver")) el.textContent = `${r.tag_name} · ${(exe.size / 1048576).toLocaleString(lang, { maximumFractionDigits: 1 })} MB`; }).catch(() => {});
