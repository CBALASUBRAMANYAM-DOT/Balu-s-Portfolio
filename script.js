const EMAIL = "chaguthuribalu123@gmail.com";
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== Full-screen opening with falling-letter name =====
let introTimer;
let intro = $("#intro");
if (!intro) { intro = document.createElement("div"); intro.id = "intro"; document.body.prepend(intro); }
const oldPhoto = intro.querySelector(".ava")?.getAttribute("src");

const introStyle = document.createElement("style");
introStyle.textContent = `
  @import url("https://fonts.googleapis.com/css2?family=Anton&display=swap");
  #intro{position:fixed;inset:0;z-index:100;display:block;overflow:hidden;background:radial-gradient(ellipse at 50% 35%,#4a0f18,#0d0709 70%);transition:opacity .8s,transform .8s,visibility .8s}
  #intro.gone{opacity:0;visibility:hidden;transform:scale(1.3)}
  #intro .bigword{position:absolute;top:6%;width:100%;text-align:center;font:400 min(23vw,52vh)/1.1 Anton,Impact,sans-serif;color:#e0222b;text-shadow:0 14px 0 #3d0408;animation:zoomWord 1.4s cubic-bezier(.2,.8,.2,1) both,glowWord 2.5s 1.4s ease-in-out infinite}
  #intro .ava{position:absolute;bottom:0;left:0;right:0;margin:auto;width:auto;height:min(88vh,100vw);max-width:100%;object-fit:contain;object-position:bottom;border:0;border-radius:0;box-shadow:none;filter:drop-shadow(0 0 40px #000);animation:riseMe 1.6s .2s cubic-bezier(.2,.9,.3,1) both}
  #intro .fullname{position:absolute;bottom:14%;width:100%;text-align:center;white-space:nowrap;font:400 min(8.4vw,110px)/1.1 Anton,Impact,sans-serif;color:#fff;text-shadow:0 6px 24px #000}
  #intro .fullname span{display:inline-block}
  #intro .role{position:absolute;bottom:9%;width:100%;text-align:center;color:#ff8a80;font-weight:600;letter-spacing:.2em;animation:fadeUp .8s 3.2s both}
  #intro #enter{position:absolute;bottom:2%;left:50%;translate:-50% 0;margin:0;animation:fadeUp .8s 3.6s both}
  @keyframes zoomWord{from{opacity:0;scale:3}}
  @keyframes glowWord{50%{filter:brightness(1.35) drop-shadow(0 0 30px #ff453a)}}
  @keyframes riseMe{from{opacity:0;translate:0 100%;scale:.7}}
  @keyframes fadeUp{from{opacity:0;transform:translateY(30px)}}`;
document.head.append(introStyle);

const closeIntro = () => {
  clearTimeout(introTimer);
  intro.classList.add("gone");
  const photo = $("#photo");
  if (!photo) return;
  photo.classList.remove("entered");
  void photo.offsetWidth;
  photo.classList.add("entered");
};

function playIntro() {
  clearTimeout(introTimer);
  const name = "C. BALASUBRAMANYAM";
  intro.innerHTML = `<div class="bigword">PORTFOLIO</div>
    <img class="ava" src="photo.png" alt="C. Balasubramanyam">
    <div class="fullname" aria-label="${name}">${[...name].map(c => `<span>${c === " " ? "&nbsp;" : c}</span>`).join("")}</div>
    <div class="role">ASPIRING DATA ANALYST</div>
    <button class="btn" id="enter">Enter portfolio</button>`;
  if (oldPhoto) intro.querySelector(".ava").addEventListener("error", e => e.target.src = oldPhoto, { once: true });
  $("#photo")?.classList.remove("entered");
  intro.classList.remove("gone");
  $("#enter").onclick = closeIntro;
  introTimer = setTimeout(closeIntro, 7500);
  if (calm) return;

  const letters = [...intro.querySelectorAll(".fullname span")];
  const spots = letters.map(el => {
    const b = el.getBoundingClientRect();
    return [b.left + b.width / 2, b.top + b.height / 2];
  });
  const mid = [innerWidth / 2, innerHeight * .45];
  const move = ([x, y], extra = "") => `translate(${mid[0] - x}px,${mid[1] - y}px) ${extra}`;

  // The first letter falls from the top, bounces, then slides into place
  letters[0].style.zIndex = 2;
  letters[0].animate([
    { transform: `translate(${mid[0] - spots[0][0]}px,${-innerHeight}px) scale(4) rotate(-360deg)`, offset: 0 },
    { transform: move(spots[0], "scale(4)"), offset: .32 },
    { transform: `translate(${mid[0] - spots[0][0]}px,${mid[1] - spots[0][1] - 90}px) scale(4)`, offset: .41 },
    { transform: move(spots[0], "scale(4)"), offset: .5 },
    { transform: move(spots[0], "scale(4.6)"), offset: .6 },
    { transform: "none", offset: 1 }
  ], { duration: 2800, easing: "ease-in-out", fill: "backwards" });

  // The rest of the name bursts out of the first letter
  letters.slice(1).forEach((el, i) => el.animate([
    { opacity: 0, transform: move(spots[i + 1], "scale(.2) rotate(360deg)") },
    { opacity: 1, offset: .3 },
    { opacity: 1, transform: "none" }
  ], { duration: 1100, delay: 1700 + i * 55, easing: "cubic-bezier(.2,1.4,.4,1)", fill: "backwards" }));

  // A wave runs through the finished name
  letters.forEach((el, i) => el.animate(
    [{ translate: "0 0", color: "#fff" }, { translate: "0 -22px", color: "#ff453a" }, { translate: "0 0", color: "#fff" }],
    { duration: 600, delay: 4200 + i * 60 }));
}
playIntro();
$("#replay")?.addEventListener("click", playIntro);

