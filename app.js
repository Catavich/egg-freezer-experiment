"use strict";
const byId = id => document.getElementById(id);
const { ranking, crack, picks } = window.experimentSettings;
const items = new Map(window.floatingItems.map(item => [item.label, item]));
const winners = ranking.filter(id => crack.includes(id));
const pool = ranking.filter(id => !crack.includes(id));
const chosen = new Map(picks);
const claimed = new Set(chosen.values());
const remaining = pool.filter(id => !claimed.has(id));

// Reject duplicate awards, unknown objects and skipped turns before displaying the board.
if (new Set(ranking).size !== ranking.length || items.size !== ranking.length ||
    winners.length !== crack.length || winners.length > pool.length ||
    ranking.some(id => !items.has(id) || !window.itemCopy[id]) ||
    picks.length !== claimed.size ||
    picks.some(([deposit, prize], i) => deposit !== winners[i] || !pool.includes(prize))) {
  throw new Error("Invalid prize configuration");
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

const viewer = byId("viewer");
const viewport = byId("viewport");
const enlarge = byId("enlarge");
function setZoom(active) {
  const text = active ? "הקטנת התמונה" : "הגדלת התמונה";
  enlarge.classList.toggle("large", active);
  enlarge.setAttribute("aria-pressed", String(active));
  enlarge.setAttribute("aria-label", text);
  byId("scale").textContent = text;
  viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
  viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
}
function showDetail(src, title, description, note = "") {
  byId("detail-image").src = src;
  byId("detail-image").alt = title;
  byId("detail-name").textContent = title;
  byId("description").textContent = description;
  byId("size").textContent = note;
  viewer.showModal();
  viewer.scrollTop = 0;
  setZoom(false);
}
enlarge.onclick = byId("scale").onclick = () => setZoom(!enlarge.classList.contains("large"));
byId("close").onclick = () => viewer.close();
viewer.onclick = event => {
  if (event.target !== viewer) return;
  const {left, right, top, bottom} = viewer.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) viewer.close();
};
document.querySelectorAll(".photo").forEach(button => {
  const image = button.querySelector("img");
  button.onclick = () => showDetail(image.src, button.nextElementSibling.textContent,
    image.alt + ". אחרי 24 שעות במקפיא נראו סדקים בכל שלוש הביצים.");
});

function itemButton(id, style) {
  const {src, sizeCm, illustration} = items.get(id);
  const [title, description] = window.itemCopy[id];
  const button = element("button", style);
  button.dataset.id = id;
  button.setAttribute("aria-haspopup", "dialog");
  const image = element("img", "thumb");
  image.alt = "";
  image.loading = "lazy";
  image.src = src;
  button.append(image, element("span", "name", title));
  if (illustration && style === "card") button.append(element("small", "placeholder", "איור"));
  const note = illustration ? "איור להמחשה בלבד" :
    "גודל משוער בצד הארוך · " + sizeCm + " ס״מ";
  button.onclick = () => showDetail(src, title, description, note);
  return button;
}

function renderBoard() {
  byId("votes").textContent = winners.length + " בחרו ב״תיסדק״ ו־" + pool.length + " בחרו ב״תישאר שלמה״.";
  byId("progress").textContent = "נבחרו " + picks.length + " מתוך " + winners.length;
  byId("remaining").textContent = remaining.length === 1 ? "פרס אחרון" : remaining.length + " זמינים";
  const turn = byId("turn");
  byId("available").append(...remaining.map(id => itemButton(id, "card")));
  if (picks.length < winners.length) {
    const next = winners[picks.length];
    turn.append(element("span", "number", String(picks.length + 1)),
      element("strong", "", "עכשיו בתור"), itemButton(next, "mini"));
    const link = element("a", "", "לסדר הבחירה ←");
    link.href = "#queue";
    turn.append(link);
  } else if (remaining.length) {
    turn.textContent = "כל המנצחים בחרו פרס.";
    byId("remaining").textContent = "נותרו במאגר " + remaining.length;
    byId("pool-hint").textContent = "אלה הפרסים שלא נבחרו. לחצו על חפץ להגדלה ולתיאור.";
  } else {
    turn.textContent = "החלוקה הסתיימה. כל הפרסים נבחרו!";
    byId("pool-hint").textContent = "את כל הפרסים אפשר לראות לצד החפצים הזוכים בסדר הבחירה.";
  }
  winners.forEach((id, index) => {
    const prize = chosen.get(id);
    const current = index === picks.length;
    const row = element("li", "row" + (current ? " current" : ""));
    if (current) row.setAttribute("aria-current", "step");
    row.append(element("span", "number", String(index+1)), itemButton(id, "mini"),
      prize ? itemButton(prize, "mini picked") : element("span", "waiting", current ? "עכשיו בתור" : "טרם נבחר"));
    byId("winners").append(row);
  });
}
function syncView() {
  const queue = location.hash === "#queue";
  document.querySelector(".board").classList.toggle("show-queue", queue);
  document.querySelectorAll(".switch a").forEach(link => {
    link.setAttribute("aria-current", String(queue === (link.hash === "#queue")));
  });
}
renderBoard();
syncView();
window.addEventListener("hashchange", () => {
  syncView();
  if (["#pool", "#queue"].includes(location.hash)) {
    const target = matchMedia("(max-width: 860px)").matches ? document.querySelector(".board") : document.querySelector(location.hash);
    target.scrollIntoView();
  }
});

