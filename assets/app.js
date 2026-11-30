const gallery = document.querySelector("dialog");
const photo = gallery.querySelector(".gallery-image");
const title = gallery.querySelector("h2");
const counter = gallery.querySelector("output");
let files = [];
let current = 0;

function showPhoto(index) {
  current = (index + files.length) % files.length;
  photo.src = files[current];
  photo.alt = title.textContent + "، صورة " + (current + 1);
  counter.textContent = (current + 1) + " / " + files.length;
}

document.querySelectorAll(".project").forEach(link => {
  link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !gallery.showModal) return;
    event.preventDefault();
    files = link.dataset.images.split(" ");
    title.textContent = link.closest("article").querySelector("h3").textContent;
    showPhoto(0);
    gallery.showModal();
  });
});

gallery.querySelectorAll("[data-step]").forEach(button => {
  button.addEventListener("click", () => showPhoto(current + Number(button.dataset.step)));
});

gallery.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") showPhoto(current + 1);
  if (event.key === "ArrowRight") showPhoto(current - 1);
});

gallery.addEventListener("click", event => {
  if (event.target === gallery) {
    const box = gallery.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) gallery.close();
  }
});

let touchStart;
photo.addEventListener("touchstart", event => { touchStart = event.changedTouches[0].clientX; }, { passive: true });
photo.addEventListener("touchend", event => {
  const distance = event.changedTouches[0].clientX - touchStart;
  if (Math.abs(distance) > 50) showPhoto(current + Math.sign(distance));
}, { passive: true });