// Mouse glow and photo tilt
addEventListener("pointermove", e => {
  $("#glow").style.left = e.clientX + "px";
  $("#glow").style.top = e.clientY + "px";
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  if (!calm && e.pointerType === "mouse") {
    $("#photo").style.transform = `perspective(900px) rotateY(${x * 24}deg) rotateX(${-y * 16}deg)`;
  }
});

// Typing effect
const roles = ["Aspiring Data Analyst", "SQL query writer", "Power BI dashboard builder"];
let r = 0, n = roles[0].length, del = true;
function type() {
  n += del ? -1 : 1;
  $("#typed").textContent = roles[r].slice(0, n);
  let wait = del ? 40 : 80;
  if (!del && n === roles[r].length) { del = true; wait = 1800; }
  else if (del && n === 0) { del = false; r = (r + 1) % roles.length; }
  setTimeout(type, wait);
}
if (!calm) setTimeout(type, 2000);

// Section reveal, progress bar and active nav link
const reveal = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) e.target.classList.add("show");
}), { threshold: 0.08 });
$$(".reveal").forEach(s => reveal.observe(s));

addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#progress").style.width = (scrollY / max) * 100 + "%";
  let current = "";
  $$("section").forEach(s => { if (s.getBoundingClientRect().top < innerHeight / 2) current = s.id; });
  $$("nav a").forEach(a => a.classList.toggle("on", a.hash === "#" + current));
});

// Mobile menu
function setMenu(open) {
  $("nav").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", open);
}
$("#menu").onclick = () => setMenu(!$("nav").classList.contains("open"));
$$("nav a").forEach(a => a.addEventListener("click", () => setMenu(false)));

// Skills
const skillButtons = [...$$("#skills .chips button[data-i]")];
skillButtons.forEach(b => b.onclick = () => {
  skillButtons.forEach(x => x.classList.toggle("on", x === b));
  $("#info").textContent = b.dataset.i;
});
if (skillButtons.length) skillButtons[0].click();

// Card tilt (not on the carousel)
$$(".grid article, .grid .project-card").forEach(card => {
  card.onpointermove = e => {
    if (calm || e.pointerType !== "mouse") return;
    const b = card.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    card.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
  };
  card.onpointerleave = () => card.style.transform = "";
});

// Live demo buttons: put a real URL in the href to open it
function toast(text) {
  $("#toast").textContent = text;
  $("#toast").classList.add("show");
  setTimeout(() => $("#toast").classList.remove("show"), 3000);
}
$$(".demo").forEach(a => a.onclick = e => {
  if (a.getAttribute("href") === "#") { e.preventDefault(); toast("Demo link not added yet"); }
  else a.target = "_blank";
});
$$(".project-links a").forEach(a => a.addEventListener("click", e => {
  if (/^YOUR_/i.test(a.getAttribute("href") || "")) {
    e.preventDefault();
    toast("Add the real project URL to this link.");
  }
}));
$$(".project-image img").forEach(img => img.addEventListener("error", () => {
  const notice = document.createElement("p");
  notice.className = "project-image-error";
  notice.setAttribute("role", "status");
  notice.textContent = `Dashboard preview unavailable: ${img.getAttribute("src")}`;
  img.replaceWith(notice);
}, { once: true }));

