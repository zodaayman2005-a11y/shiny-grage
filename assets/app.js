// Set the business-owned Measurement ID and Pixel ID when supplied.
const measurement = { ga4: "", metaPixel: "" };
function loadScript(url) {
  const script = document.createElement("script");
  script.src = url;
  script.async = true;
  document.head.append(script);
}
window.dataLayer = window.dataLayer || [];
if (measurement.ga4) {
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", measurement.ga4);
  loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurement.ga4));
}
if (measurement.metaPixel) {
  if (!window.fbq) {
    const pixel = function () {
      if (pixel.callMethod) pixel.callMethod.apply(pixel, arguments);
      else pixel.queue.push(arguments);
    };
    pixel.queue = [];
    pixel.push = pixel;
    pixel.loaded = true;
    pixel.version = "2.0";
    window.fbq = window._fbq = pixel;
    loadScript("https://connect.facebook.net/en_US/fbevents.js");
  }
  window.fbq("init", measurement.metaPixel);
  window.fbq("track", "PageView");
}

let selectedBranch;
const chooser = document.querySelector("dialog");
const sticky = document.querySelector(".sticky");
const cards = document.querySelectorAll(".card");
function selectBranch(id) {
  selectedBranch = id;
  cards.forEach(card => card.classList.toggle("selected", card.id === id));
}
function track(link) {
  const { event, branch, service, placement, group } = link.dataset;
  const params = group ? { service_group: group } : { branch };
  if (service) Object.assign(params, { service_name: service, placement });
  if (typeof window.gtag === "function") window.gtag("event", event, params);
  else window.dataLayer.push({ event, ...params });
  if (typeof window.fbq === "function") window.fbq("trackCustom", event, params);
}
document.addEventListener("click", event => {
  const link = event.target.closest("a[data-event]");
  if (!link) return;
  track(link);
  if (link.dataset.branch) selectBranch(link.dataset.branch);
  if (chooser.open && chooser.contains(link)) chooser.close();
});
sticky.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const mode = button.dataset.action;
  chooser.dataset.mode = mode;
  if (selectedBranch) {
    const type = mode === "phone" ? "phone_click" : "whatsapp_click";
    chooser.querySelector('a[data-branch="' + selectedBranch + '"][data-event="' + type + '"]').click();
  } else chooser.showModal();
});
const directCard = Array.from(cards).find(card => "#" + card.id === location.hash);
if (directCard) selectBranch(directCard.id);
new IntersectionObserver(([entry]) => {
  sticky.hidden = entry.isIntersecting || entry.boundingClientRect.bottom > 0;
}).observe(document.querySelector(".hero"));