const EMAIL = ""; // TODO: Ganti email di sini

// TODO: isi "url" dengan link live preview tiap project
const PROJECTS = [
  { title: "Group Guardian", cat: "Dev", year: 2026, img: "./assets/project-1.jpg", url: "", desc: "Bot moderasi grup: anti-spam, welcome message, dan command admin yang simpel." },
  { title: "Menu Flow Kit", cat: "Design", year: 2026, img: "./assets/project-2.jpg", url: "", desc: "Desain alur menu chat yang rapi, biar user baru langsung paham tanpa nanya." },
  { title: "Order Assistant", cat: "Dev", year: 2025, img: "./assets/project-3.jpg", url: "", desc: "Auto-reply untuk catat order, cek status, dan rekap harian buat online shop kecil." },
  { title: "oldestdream Identity", cat: "Design", year: 2025, img: "./assets/project-4.jpg", url: "", desc: "Eksplorasi visual identity dan gaya bahasa bot yang santai tapi konsisten." },
];

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const motion = !reduced && window.gsap && window.ScrollTrigger;
const media = (p) => `<div class="pan"><img src="${p.img}" alt="${p.title}" loading="lazy" onerror="this.remove()"></div>`;

$("#grid").innerHTML = PROJECTS.map((p, i) => `
  <button class="card" data-i="${i}">
    <div class="media">${media(p)}</div>
    <div class="info"><div><strong>${p.title}</strong><div class="mono muted">${p.cat} / ${p.year}</div></div><i data-lucide="arrow-up-right"></i></div>
  </button>`).join("");
window.lucide?.createIcons();
$("#year").textContent = new Date().getFullYear();

let lenis;
if (!reduced && window.Lenis) {
  lenis = new Lenis({ lerp: 0.09, anchors: true });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

// Active pill
function movePill(bar, el) {
  bar.querySelectorAll("a,button").forEach((x) => x.classList.toggle("active", x === el));
  const pill = bar.querySelector(".pill");
  pill.style.width = el ? el.offsetWidth + "px" : "0";
  if (el) pill.style.transform = `translateX(${el.offsetLeft}px)`;
}
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  let id = "";
  $$("#work,#about,#contact").forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.45) id = s.id; });
  if (scrollY >= max - 4) id = "contact";
  movePill($("#navLinks"), $(`#navLinks a[href="#${id}"]`));
}
addEventListener("scroll", onScroll, { passive: true });
const resetPills = () => { onScroll(); movePill($("#filters"), $("#filters .active")); };
addEventListener("resize", resetPills);
document.fonts.ready.then(resetPills);

// Filter
$("#filters").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  movePill($("#filters"), btn);
  $$(".card").forEach((c) => {
    c.hidden = btn.dataset.f !== "All" && PROJECTS[c.dataset.i].cat !== btn.dataset.f;
  });
  if (motion) {
    gsap.fromTo(".card:not([hidden])", { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.07, duration: 0.7, ease: "expo.out" });
    ScrollTrigger.refresh();
  }
});

// Modal
const modal = $("#modal");
let lastFocus, closeTimer;
$("#grid").addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) return;
  const p = PROJECTS[card.dataset.i];
  lastFocus = card;
  clearTimeout(closeTimer);
  $("#mMedia").innerHTML = media(p);
  $("#mMeta").textContent = `${p.cat} / ${p.year}`;
  $("#mTitle").textContent = p.title;
  $("#mDesc").textContent = p.desc;
  $("#mLink").hidden = !p.url;
  if (p.url) $("#mLink").href = p.url;
  modal.hidden = false;
  modal.offsetWidth; // reflow biar transisi jalan
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
  lenis?.stop();
  $("#cursor").classList.remove("view");
  $(".close").focus({ preventScroll: true });
});
function closeModal() {
  if (!modal.classList.contains("open")) return;
  modal.classList.remove("open");
  document.body.style.overflow = "";
  lenis?.start();
  lastFocus?.focus({ preventScroll: true });
  closeTimer = setTimeout(() => (modal.hidden = true), 600);
}
$$("[data-close]").forEach((el) => el.addEventListener("click", closeModal));
addEventListener("keydown", (e) => {
  if (!modal.classList.contains("open")) return;
  if (e.key === "Escape") closeModal();
  if (e.key === "Tab") { // fokus tetap di dalam modal
    const f = [...modal.querySelectorAll(".close, a:not([hidden])")];
    const next = (f.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + f.length) % f.length;
    e.preventDefault();
    f[next].focus();
  }
});

// Copy email + toast
let toastTimer;
function toast(msg) {
  $("#toast").textContent = msg;
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2200);
}
$("#copy").addEventListener("click", async () => {
  if (!EMAIL) return toast("Email belum tersedia, coba lewat sosmed ya.");
  try { await navigator.clipboard.writeText(EMAIL); toast("Email berhasil di-copy!"); }
  catch { toast("Gagal copy. Email: " + EMAIL); }
});

// Magnetic + cursor
if (fine && !reduced) {
  $$(".magnetic").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.2}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
    });
    el.addEventListener("mouseleave", () => (el.style.translate = "0 0"));
  });
  const cur = $("#cursor");
  let x = -100, y = -100, cx = x, cy = y;
  addEventListener("mousemove", (e) => {
    x = e.clientX; y = e.clientY;
    cur.classList.toggle("view", !!e.target.closest(".card"));
  });
  (function follow() {
    cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
    cur.style.transform = `translate3d(${cx}px,${cy}px,0) translate(-50%,-50%)`;
    requestAnimationFrame(follow);
  })();
}

// GSAP
if (motion) {
  gsap.registerPlugin(ScrollTrigger);
  lenis?.on("scroll", ScrollTrigger.update);
  gsap.from(".line>span", { yPercent: 110, duration: 1.2, stagger: 0.1, ease: "expo.out", delay: 0.1 });
  gsap.to(".hero-text", { y: -60, ease: "none", scrollTrigger: { trigger: "#top", start: "top top", end: "bottom top", scrub: true } });
  $$(".reveal").forEach((s) => gsap.from(s, {
    opacity: 0, y: 36, filter: "blur(8px)", duration: 1.1, ease: "expo.out", clearProps: "all",
    scrollTrigger: { trigger: s, start: "top 85%", once: true },
  }));
  $$(".card .pan").forEach((el) => gsap.fromTo(el, { yPercent: -5 }, {
    yPercent: 5, ease: "none", scrollTrigger: { trigger: el.closest(".card"), start: "top bottom", end: "bottom top", scrub: true },
  }));
}
onScroll();