// Contact form sends the message through FormSubmit
$("#form").onsubmit = async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');
  const fields = new FormData(form);
  submitButton.disabled = true;
  submitButton.textContent = "Sending...";
  try {
    const body = new URLSearchParams({
      name: fields.get("name"),
      email: fields.get("email"),
      message: fields.get("message"),
      _subject: fields.get("_subject")
    });
    const response = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
      method: "POST",
      headers: { "Accept": "application/json" },
      body
    });
    if (!response.ok) throw new Error(`Email service returned ${response.status}.`);
    const result = await response.json();
    if (result.success !== true && result.success !== "true") {
      throw new Error(result.message || "The email service rejected the message.");
    }
    form.reset();
    toast("Message submitted. Confirm the activation email if this is your first submission.");
  } catch (error) {
    toast(error instanceof Error ? `Message not sent: ${error.message}` : "Message not sent. Please try again.");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Send message";
  }
};

// Network background and 3D skills globe
const net = $("#net"), nx = net.getContext("2d");
const nodes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) / 2500, vy: (Math.random() - .5) / 2500 }));
const globe = $("#globe"), gx = globe.getContext("2d");
const tags = ["SQL", "Excel", "Power BI", "Python", "NumPy", "pandas", "Matplotlib", "seaborn", "AI Fundamentals", "Data Analysis", "Power Query", "GitHub", "Data Visualization"];
function graphics(t) {
  const W = net.width = innerWidth, H = net.height = innerHeight;
  nodes.forEach((a, i) => {
    if (!calm) { a.x = (a.x + a.vx + 1) % 1; a.y = (a.y + a.vy + 1) % 1; }
    nx.fillStyle = "#3ee6ff88";
    nx.fillRect(a.x * W, a.y * H, 2.5, 2.5);
    nodes.slice(i + 1).forEach(b => {
      const d = Math.hypot((a.x - b.x) * W, (a.y - b.y) * H);
      if (d < 130) {
        nx.strokeStyle = `rgba(139,108,255,${(1 - d / 130) * .5})`;
        nx.beginPath(); nx.moveTo(a.x * W, a.y * H); nx.lineTo(b.x * W, b.y * H); nx.stroke();
      }
    });
  });
  const w2 = globe.width = globe.clientWidth, h2 = globe.height = globe.clientHeight;
  const R = Math.min(w2 / 2 - 50, 150), turn = calm ? 0 : t / 4000;
  const dot = (lat, lon) => ({ x: w2 / 2 + Math.cos(lat) * Math.sin(lon + turn) * R, y: h2 / 2 + Math.sin(lat) * R, z: Math.cos(lat) * Math.cos(lon + turn) });
  gx.fillStyle = getComputedStyle(document.body).getPropertyValue("--cyan");
  for (let i = 0; i < 260; i++) {
    const p = dot(Math.asin(-1 + 2 * (i + .5) / 260), i * 2.4);
    gx.globalAlpha = .15 + (p.z + 1) * .25;
    gx.fillRect(p.x, p.y, 2, 2);
  }
  gx.textAlign = "center";
  tags.forEach((tag, i) => {
    const p = dot(Math.asin(-.85 + 1.7 * i / (tags.length - 1)), i * 2.4);
    gx.globalAlpha = .25 + (p.z + 1) * .37;
    gx.font = `600 ${13 + p.z * 4}px Inter`;
    gx.fillText(tag, p.x, p.y);
  });
  requestAnimationFrame(graphics);
}
requestAnimationFrame(graphics);

// Counting statistics
const counter = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  counter.unobserve(e.target);
  const el = e.target, { n, d, s } = el.dataset, start = performance.now();
  (function step(now) {
    const k = Math.max(0, Math.min((now - start) / 1500, 1));
    el.textContent = (n * k).toLocaleString("en-IN", { minimumFractionDigits: +d, maximumFractionDigits: +d }) + s;
    if (k < 1) requestAnimationFrame(step);
  })(start);
}));
$$(".stats b[data-n]").forEach(b => counter.observe(b));

// Workflow steps
$$(".flow button").forEach((b, i) => {
  if (!i) b.classList.add("on");
  b.onclick = () => {
    $$(".flow button").forEach(x => x.classList.toggle("on", x === b));
    $("#step").textContent = b.dataset.i;
  };
});

