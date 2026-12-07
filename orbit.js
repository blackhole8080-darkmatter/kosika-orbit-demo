"use strict";

function periodYears(radiusAu) {
  return Math.sqrt(radiusAu ** 3);
}

if (typeof module !== "undefined") module.exports = { periodYears };

if (typeof document !== "undefined") {
  const radius = document.querySelector("#radius");
  const distance = document.querySelector("#distance");
  const period = document.querySelector("#period");
  const toggle = document.querySelector("#toggle");
  const canvas = document.querySelector("canvas");
  const context = canvas.getContext("2d");
  let running = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let previousTime;
  let angle = 0;

  function updateReadout() {
    distance.textContent = Number(radius.value).toFixed(2) + " AU";
    period.textContent = periodYears(Number(radius.value)).toFixed(3) + " years";
  }

  function draw(time) {
    const elapsed = previousTime === undefined ? 0 : Math.min(time - previousTime, 50);
    previousTime = time;
    const orbitAu = Number(radius.value);
    if (running) angle = (angle + elapsed * 2 * Math.PI / (4000 * periodYears(orbitAu))) % (2 * Math.PI);
    const width = Math.round(canvas.clientWidth * devicePixelRatio);
    const height = Math.round(canvas.clientHeight * devicePixelRatio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const centerX = width / 2;
    const centerY = height / 2;
    const scale = height * 0.42 / 4;

    function circle(x, y, size, color, filled) {
      context.beginPath();
      context.arc(x, y, size, 0, 2 * Math.PI);
      if (filled) {
        context.fillStyle = color;
        context.fill();
      } else {
        context.strokeStyle = color;
        context.stroke();
      }
    }

    context.clearRect(0, 0, width, height);
    for (let au = 1; au <= 4; au++) circle(centerX, centerY, au * scale, "#263c58", false);
    const track = orbitAu * scale;
    circle(centerX, centerY, track, "#5bcaba", false);
    circle(centerX, centerY, 8 * devicePixelRatio, "#ffcb79", true);
    circle(centerX + track * Math.cos(angle), centerY + track * Math.sin(angle), 5 * devicePixelRatio, "#90eee0", true);
    requestAnimationFrame(draw);
  }

  radius.addEventListener("input", updateReadout);
  toggle.textContent = running ? "Pause" : "Play";
  toggle.addEventListener("click", () => {
    running = !running;
    toggle.textContent = running ? "Pause" : "Play";
  });
  updateReadout();
  requestAnimationFrame(draw);
}
