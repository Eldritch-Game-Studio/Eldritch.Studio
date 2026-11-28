// Browsers refuse unmuted autoplay, so the studio sting plays on request and re-awakens the splash with it.
const button = document.querySelector(".sound-toggle");
const sting = document.querySelector(".studio-sting");
const splash = document.querySelectorAll(".emblem, .wordmark");

const setPlaying = (playing) => button.setAttribute("aria-pressed", String(playing));

button.addEventListener("click", () => {
  if (!sting.paused) {
    sting.pause();
    sting.currentTime = 0;
    setPlaying(false);
    return;
  }
  sting.currentTime = 0;
  for (const element of splash) {
    element.style.animation = "none";
    void element.offsetWidth;
    element.style.animation = "";
  }
  sting.play().then(() => setPlaying(true), () => setPlaying(false));
});
sting.addEventListener("ended", () => setPlaying(false));
button.hidden = false;