// Query lab
const data = {
  projects: [
    ["Project", "About", "Tools"],
    ["E-commerce pricing strategy", "Compared prices, discounts, ratings, and categories across Amazon India listings.", "SQL, Excel, Power BI"],
    ["Restaurant market analysis", "Explored Bangalore restaurant ratings, ordering, cuisines, locations, and pricing.", "EDA, Market Analysis, Dashboard"],
    ["BMW sales analysis", "Compared BMW sales trends and model performance from 2010 to 2024.", "Power BI, Excel, Data Visualization"],
    ["Chocolate sales and shipment analysis", "Reviewed shipment performance, product trends, and category-wise revenue.", "Power BI, Excel, Data Analysis"]
  ],
  skills: [["Area", "Skills"], ["Programming", "Python, SQL, MySQL"], ["Python libraries", "NumPy, pandas, Matplotlib, seaborn"], ["Visualisation", "Power BI, Excel, Power Query"], ["Concepts", "EDA, ETL, data modelling, KPI reporting"]],
  education: [["Degree", "University", "Years", "CGPA"], ["B.Tech CS (AI & DS)", "Jeppiaar University", "2023–2027", "8.17"]]
};
$$("#queries button").forEach(b => b.onclick = () => {
  const [head, ...rows] = data[b.dataset.q];
  const row = (cells, tag) => "<tr>" + cells.map(c => `<${tag}>${c}</${tag}>`).join("") + "</tr>";
  $("#result").innerHTML = "<table>" + row(head, "th") + rows.map(x => row(x, "td")).join("") + "</table>";
});
$("#queries button").click();

// Theme and back to top
$("#theme").onclick = () => document.body.classList.toggle("light");
$("#top").onclick = () => scrollTo({ top: 0 });

// Build one falling 3D cube for every listed skill
const cubeStage = $("#cubestage");
const cubeTrack = $("#cube-track");
const cubeSkills = [...$$("#skills .chips button")];
for (let i = cubeSkills.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [cubeSkills[i], cubeSkills[j]] = [cubeSkills[j], cubeSkills[i]];
}
const cubeFaces = ["front", "right", "back", "left", "top", "bottom"];
const cubeBodies = [];
const CUBE_GRAVITY = 1450;
let targetCubeGravityX = 0, cubeGravityX = 0;
let cubePhysicsStarted = false, draggedBody = null;
let dragOffsetX = 0, dragOffsetY = 0, lastDragX = 0, lastDragY = 0, lastDragTime = 0;
let dragVelocityX = 0, dragVelocityY = 0;
cubeSkills.forEach(skill => {
  const slot = document.createElement("div");
  slot.className = "skill-cube-slot";

  const drop = document.createElement("div");
  drop.className = "skill-cube-drop";

  const cube = document.createElement("div");
  cube.className = "skill-cube";
  cube.setAttribute("role", "img");
  cube.setAttribute("aria-label", `${skill.textContent.trim()} skill cube`);
  const cubeSize = parseFloat(getComputedStyle(cubeStage).getPropertyValue("--cube-size")) || 66;
  const yAngleRange = cubeSize < 60 ? 10 : 20;
  const yAngle = (Math.random() < .5 ? -1 : 1) * (yAngleRange + Math.random() * 14);
  cube.style.transform = `rotateX(${-12 - Math.random() * 8}deg) rotateY(${yAngle}deg)`;
  cubeFaces.forEach(face => {
    const side = document.createElement("b");
    side.className = `skill-cube-face ${face}`;
    side.textContent = skill.textContent.trim();
    side.setAttribute("aria-hidden", "true");
    cube.append(side);
  });

  drop.append(cube);
  slot.append(drop);
  slot.style.zIndex = String(cubeBodies.length + 1);
  cubeTrack.append(slot);
  cubeBodies.push({ slot, x: 0, y: 0, vx: 0, vy: 0, size: 0, inside: false });
});

