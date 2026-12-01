// Set the production measurement IDs here to enable vendor delivery.
const trackingConfig = {
  ga4Id: "",
  metaPixelId: "",
};

const debugTracking = new URLSearchParams(location.search).get("debug_tracking") === "1";
window.dataLayer = window.dataLayer || [];

function loadScript(source) {
  const script = document.createElement("script");
  script.async = true;
  script.src = source;
  document.head.append(script);
}

if (trackingConfig.ga4Id) {
  window.gtag ||= function () {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", trackingConfig.ga4Id);
  loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(trackingConfig.ga4Id));
}

if (trackingConfig.metaPixelId) {
  if (!window.fbq) {
    const pixel = function (...args) {
      if (pixel.callMethod) pixel.callMethod(...args);
      else pixel.queue.push(args);
    };
    pixel.queue = [];
    pixel.push = pixel;
    pixel.loaded = true;
    pixel.version = "2.0";
    window.fbq = window._fbq = pixel;
    loadScript("https://connect.facebook.net/en_US/fbevents.js");
  }
  window.fbq("init", trackingConfig.metaPixelId);
  window.fbq("track", "PageView");
}

function track(event, params) {
  window.dataLayer.push({ event, ...params });
  window.gtag?.("event", event, params);
  window.fbq?.("trackCustom", event, params);
  if (debugTracking) console.info("[Shiny Garage]", event, params);
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-event]");
  if (!link) return;
  const { branch, serviceName, placement } = link.dataset;
  const params = { branch };
  if (serviceName) params.service_name = serviceName;
  if (placement) params.placement = placement;
  track(link.dataset.event, params);
});

let selectedBranch;
let highlightedCard;
let highlightTimer;
for (const route of document.querySelectorAll(".routes a")) {
  route.addEventListener("click", () => {
    const card = document.querySelector(route.hash);
    selectedBranch = card.id.slice("card-".length);
    track("hero_service_select", { service_group: route.dataset.group });
    clearTimeout(highlightTimer);
    highlightedCard?.classList.remove("highlight");
    highlightedCard = card;
    card.classList.add("highlight");
    card.focus({ preventScroll: true });
    highlightTimer = setTimeout(() => card.classList.remove("highlight"), 1800);
  });
}

const hero = document.querySelector(".hero");
const sticky = document.querySelector(".sticky");
new IntersectionObserver(([entry]) => {
  sticky.hidden = entry.boundingClientRect.bottom > 0;
}).observe(hero);

const sheet = document.querySelector("dialog");
const choices = sheet.querySelectorAll(".choice");
for (const button of sticky.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    const calling = button.dataset.action === "call";
    sheet.querySelector("h2").textContent = calling ? "اختار الفرع للاتصال" : "اختار الفرع للحجز على واتساب";
    for (const choice of choices) {
      choice.classList.toggle("selected", choice.dataset.choice === selectedBranch);
      const call = choice.querySelector('[data-event="phone_click"]');
      call.hidden = !calling;
      call.dataset.placement = "sticky_bar";
      choice.querySelector(".sheet-chat").hidden = calling;
    }
    sheet.showModal();
    (sheet.querySelector(".selected a:not([hidden])") || sheet.querySelector("a:not([hidden])")).focus();
  });
}
sheet.querySelector(".close").addEventListener("click", () => sheet.close());
sheet.addEventListener("click", (event) => {
  if (event.target.closest("a")) sheet.close();
  if (event.target !== sheet) return;
  const bounds = sheet.getBoundingClientRect();
  if (
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom
  )
    sheet.close();
});
matchMedia("(min-width: 721px)").addEventListener("change", ({ matches }) => {
  if (matches && sheet.open) sheet.close();
});

const zoom = document.querySelector(".zoom");
zoom.addEventListener("click", () => {
  const active = document.querySelector(".hood").classList.toggle("zoomed");
  zoom.setAttribute("aria-pressed", String(active));
});

for (const frame of document.querySelectorAll(".comparison")) {
  const range = frame.querySelector("input");
  const modes = frame.closest(".case").querySelectorAll(".modes button");
  function update() {
    frame.style.setProperty("--split", range.value + "%");
    frame.classList.toggle("endpoint", range.value === "0" || range.value === "100");
    range.setAttribute("aria-valuetext", range.value + "٪ من صورة قبل الخدمة");
    for (const mode of modes) mode.setAttribute("aria-pressed", String(mode.dataset.value === range.value));
  }
  range.addEventListener("input", update);
  for (const mode of modes) {
    mode.addEventListener("click", () => {
      range.value = mode.dataset.value;
      update();
    });
  }
  update();
}
