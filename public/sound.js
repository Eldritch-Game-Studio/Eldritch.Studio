// The studio sting starts with the splash where the browser permits unmuted autoplay; otherwise the
// Sound button plays it on request and re-awakens the splash with it.
const button = document.querySelector(".sound-toggle");
const sting = document.querySelector(".studio-sting");
const splash = document.querySelectorAll(".emblem, .wordmark");

// The eye blinks on the sting's bell, 2.44 s in: a reptile's inner lids sweep in from both sides, meet at the slit
// pupil on the bell and part more slowly over a contracted pupil. Everything follows the audio position.
// Kraken's Keg's studio splash (StudioSplashBlink) uses the same timing and shape.
const BELL = 2.44, CLOSE = 0.1, HOLD = 0.05, OPEN = 0.34, RELAX = 1.1, CONTRACTED = 0.38;
const emblem = document.querySelector(".emblem");
const [eyeX, eyeY, eyeRadius] = emblem.dataset.eye.split(" ").map(Number);
const pupil = emblem.querySelector(".pupil");
const membrane = emblem.querySelector(".membrane");
const membraneEdge = emblem.querySelector(".membrane-edge");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

const closure = (time) => {
  const t = time - BELL;
  if (t <= -CLOSE || t >= HOLD + OPEN) return 0;
  if (t < 0) return (1 + t / CLOSE) ** 2;
  return 1 - smooth((t - HOLD) / OPEN);
};
const pupilWidth = (time) => {
  const t = time - BELL;
  return t < 0 ? 1 : CONTRACTED + (1 - CONTRACTED) * smooth((t - HOLD - OPEN) / RELAX);
};
const ellipse = (rx) =>
  `M${eyeX} ${eyeY - eyeRadius}A${rx} ${eyeRadius} 0 0 1 ${eyeX} ${eyeY + eyeRadius}A${rx} ${eyeRadius} 0 0 1 ${eyeX} ${eyeY - eyeRadius}Z`;

const drawEye = (time) => {
  const closed = closure(time);
  const opening = closed > 0 ? ellipse(Math.max(0.01, eyeRadius * (1 - closed))) : "";
  membrane.setAttribute("d", closed > 0 ? ellipse(eyeRadius) + opening : "");
  membraneEdge.setAttribute("d", opening);
  pupil.setAttribute("transform", `translate(${eyeX} 0) scale(${pupilWidth(time)} 1) translate(${-eyeX} 0)`);
};
const followSting = () => {
  if (sting.paused || calm.matches) return drawEye(0);
  drawEye(sting.currentTime);
  requestAnimationFrame(followSting);
};
sting.addEventListener("playing", followSting);

const setPlaying = (playing) => button.setAttribute("aria-pressed", String(playing));
const play = () => sting.play().then(() => setPlaying(true), () => setPlaying(false));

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
  play();
});
sting.addEventListener("ended", () => setPlaying(false));
button.hidden = false;
play();