function layoutSkillCubes() {
  const width = cubeStage.clientWidth, height = cubeStage.clientHeight;
  if (!width || !height) return;
  const styles = getComputedStyle(cubeStage);
  const cubeSize = parseFloat(styles.getPropertyValue("--cube-size"));
  const edge = parseFloat(styles.getPropertyValue("--cube-edge"));
  const originX = (width - cubeSize) / 2;
  const originY = 0;
  cubeStage.style.setProperty("--cube-depth", `${cubeSize / 2}px`);
  cubeTrack.style.width = `${width}px`;
  cubeBodies.forEach((body, i) => {
    body.size = cubeSize;
    if (!cubePhysicsStarted) {
      body.x = originX;
      body.y = originY;
    } else {
      body.x = Math.max(edge, Math.min(width - cubeSize - edge, body.x));
      body.y = Math.min(height - cubeSize, body.y);
    }
    if (calm && cubePhysicsStarted) {
      const columns = Math.max(1, Math.floor((width - edge * 2) / cubeSize));
      body.x = edge + (i % columns) * cubeSize;
      body.y = height - parseFloat(styles.getPropertyValue("--floor-offset")) - cubeSize -
        Math.floor(i / columns) * cubeSize;
    }
    renderCube(body);
  });
}

function renderCube(body) {
  body.slot.style.setProperty("--cube-x", `${body.x}px`);
  body.slot.style.setProperty("--cube-y", `${body.y}px`);
}

function resolveCubePair(a, b) {
  const overlapX = Math.min(a.x + a.size, b.x + b.size) - Math.max(a.x, b.x);
  const overlapY = Math.min(a.y + a.size, b.y + b.size) - Math.max(a.y, b.y);
  if (overlapX <= 0 || overlapY <= 0) return;

  const horizontal = overlapX < overlapY;
  const normalX = horizontal ? (a.x + a.size / 2 < b.x + b.size / 2 ? 1 : -1) : 0;
  const normalY = horizontal ? 0 : (a.y + a.size / 2 < b.y + b.size / 2 ? 1 : -1);
  const inverseA = a === draggedBody ? 0 : 1;
  const inverseB = b === draggedBody ? 0 : 1;
  const inverseTotal = inverseA + inverseB;
  if (!inverseTotal) return;

  const penetration = horizontal ? overlapX : overlapY;
  const correction = Math.max(0, penetration - .1) * .8 / inverseTotal;
  a.x -= normalX * correction * inverseA;
  a.y -= normalY * correction * inverseA;
  b.x += normalX * correction * inverseB;
  b.y += normalY * correction * inverseB;

  const relativeVelocity = (b.vx - a.vx) * normalX + (b.vy - a.vy) * normalY;
  if (relativeVelocity < 0) {
    const impulse = -(1 + .18) * relativeVelocity / inverseTotal;
    a.vx -= impulse * normalX * inverseA;
    a.vy -= impulse * normalY * inverseA;
    b.vx += impulse * normalX * inverseB;
    b.vy += impulse * normalY * inverseB;
    if (!horizontal) {
      a.vx *= .99;
      b.vx *= .99;
    }
  }
}

function settleCubeAgainstBounds(body, width, height, edge, floorOffset) {
  if (body.y >= 0) body.inside = true;
  if (body.inside && body.y < 0) {
    body.y = 0;
    if (body.vy < 0) body.vy *= -.15;
  }

  const maxX = width - body.size - edge;
  if (body.x < edge) {
    body.x = edge;
    if (body.vx < 0) body.vx *= -.28;
  } else if (body.x > maxX) {
    body.x = maxX;
    if (body.vx > 0) body.vx *= -.28;
  }

  const floorY = height - floorOffset - body.size;
  if (body.y > floorY) {
    body.y = floorY;
    if (body.vy > 70) body.vy *= -.24;
    else body.vy = 0;
    body.vx *= .985;
  }
}

