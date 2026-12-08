"use strict";

const settings = window.experimentSettings;
const copy = window.experimentCopy;
const byId = (id) => document.getElementById(id);
const numberFormat = new Intl.NumberFormat("he-IL");
const paddedNumber = new Intl.NumberFormat("he-IL", { minimumIntegerDigits: 2 });
const percentFormat = new Intl.NumberFormat("he-IL", { style: "percent" });

function renderCopy() {
  document.querySelectorAll("[data-copy]").forEach((element) => {
    element.textContent = copy[element.dataset.copy];
  });
  document.querySelectorAll("[data-copy-label]").forEach((element) => {
    element.setAttribute("aria-label", copy[element.dataset.copyLabel]);
  });
}

function startCountdown() {
  const start = new Date(settings.startAt);
  const hour = 60 * 60 * 1000;
  const end = start.getTime() + 24 * hour;
  const clock = byId("clock");
  const label = byId("countdown-label");

  if (!Number.isFinite(end)) {
    clock.hidden = true;
    label.textContent = copy.countdown.unknown;
    return;
  }

  const daysCell = byId("days");
  const hoursCell = byId("hours");
  const minutesCell = byId("minutes");
  const secondsCell = byId("seconds");
  let displayedSeconds;
  let phase;

  function renderCountdown() {
    const now = Date.now();
    const nextPhase = now < start ? "before" : now < end ? "during" : "after";
    if (nextPhase !== phase) {
      phase = nextPhase;
      label.textContent = copy.countdown[phase];
      clock.hidden = phase === "after";
    }
    if (phase === "after") return;

    const deadline = phase === "before" ? start.getTime() : end;
    const remainingSeconds = Math.ceil((deadline - now) / 1000);
    if (remainingSeconds === displayedSeconds) return;
    displayedSeconds = remainingSeconds;
    daysCell.textContent = numberFormat.format(Math.floor(remainingSeconds / 86400));
    hoursCell.textContent = paddedNumber.format(Math.floor(remainingSeconds / 3600) % 24);
    minutesCell.textContent = paddedNumber.format(Math.floor(remainingSeconds / 60) % 60);
    secondsCell.textContent = paddedNumber.format(remainingSeconds % 60);
  }

  renderCountdown();
  if (phase !== "after") {
    const timer = window.setInterval(() => {
      renderCountdown();
      if (phase === "after") window.clearInterval(timer);
    }, 200);
  }
}

function participantCount(value) {
  return Number.isSafeInteger(value) && value > 0 ? value : 0;
}

function renderTeams() {
  const crack = participantCount(settings.participants.crack);
  const whole = participantCount(settings.participants.whole);
  const total = crack + whole;
  byId("data-note").hidden = !settings.participants.sample;

  if (total === 0) {
    byId("team-numbers").hidden = true;
    byId("split-bar").hidden = true;
    byId("empty-teams").hidden = false;
    return;
  }

  byId("crack-count").textContent = numberFormat.format(crack);
  byId("whole-count").textContent = numberFormat.format(whole);
  byId("team-counts").hidden = false;

  const crackPercent = Math.round(100 * crack / total);
  byId("crack-percent").textContent = percentFormat.format(crackPercent / 100);
  byId("whole-percent").textContent = percentFormat.format((100 - crackPercent) / 100);
  byId("crack-bar").style.inlineSize = `${100 * crack / total}%`;
}

function enableWhatsAppLink(id, value, message) {
  if (!value) return;

  let url;
  try {
    url = new URL(value);
  } catch {
    return;
  }
  const whatsappHosts = ["wa.me", "api.whatsapp.com", "chat.whatsapp.com", "www.whatsapp.com", "whatsapp.com"];
  if (url.protocol !== "https:" || !whatsappHosts.includes(url.hostname)) return;
  if (message) url.searchParams.set("text", message);

  const link = byId(id);
  link.href = url.href;
  link.removeAttribute("aria-disabled");
  link.querySelector(".link-status").hidden = true;
}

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
  ];
  const images = (window.floatingItems ?? []).filter((item) => typeof item?.src === "string" && item.src.trim());
  const slots = images.length ? images.slice(0, layouts.length) : Array(3).fill(null);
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
      ...layouts[index],
      slot,
      sizeCm: Number.isFinite(sizeCm) && sizeCm > 0 ? sizeCm : item ? 10 : 5,
    };
    slot.style.zIndex = Number.isSafeInteger(depth) ? String(depth) : "0";

    if (item) {
      const image = document.createElement("img");
      floater.image = image;
      image.alt = copy.itemLabels[item.label] ?? "";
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
  setPaused(reduceMotion.matches);
  reduceMotion.addEventListener("change", (event) => setPaused(event.matches));
}

renderCopy();
startCountdown();
renderTeams();
enableWhatsAppLink("join-link", settings.links.join, copy.joinMessage);
enableWhatsAppLink("updates-link", settings.links.updates);
renderFloatingItems();