byId("gallery").addEventListener("toggle", () => {
  if (byId("gallery").open && !byId("float-layer").childElementCount) renderFloatingItems();
});

function renderFloatingItems() {
  const layer = byId("float-layer");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const layouts = [
    { x: .89, y: .12, vx: 24, vy: -14, angle: -.14, spin: .25 },
    { x: .65, y: .36, vx: -22, vy: 17, angle: .17, spin: -.29 },
    { x: .47, y: .135, vx: 20, vy: 15, angle: -.12, spin: .33 },
    { x: .29, y: .36, vx: -19, vy: -19, angle: .17, spin: -.32 },
    { x: .12, y: .135, vx: -21, vy: 13, angle: -.2, spin: .23 },
    { x: .78, y: .56, vx: 21, vy: -16, angle: .12, spin: -.26 },
    { x: .5, y: .72, vx: -17, vy: 20, angle: -.09, spin: .28 },
    { x: .21, y: .63, vx: 15, vy: 18, angle: .14, spin: -.22 },
    { x: .8, y: .81, vx: -20, vy: 12, angle: -.11, spin: .31 },
    { x: .37, y: .51, vx: 18, vy: -19, angle: .16, spin: -.27 },
    { x: .18, y: .88, vx: 17, vy: -15, angle: .1, spin: .22 },
    { x: .65, y: .92, vx: -16, vy: -14, angle: -.12, spin: -.2 },
    { x: .36, y: .78, vx: 14, vy: 18, angle: .15, spin: .25 },
    { x: .66, y: .17, vx: -19, vy: 16, angle: -.11, spin: -.18 },
    { x: .53, y: .43, vx: 17, vy: -15, angle: .08, spin: -.24 },
    { x: .1, y: .49, vx: 18, vy: -12, angle: .05, spin: -.20 },
    { x: .89, y: .72, vx: -14, vy: -17, angle: .09, spin: .21 },
    { x: .32, y: .22, vx: 16, vy: 12, angle: -.08, spin: .19 },
    { x: .1, y: .31, vx: 14, vy: 12, angle: .08, spin: -.18 },
    { x: .46, y: .91, vx: -17, vy: -14, angle: -.12, spin: .23 },
    { x: .58, y: .57, vx: 18, vy: -19, angle: .15, spin: -.22 },
    { x: .76, y: .29, vx: -16, vy: 17, angle: -.09, spin: .19 },
    { x: .26, y: .82, vx: 17, vy: -14, angle: .09, spin: .21 },
    { x: .91, y: .47, vx: -17, vy: 14, angle: -.14, spin: .22 },
    { x: .39, y: .66, vx: 19, vy: -16, angle: .09, spin: -.21 },
    { x: .35, y: .08, vx: -14, vy: 18, angle: .15, spin: .29 },
    { x: .09, y: .74, vx: 16, vy: -13, angle: -.19, spin: -.24 },
    { x: .64, y: .49, vx: 15, vy: -17, angle: .12, spin: .2 },
    { x: .26, y: .54, vx: -16, vy: 15, angle: -.13, spin: -.18 },
    { x: .72, y: .68, vx: -16, vy: 12, angle: -.13, spin: .25 },
    { x: .58, y: .26, vx: 17, vy: 14, angle: .15, spin: -.20 },
    { x: .39, y: .83, vx: -18, vy: 17, angle: -.09, spin: .19 },
  ];
  const images = (window.floatingItems ?? []).filter((item) => typeof item?.src === "string" && item.src.trim());
  const slots = images.filter(item => !item.illustration);
  let width = 0;
  let height = 0;
  let frame = null;
  let previousTime;

  const floaters = slots.map((item, index) => {
    const slot = document.createElement("div");
    slot.className = "float-slot";
    const sizeCm = item?.sizeCm;
    const depth = item?.depth;
    const floater = {
      ...layouts[index % layouts.length],
      slot,
      sizeCm: Number.isFinite(sizeCm) && sizeCm > 0 ? sizeCm : item ? 10 : 5,
    };
    slot.style.zIndex = Number.isSafeInteger(depth) ? String(depth) : "0";

    if (item) {
      const image = document.createElement("img");
      floater.image = image;
      image.alt = window.itemCopy[item.label][0];
      image.decoding = "async";
      image.loading = "lazy";
      image.addEventListener("load", resizeArena, { once: true });
      image.addEventListener("error", () => slot.remove(), { once: true });
      image.src = item.src;
      slot.append(image);
    } else {
      slot.classList.add("float-placeholder");
    }
    layer.append(slot);
    return floater;
  });
  // Keep the same display scale for sets whose largest item is under 24 cm.
  const scaleReferenceCm = Math.max(24, ...floaters.map((item) => item.sizeCm));

  function resizeArena() {
    const nextWidth = layer.clientWidth;
    const nextHeight = layer.clientHeight;
    if (!nextWidth || !nextHeight) return;

    // Use a shared display scale to preserve the estimated size ratios.
    const mobile = window.matchMedia("(max-width: 780px)").matches;
    const sizeLimit = Math.min(nextWidth * (mobile ? .72 : .42), nextHeight * .55);
    const pixelsPerCm = Math.min((96 / 2.54) * Math.min(.61, nextWidth / (mobile ? 780 : 1280)), sizeLimit / scaleReferenceCm);
    for (const item of floaters) {
      item.x *= width ? nextWidth / width : nextWidth;
      item.y *= height ? nextHeight / height : nextHeight;
      const ratio = item.image?.naturalWidth / item.image?.naturalHeight || 1;
      const length = item.sizeCm * pixelsPerCm;
      item.width = length * Math.min(1, ratio);
      item.height = length * Math.min(1, 1 / ratio);
      item.slot.style.width = `${item.width}px`;
      item.slot.style.height = `${item.height}px`;
    }
    width = nextWidth;
    height = nextHeight;
    floaters.forEach(placeItem);
  }

  function placeItem(item) {
    const cosine = Math.abs(Math.cos(item.angle));
    const sine = Math.abs(Math.sin(item.angle));
    const halfWidth = (item.width * cosine + item.height * sine) / 2;
    const halfHeight = (item.width * sine + item.height * cosine) / 2;
    // Reflect at the bounds of the rotated image, so it stays inside the arena.
    if (item.x <= halfWidth || item.x >= width - halfWidth) {
      item.vx = (item.x <= halfWidth ? 1 : -1) * Math.abs(item.vx);
      item.x = Math.max(halfWidth, Math.min(item.x, width - halfWidth));
    }
    if (item.y <= halfHeight || item.y >= height - halfHeight) {
      item.vy = (item.y <= halfHeight ? 1 : -1) * Math.abs(item.vy);
      item.y = Math.max(halfHeight, Math.min(item.y, height - halfHeight));
    }

    const left = item.x - item.width / 2;
    const top = item.y - item.height / 2;
    item.slot.style.transform = `translate3d(${left}px, ${top}px, 0) rotate(${item.angle}rad)`;
  }

  function animate(time) {
    const elapsed = previousTime === undefined ? 0 : Math.min((time - previousTime) / 1000, .05);
    previousTime = time;
    if (width && height) {
      for (const item of floaters) {
        item.x += item.vx * elapsed;
        item.y += item.vy * elapsed;
        item.angle = (item.angle + item.spin * elapsed) % (2 * Math.PI);
        placeItem(item);
      }
    }
    frame = window.requestAnimationFrame(animate);
  }

  function setPaused(paused) {
    if (paused && frame !== null) {
      window.cancelAnimationFrame(frame);
      frame = null;
      previousTime = undefined;
    } else if (!paused && frame === null) {
      frame = window.requestAnimationFrame(animate);
    }
  }

  resizeArena();
  new ResizeObserver(resizeArena).observe(layer);
  let visible = false;
  const update = () => setPaused(!visible || reduceMotion.matches || !byId("gallery").open);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(layer);
  reduceMotion.addEventListener("change", update);
  byId("gallery").addEventListener("toggle", update);
}