function startCubePhysics() {
  if (cubePhysicsStarted) return;
  cubePhysicsStarted = true;
  layoutSkillCubes();
  if (calm) return;
  cubeBodies.forEach(body => {
    body.vx = (Math.random() - .5) * 520;
    body.vy = Math.random() * 45;
  });
  let previousFrame = performance.now();
  const frame = now => {
    const dt = Math.min((now - previousFrame) / 1000, 1 / 30);
    previousFrame = now;
    cubeGravityX += (targetCubeGravityX - cubeGravityX) * .1;

    const styles = getComputedStyle(cubeStage);
    const edge = parseFloat(styles.getPropertyValue("--cube-edge"));
    const floorOffset = parseFloat(styles.getPropertyValue("--floor-offset"));
    const width = cubeStage.clientWidth, height = cubeStage.clientHeight;
    cubeBodies.forEach(body => {
      if (body === draggedBody) return;
      body.vx += cubeGravityX * dt;
      body.vy += CUBE_GRAVITY * dt;
      body.vx *= Math.pow(.999, dt * 60);
      body.x += body.vx * dt;
      body.y += body.vy * dt;
    });

    for (let iteration = 0; iteration < 5; iteration++) {
      cubeBodies.forEach(body => settleCubeAgainstBounds(body, width, height, edge, floorOffset));
      for (let i = 0; i < cubeBodies.length; i++) {
        for (let j = i + 1; j < cubeBodies.length; j++) {
          resolveCubePair(cubeBodies[i], cubeBodies[j]);
        }
      }
    }

    cubeBodies.forEach(body => {
      settleCubeAgainstBounds(body, width, height, edge, floorOffset);
      body.x = Math.max(edge, Math.min(width - body.size - edge, body.x));
      renderCube(body);
    });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

layoutSkillCubes();
addEventListener("resize", layoutSkillCubes);
const cubeReveal = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    startCubePhysics();
    cubeReveal.disconnect();
  }
}, { threshold: .08 });
cubeReveal.observe(cubeStage);

const orientationHandler = event => {
  if (typeof event.gamma === "number") {
    targetCubeGravityX = Math.max(-1, Math.min(1, event.gamma / 30)) * 1100;
  }
};
const MotionEvent = window.DeviceOrientationEvent;
const motionButton = $("#enable-cube-motion");
if (!calm && MotionEvent && typeof MotionEvent.requestPermission === "function") {
  motionButton.hidden = false;
  motionButton.onclick = async () => {
    try {
      const permission = await MotionEvent.requestPermission();
      if (permission !== "granted") {
        toast("Device motion permission was not granted.");
        return;
      }
      addEventListener("deviceorientation", orientationHandler);
      motionButton.hidden = true;
      toast("Device motion enabled.");
    } catch (error) {
      toast(error instanceof Error ? `Could not enable device motion: ${error.message}` : "Could not enable device motion.");
    }
  };
} else if (!calm && MotionEvent) {
  addEventListener("deviceorientation", orientationHandler);
}

cubeStage.onpointerdown = e => {
  if (!(e.target instanceof Element)) return;
  const slot = e.target.closest(".skill-cube-slot");
  if (!slot) return;
  e.preventDefault();
  if (!cubePhysicsStarted) startCubePhysics();
  draggedBody = cubeBodies.find(body => body.slot === slot);
  if (!draggedBody) return;
  const stageRect = cubeStage.getBoundingClientRect();
  const slotRect = slot.getBoundingClientRect();
  dragOffsetX = e.clientX - slotRect.left;
  dragOffsetY = e.clientY - slotRect.top;
  draggedBody.x = slotRect.left - stageRect.left;
  draggedBody.y = slotRect.top - stageRect.top;
  lastDragX = e.clientX;
  lastDragY = e.clientY;
  lastDragTime = e.timeStamp;
  dragVelocityX = dragVelocityY = 0;
  slot.style.zIndex = "20";
  slot.classList.add("picked");
  cubeStage.setPointerCapture(e.pointerId);
};
cubeStage.onpointermove = e => {
  if (!draggedBody) return;
  const stageRect = cubeStage.getBoundingClientRect();
  const styles = getComputedStyle(cubeStage);
  const edge = parseFloat(styles.getPropertyValue("--cube-edge"));
  const x = Math.max(edge, Math.min(stageRect.width - draggedBody.size - edge, e.clientX - stageRect.left - dragOffsetX));
  const y = Math.max(0, Math.min(stageRect.height - draggedBody.size, e.clientY - stageRect.top - dragOffsetY));
  const elapsed = Math.max(.001, (e.timeStamp - lastDragTime) / 1000);
  dragVelocityX = (e.clientX - lastDragX) / elapsed;
  dragVelocityY = (e.clientY - lastDragY) / elapsed;
  draggedBody.x = x;
  draggedBody.y = y;
  renderCube(draggedBody);
  lastDragX = e.clientX;
  lastDragY = e.clientY;
  lastDragTime = e.timeStamp;
};
const releaseCube = () => {
  if (!draggedBody) return;
  draggedBody.slot.classList.remove("picked");
  draggedBody.slot.style.zIndex = "20";
  draggedBody.vx = Math.max(-1200, Math.min(1200, dragVelocityX));
  draggedBody.vy = Math.max(-1200, Math.min(1200, dragVelocityY));
  draggedBody = null;
};
cubeStage.onpointerup = cubeStage.onpointercancel = releaseCube;

