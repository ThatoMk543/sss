/* ============================================================
   SOLOMZI NDLOVU — PORTFOLIO SCRIPT
   To add your own artwork or reels, edit the ARTWORKS and REELS
   arrays below. Filenames are relative to this folder — drop
   the image/video files alongside index.html and point to them
   by filename, no other code needs to change.
   ============================================================ */

/* ---------- 1. YOUR ARTWORK ---------- */
/* category: "shoes" or "clothing" */
const ARTWORKS = [
  { src: "shoe-01.jpeg",     category: "shoes",    title: "BMW M4 AF1",                  medium: "Acrylic on leather" },
  { src: "shoe-02.jpeg",     category: "shoes",    title: "Supreme x LV Custom Vans",    medium: "Paint marker on canvas" },
  { src: "clothing-01.jpeg", category: "clothing", title: "Backline Denim",              medium: "Fabric paint on denim" },
  { src: "shoe-03.jpeg",     category: "shoes",    title: "Trunks Custom Jordan 1",       medium: "Acrylic on leather" },
  { src: "clothing-02.jpeg", category: "clothing", title: "Portrait Bomber",             medium: "Fabric paint on nylon" },
  { src: "shoe-04.jpeg",     category: "shoes",    title: "Broke x Custom Vans",          medium: "Acrylic on canvas" },
];

/* ---------- 2. YOUR REELS / VIDEOS ---------- */
/* url: a YouTube/Vimeo link, or a local file alongside this page */
const REELS = [
  { thumb: "reel-01-thumb.jpeg", url: "reel-01.mp4", title: "Painting the Broke x Vans", length: "0:55" },
  { thumb: "reel-02-thumb.jpeg", url: "reel-02.mp4", title: "Sketch to jacket, start to finish", length: "1:04" },
];

/* ---------- helpers ---------- */
function placeholderImage(label, tone) {
  const bg = tone === "cobalt" ? "#3357E8" : "#1e1e1e";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='750'>
    <rect width='100%' height='100%' fill='${bg}'/>
    <text x='50%' y='48%' fill='#F5F3EC' font-family='monospace' font-size='20' text-anchor='middle'>ADD IMAGE</text>
    <text x='50%' y='56%' fill='#9c9c96' font-family='monospace' font-size='14' text-anchor='middle'>${label}</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function placeholderThumb(label) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='400'>
    <rect width='100%' height='100%' fill='#1e1e1e'/>
    <text x='50%' y='50%' fill='#9c9c96' font-family='monospace' font-size='16' text-anchor='middle'>${label}</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

/* ---------- shared scroll-reveal observer ----------
   Any element with class "reveal" fades/draws in the moment it
   enters the viewport. Cards created later (gallery/reels) are
   simply handed to observeReveal() as they're built. */
const io = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in");
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

function observeReveal(el) { io.observe(el); }
document.querySelectorAll(".reveal").forEach(observeReveal);

/* ---------- fine-pointer only micro-interactions ---------- */
const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* subtle 3D tilt on hover, cards only, desktop only */
function attachTilt(el) {
  if (!hasFinePointer) return;
  const strength = 8; // max degrees
  el.addEventListener("mousemove", e => {
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `translateY(0) perspective(800px) rotateX(${(-py * strength).toFixed(2)}deg) rotateY(${(px * strength).toFixed(2)}deg)`;
  });
  el.addEventListener("mouseleave", () => { el.style.transform = ""; });
}

/* buttons drift a few px toward the cursor, snap back on leave */
function attachMagnetic(el) {
  if (!hasFinePointer) return;
  el.addEventListener("mousemove", e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.25;
    const y = (e.clientY - r.top - r.height / 2) * 0.5;
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  });
  el.addEventListener("mouseleave", () => { el.style.transform = ""; });
}
document.querySelectorAll("[data-magnetic]").forEach(attachMagnetic);

/* ---------- 3. render gallery ---------- */
const galleryGrid = document.getElementById("galleryGrid");

function renderGallery(filter = "all") {
  galleryGrid.innerHTML = "";
  ARTWORKS
    .filter(a => filter === "all" || a.category === filter)
    .forEach((a, i) => {
      const card = document.createElement("div");
      card.className = "art-card";
      card.style.transitionDelay = `${Math.min(i * 0.06, 0.3)}s`;
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `View ${a.title}`);
      card.innerHTML = `
        <img src="${a.src}" alt="${a.title}" loading="lazy"
             onerror="this.onerror=null; this.src='${placeholderImage(a.src, "cobalt")}';">
        <div class="art-card__caption">
          <h4>${a.title}</h4>
          <span>${a.medium}</span>
        </div>`;
      const open = () => openLightbox(card.querySelector("img").src, `${a.title} — ${a.medium}`);
      card.addEventListener("click", open);
      card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
      attachTilt(card);
      galleryGrid.appendChild(card);
      observeReveal(card);
    });
}
renderGallery();

/* filter buttons */
document.querySelectorAll(".filter").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => {
      b.classList.remove("active");
      b.setAttribute("aria-pressed", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-pressed", "true");
    renderGallery(btn.dataset.filter);
  });
});

/* ---------- 4. render reels ---------- */
const reelsGrid = document.getElementById("reelsGrid");
REELS.forEach((r, i) => {
  const card = document.createElement("div");
  card.className = "reel-card";
  card.style.transitionDelay = `${Math.min(i * 0.08, 0.3)}s`;
  card.setAttribute("tabindex", "0");
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Play ${r.title}`);
  card.innerHTML = `
    <img src="${r.thumb}" alt="${r.title}" loading="lazy"
         onerror="this.onerror=null; this.src='${placeholderThumb(r.title)}';">
    <div class="reel-card__play"><span>▶</span></div>
    <div class="reel-card__meta">${r.title} · ${r.length}</div>`;
  const open = () => window.open(r.url, "_blank");
  card.addEventListener("click", open);
  card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  attachTilt(card);
  reelsGrid.appendChild(card);
  observeReveal(card);
});

/* ---------- 5. lightbox ---------- */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");
let lastFocused = null;

function openLightbox(src, caption) {
  lastFocused = document.activeElement;
  lightboxImg.src = src;
  lightboxCaption.textContent = caption;
  lightbox.classList.add("open");
  lightboxClose.focus();
}
function closeLightbox() {
  lightbox.classList.remove("open");
  if (lastFocused) lastFocused.focus();
}
lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && lightbox.classList.contains("open")) closeLightbox(); });

/* ---------- 6. scroll cue click ---------- */
document.getElementById("scrollCue").addEventListener("click", () => {
  document.getElementById("about").scrollIntoView({ behavior: "smooth" });
});

/* ---------- 7. mobile nav: slide-in panel + scrim + scroll lock ---------- */
const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");
const navScrim = document.getElementById("navScrim");

function setMenu(open) {
  burger.setAttribute("aria-expanded", String(open));
  navLinks.classList.toggle("open", open);
  navScrim.classList.toggle("open", open);
  document.body.classList.toggle("no-scroll", open);
}
burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
navScrim.addEventListener("click", () => setMenu(false));
navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

/* ---------- 8. nav gains a solid background once you scroll ---------- */
const navEl = document.getElementById("nav");
window.addEventListener("scroll", () => {
  navEl.classList.toggle("nav--scrolled", window.scrollY > 24);
}, { passive: true });

/* ---------- 9. footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();