// 3D certificate carousel: cards arrive as a train, spin fast, slow down and stop
const cards = [...$$(".ring article")];
const ring = $(".ring");
const step = 360 / (cards.length || 1);
let turn = 0, autoRotation, trainFrame, trainRunning = false;

const radiusNow = () => ring.offsetWidth * (cards.length > 6 ? 1.35 : .95);
function placeRing() {
  const radius = radiusNow();
  cards.forEach((c, i) => c.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`);
  ring.style.transform = `translateZ(${-radius}px) rotateY(${turn * step}deg)`;
}

function runTrain() {
  cancelAnimationFrame(trainFrame);
  clearInterval(autoRotation);
  trainRunning = true;
  turn = 0;
  const radius = radiusNow(), start = performance.now();
  const gap = 180, duration = 4200, rounds = 3;
  ring.style.transition = "none";
  ring.style.transform = `translateZ(${-radius}px) rotateY(0deg)`;
  ring.parentElement.style.overflow = "visible";
  cards.forEach(c => { c.style.animation = "none"; c.style.transition = "none"; c.style.opacity = 0; });

  (function frame(now) {
    let finished = true;
    cards.forEach((card, i) => {
      const p = Math.max(0, Math.min((now - start - i * gap) / duration, 1));
      if (p < 1) finished = false;
      const ease = 1 - Math.pow(1 - p, 4);
      const enter = 1 - Math.pow(1 - Math.min(p / .3, 1), 3);
      const x = -innerWidth * .55 * (1 - enter);
      const y = innerHeight * .5 * (1 - enter);
      const angle = i * step - rounds * 360 * (1 - ease);
      const size = .12 + .88 * ease;
      card.style.opacity = p === 0 ? 0 : Math.min(1, .2 + p * 2);
      card.style.transform = `translate3d(${x}px,${y}px,0) rotateY(${angle}deg) translateZ(${radius * (.3 + .7 * enter)}px) scale(${size})`;
    });
    if (!finished) { trainFrame = requestAnimationFrame(frame); return; }
    trainRunning = false;
    ring.style.transition = "";
    cards.forEach(c => c.style.opacity = "");
    placeRing();
    autoRotation = setInterval(() => { turn++; placeRing(); }, 3000);
  })(start);
}

$$("[data-turn]").forEach(b => b.onclick = () => {
  if (trainRunning) return;
  turn += +b.dataset.turn;
  placeRing();
});
addEventListener("resize", () => { if (!trainRunning) placeRing(); });
placeRing();

const certificateSection = $("#certs");
let trainReady = true;
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) { trainReady = true; return; }
  certificateSection.classList.add("certificates-visible");
  if (entry.intersectionRatio >= .35 && trainReady && !calm) { trainReady = false; runTrain(); }
}, { threshold: [0, .35] }).observe(certificateSection);

// Three.js hero scene: wireframe crystal, star field and 3D bar chart
if (window.THREE) {
  const cv = $("#space");
  const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .1, 100);
  cam.position.z = 14;
  const crystal = new THREE.Mesh(new THREE.IcosahedronGeometry(6, 1), new THREE.MeshBasicMaterial({ color: 0xb14cff, wireframe: true, transparent: true, opacity: .22 }));
  const positions = new Float32Array(2400).map(() => (Math.random() - .5) * 40);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x2ee6c5, size: .09 }));
  const bars = new THREE.Group();
  for (let i = 0; i < 18; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(.6, 1, .6), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x2ee6c5 : 0xb14cff, transparent: true, opacity: .35 }));
    bar.position.x = (i - 8.5) * 1.3;
    bars.add(bar);
  }
  bars.position.y = -8;
  scene.add(crystal, stars, bars);
  let mx = 0, my = 0;
  addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  (function render(t = 0) {
    const w = cv.clientWidth, h = cv.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    if (!calm) {
      crystal.rotation.set(t / 9000, t / 6000, 0);
      stars.rotation.y = t / 20000;
      bars.children.forEach((b, i) => { b.scale.y = 1.5 + Math.sin(t / 700 + i * .7) + i / 8; b.position.y = b.scale.y / 2; });
    }
    cam.position.x += (mx * 4 - cam.position.x) * .05;
    cam.position.y += (-my * 3 - cam.position.y) * .05;
    cam.lookAt(0, 0, 0);
    renderer.render(scene, cam);
    requestAnimationFrame(render);
  })();
}

// ===== Animations for every section =====
(() => {
  if (calm) return;
  const all = (s, root = document) => [...root.querySelectorAll(s)];
  const style = document.createElement("style");
  style.textContent = `
    .w,.ch{display:inline-block}
    #about .big .w{animation:wave 2.4s ease-in-out infinite;animation-delay:calc(var(--i)*.12s)}
    @keyframes wave{0%,100%{translate:0 0;text-shadow:none}50%{translate:0 -7px;text-shadow:0 0 18px currentColor}}
    section:not(#home) h3{animation:glowText 3s ease-in-out infinite}
    @keyframes glowText{50%{text-shadow:0 0 24px var(--cyan)}}
    h3::after{content:"";display:block;height:4px;width:80px;background:linear-gradient(90deg,var(--cyan),var(--violet),var(--cyan));background-size:200%;animation:line 2s linear infinite}
    @keyframes line{to{background-position:200% 0}}
    .grid article,.project-card,.stats>div{animation:bob 5s ease-in-out infinite}
    .grid>:nth-child(2n),.stats>:nth-child(2n){animation-delay:-2.5s}
    @keyframes bob{50%{translate:0 -10px}}
    .chips button,.flow button{animation:pulse 3s ease-in-out infinite}
    :is(.chips,.flow) button:nth-child(3n){animation-delay:-1s}
    :is(.chips,.flow) button:nth-child(3n+1){animation-delay:-2s}
    @keyframes pulse{50%{scale:1.06;box-shadow:0 0 18px var(--violet)}}
    .line li::before{animation:ping 1.6s infinite}
    @keyframes ping{50%{scale:1.6}}
    .btn{animation:shineBtn 2.5s ease-in-out infinite}
    @keyframes shineBtn{50%{filter:brightness(1.25)}}
    #home h1{animation:nameIn 1.2s both,breathe 4s 1.2s ease-in-out infinite}
    @keyframes nameIn{from{opacity:0;translate:-80px 0}}
    @keyframes breathe{50%{scale:1.025}}`;
  document.head.append(style);

  // Split text into words (paragraphs) or letters (headings)
  function split(el, byLetter) {
    let i = 0;
    all("*", el).concat(el).forEach(node => [...node.childNodes].forEach(t => {
      if (t.nodeType !== 3 || !t.textContent.trim()) return;
      const box = document.createDocumentFragment();
      t.textContent.split(/(\s+)/).forEach(word => {
        if (!word.trim()) return box.append(word);
        const w = document.createElement("span");
        w.className = "w";
        w.style.setProperty("--i", i);
        if (!byLetter) { w.textContent = word; i++; }
        else [...word].forEach(letter => {
          const c = document.createElement("span");
          c.className = "ch";
          c.textContent = letter;
          w.append(c);
        });
        box.append(w);
      });
      t.replaceWith(box);
    }));
  }
  all("#about p").forEach(p => split(p));
  all("section:not(#home) h3").forEach(h => {
    if (getComputedStyle(h).backgroundClip !== "text") split(h, true);
  });

  const play = (els, from, gap, time = 700) => els.forEach((el, i) =>
    el.animate([from, { opacity: 1, translate: "0 0", scale: "1", rotate: "0deg" }],
      { duration: time, delay: i * gap, easing: "cubic-bezier(.2,1.3,.4,1)", fill: "backwards" }));

  const styles = [
    { opacity: 0, translate: "-90px 0" },
    { opacity: 0, translate: "0 80px", scale: ".7" },
    { opacity: 0, translate: "90px 0" },
    { opacity: 0, rotate: "-8deg", scale: ".5" }
  ];
  // Runs again each time a section scrolls back into view
  const watcher = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    const index = blocks.indexOf(target);
    play(all("h3 .ch", target), { opacity: 0, translate: "0 -50px", rotate: "90deg" }, 45);
    play(all("#about .w, .about-text .w", target), { opacity: 0, translate: "0 40px", rotate: "12deg", scale: ".4" }, 35);
    const items = all("article, .project-card, li, .chips button, .flow button, output, .stage, form > *, object, .btn, .hint, #step, #result, :scope > div:not([class])", target)
      .filter(el => !el.closest(".ring, #certs .stage"));
    play(items.length ? items : [...target.children], styles[index % styles.length], 90);
  }), { threshold: .12 });
  const blocks = all("section:not(#home), .stats, footer");
  blocks.forEach(b => watcher.observe(b));
})();