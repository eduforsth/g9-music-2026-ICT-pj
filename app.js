(() => {
  "use strict";

  const STORAGE_KEY = "grade9_myanmar_dance_lesson2_progress_v1";
  const TOPICS = ["effects", "balanced", "action", "friction", "waves", "properties", "em", "light"];

  function readProgress() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value.filter(id => TOPICS.includes(id)) : [];
    } catch (error) {
      console.warn("Unable to read lesson progress:", error);
      return [];
    }
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.warn("Unable to save lesson progress:", error);
    }
  }

  function updateProgressUI(progress) {
    const completed = progress.length;
    const percent = Math.round((completed / TOPICS.length) * 100);
    const text = `${String(completed).replace(/\d/g, digit => "၀၁၂၃၄၅၆၇၈၉"[Number(digit)])} / ၈`;

    const progressText = document.getElementById("progressText");
    const progressFill = document.getElementById("progressFill");
    const progressHint = document.getElementById("progressHint");
    const completionLabel = document.getElementById("lessonCompletionLabel");
    const sideProgress = document.getElementById("lessonSideProgress");

    if (progressText) progressText.textContent = text;
    if (completionLabel) completionLabel.textContent = `ပြီးဆုံးမှု ${text}`;
    if (progressFill) progressFill.style.width = `${percent}%`;
    if (sideProgress) sideProgress.style.width = `${percent}%`;
    if (progressHint) {
      progressHint.textContent = completed === TOPICS.length
        ? "အကအကြောင်းအရာအားလုံး ပြီးဆုံးပါပြီ။ ကောင်းပါတယ်။"
        : "စတင်လေ့လာရန် သင်ခန်းစာတစ်ခုကို ရွေးချယ်ပါ။";
    }

    const sidePercent = document.querySelector(".side-progress span");
    if (sidePercent) sidePercent.textContent = `သင်ခန်းစာ ပြီးစီးမှု ${percent}%`;

    document.querySelectorAll("[data-complete]").forEach(button => {
      const done = progress.includes(button.dataset.complete);
      button.classList.toggle("is-complete", done);
      button.textContent = done ? "ပြီးဆုံးပြီးပါပြီ ✓ · ပြန်နှိပ်၍ ပြန်ဖျက်နိုင်သည်" : "သင်ခန်းစာ ပြီးဆုံးကြောင်း မှတ်သားရန် ✓";
    });

    document.querySelectorAll(".lesson-content section[data-topic]").forEach(section => {
      const id = section.dataset.topic;
      let mark = section.querySelector(".topic-complete-mark");
      if (progress.includes(id)) {
        if (!mark) {
          mark = document.createElement("span");
          mark.className = "topic-complete-mark";
          section.querySelector(".topic-heading")?.appendChild(mark);
        }
        mark.textContent = "ပြီးဆုံးပြီး ✓";
      } else if (mark) {
        mark.remove();
      }
    });
  }

  let progress = readProgress();
  updateProgressUI(progress);

  document.querySelectorAll("[data-complete]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.complete;
      if (!TOPICS.includes(id)) return;
      progress = progress.includes(id)
        ? progress.filter(item => item !== id)
        : [...progress, id];
      saveProgress(progress);
      updateProgressUI(progress);
    });
  });

  // Keep the original show / hide answer interaction.
  document.querySelectorAll(".reveal").forEach(button => {
    button.addEventListener("click", () => {
      const answer = button.parentElement.querySelector(".answer");
      if (!answer) return;
      answer.textContent = answer.textContent ? "" : button.dataset.answer;
      button.textContent = answer.textContent ? "အဖြေ ပိတ်ရန်" : "အဖြေကြည့်ရန်";
      button.setAttribute("aria-expanded", answer.textContent ? "true" : "false");
    });
  });

  // Newton's second law experiment: F = m × a.
  const massRange = document.getElementById("massRange");
  const accelRange = document.getElementById("accelRange");
  const massValue = document.getElementById("massValue");
  const accelValue = document.getElementById("accelValue");
  const forceValue = document.getElementById("forceValue");

  function updateForceExperiment() {
    if (!massRange || !accelRange) return;
    const mass = Number(massRange.value);
    const acceleration = Number(accelRange.value);
    if (massValue) massValue.textContent = `${mass} kg`;
    if (accelValue) accelValue.textContent = `${acceleration} m/s²`;
    if (forceValue) forceValue.textContent = `${mass * acceleration} N`;
  }
  massRange?.addEventListener("input", updateForceExperiment);
  accelRange?.addEventListener("input", updateForceExperiment);
  updateForceExperiment();

  // Experiment 02: a single continuous rope-like wave (no particles or cells).
  // Frequency changes the number of cycles, amplitude changes the wave height,
  // and speed changes how quickly the wave travels across the rope.
  const waveFrequency = document.getElementById("waveFrequency");
  const waveAmplitude = document.getElementById("waveAmplitude");
  const waveSpeed = document.getElementById("waveSpeed");
  const interactiveWave = document.getElementById("interactiveWave");
  const frequencyValue = document.getElementById("frequencyValue");
  const amplitudeValue = document.getElementById("amplitudeValue");
  const speedValue = document.getElementById("speedValue");

  if (waveFrequency && waveAmplitude && waveSpeed && interactiveWave) {
    const width = 640;
    const centerY = 90;
    let phase = 0;
    let previousTime = null;
    let animationFrame = null;
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    function currentSettings() {
      return {
        frequency: Number(waveFrequency.value),
        amplitude: Number(waveAmplitude.value),
        speed: Number(waveSpeed.value)
      };
    }

    function waveY(x, settings) {
      const angle = (x / width) * settings.frequency * Math.PI * 2 - phase;
      return centerY - Math.sin(angle) * settings.amplitude;
    }

    function renderTravellingWave() {
      const settings = currentSettings();
      const pathParts = [];
      for (let x = 0; x <= width; x += 2) {
        const y = waveY(x, settings);
        pathParts.push(`${x === 0 ? "M" : "L"}${x} ${y.toFixed(2)}`);
      }
      interactiveWave.setAttribute("d", pathParts.join(" "));

      if (frequencyValue) frequencyValue.textContent = String(settings.frequency);
      if (amplitudeValue) amplitudeValue.textContent = String(settings.amplitude);
      if (speedValue) speedValue.textContent = `${settings.speed.toFixed(1)}×`;
    }

    function animateWave(timestamp) {
      if (previousTime !== null) {
        const delta = Math.min((timestamp - previousTime) / 1000, 0.05);
        phase += delta * currentSettings().speed * 2.1;
      }
      previousTime = timestamp;
      renderTravellingWave();
      animationFrame = window.requestAnimationFrame(animateWave);
    }

    [waveFrequency, waveAmplitude, waveSpeed].forEach(control => {
      control.addEventListener("input", renderTravellingWave);
    });

    renderTravellingWave();
    if (!prefersReducedMotion) {
      animationFrame = window.requestAnimationFrame(animateWave);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = null;
        previousTime = null;
      } else if (!document.hidden && !prefersReducedMotion && animationFrame === null) {
        animationFrame = window.requestAnimationFrame(animateWave);
      }
    });
  }

  // Highlight the lesson section currently being read.
  const lessonLinks = [...document.querySelectorAll(".lesson-nav a[href^='#']")];
  const lessonSections = lessonLinks
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && lessonSections.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        lessonLinks.forEach(link => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: "-22% 0px -68% 0px", threshold: 0 });
    lessonSections.forEach(section => observer.observe(section));
  }

  // Reveal content gently as it enters the screen, while respecting reduced motion.
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealItems = document.querySelectorAll(
      "[data-scroll-reveal], .lesson-card, .stat-card, .member, .formula, .learning-card, .competition-card, .purpose-card, .start-step, .home-question-card, .everyday-card"
    );
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item, index) => {
      item.classList.add("scroll-reveal");
      item.style.setProperty("--reveal-delay", `${(index % 4) * 65}ms`);
      revealObserver.observe(item);
    });
  }

  // Connected floating cells form a continuous travelling transverse wave.
  // No controls or labels: the cells and connecting links animate automatically.
  const particleSvg = document.getElementById("heroParticleWave");
  const particleGroup = document.getElementById("heroWaveParticles");
  const linkGroup = document.getElementById("heroWaveLinks");

  if (particleSvg && particleGroup && linkGroup) {
    const svgNS = "http://www.w3.org/2000/svg";
    const particleCount = 31;
    const left = 38;
    const right = 642;
    const centerY = 170;
    const amplitude = 48;
    const wavelength = 286;
    const particles = [];
    const links = [];
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let animationTime = 0;
    let lastTimestamp = null;
    let frameId = null;

    for (let i = 0; i < particleCount; i += 1) {
      const x = left + (i / (particleCount - 1)) * (right - left);
      const link = i < particleCount - 1 ? document.createElementNS(svgNS, "line") : null;
      if (link) {
        link.setAttribute("class", "particle-link");
        linkGroup.appendChild(link);
        links.push(link);
      }

      const cell = document.createElementNS(svgNS, "circle");
      cell.setAttribute("class", i % 7 === 0 ? "particle-cell is-accent" : "particle-cell");
      cell.setAttribute("r", i % 7 === 0 ? "6.3" : "5.4");
      particleGroup.appendChild(cell);

      const core = document.createElementNS(svgNS, "circle");
      core.setAttribute("class", "particle-cell-core");
      core.setAttribute("r", "1.55");
      particleGroup.appendChild(core);
      particles.push({ x, cell, core });
    }

    function particleY(x, time) {
      return centerY - Math.sin((2 * Math.PI * x / wavelength) - time) * amplitude;
    }

    function drawWave(time) {
      const positions = particles.map(({ x }) => ({ x, y: particleY(x, time) }));
      links.forEach((link, index) => {
        const a = positions[index];
        const b = positions[index + 1];
        link.setAttribute("x1", a.x.toFixed(2));
        link.setAttribute("y1", a.y.toFixed(2));
        link.setAttribute("x2", b.x.toFixed(2));
        link.setAttribute("y2", b.y.toFixed(2));
      });
      particles.forEach(({ cell, core }, index) => {
        const point = positions[index];
        cell.setAttribute("cx", point.x.toFixed(2));
        cell.setAttribute("cy", point.y.toFixed(2));
        core.setAttribute("cx", (point.x - 1.45).toFixed(2));
        core.setAttribute("cy", (point.y - 1.55).toFixed(2));
      });
    }

    function animate(timestamp) {
      if (lastTimestamp !== null) {
        const deltaSeconds = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
        animationTime += deltaSeconds * 1.45;
      }
      lastTimestamp = timestamp;
      drawWave(animationTime);
      frameId = window.requestAnimationFrame(animate);
    }

    drawWave(0);
    if (!reducedMotion) frameId = window.requestAnimationFrame(animate);

    // Stop the animation when the page is hidden to avoid unnecessary work.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
        lastTimestamp = null;
      } else if (!document.hidden && !reducedMotion && frameId === null) {
        frameId = window.requestAnimationFrame(animate);
      }
    });
  }
  /* ═══ Topic quiz: မှန်/မှား + ရွေးချယ်ချက် — သင်ခန်းစာတစ်ခုလျှင် ၅ ခု ═══ */
  (function () {
    const MY_NUM = ["၁", "၂", "၃", "၄", "၅"];

    const QUIZ = {
      effects: [
        { type: "tf", q: "အကသည် ကိုယ်ခန္ဓာလှုပ်ရှားမှုများကို စည်းချက်နှင့် တေးဂီတဖြင့် ပေါင်းစပ်ဖော်ပြသော အနုပညာဖြစ်သည်။", a: true },
        { type: "tf", q: "အကသည် ဖျော်ဖြေရေးအတွက်သာ အသုံးဝင်ပြီး ယဉ်ကျေးမှုအမှတ်အသား မဖြစ်ပါ။", a: false, e: "အကသည် ယဉ်ကျေးမှုအမှတ်အသားနှင့် အနုပညာအမွေအနှစ်ကိုလည်း ဖော်ပြသည်။" },
        { type: "tf", q: "ခြေလှမ်းများကို စည်းချက်နှင့် ကိုက်ညီစေခြင်းသည် ရိုးရာအက၏ ထူးခြားချက်ဖြစ်သည်။", a: true },
        { type: "tf", q: "ဒေသရိုးရာအကများသည် မိမိတို့ဒေသ၏ ဓလေ့ထုံးတမ်းကို ဖော်ပြလေ့ရှိသည်။", a: true }
      ],
      balanced: [
        { type: "tf", q: "လက်ချောင်းများကို ကွေးညွတ်စွာ ထားခြင်းသည် မြန်မာ့ရိုးရာအက၏ ထူးခြားချက်တစ်ခု ဖြစ်သည်။", a: true },
        { type: "tf", q: "မြန်မာနိုင်ငံတွင် ဒေသအလိုက် ထူးခြားသော အကများ ရှိသည်။", a: true },
        { type: "tf", q: "လက်ကောက်ဝတ်ကို ပြင်းထန်စွာ လှုပ်ရှားစေရသည်။", a: false, e: "နူးညံ့စွာ လှုပ်ရှားစေရသည်။" },
        { type: "tf", q: "အကတစ်မျိုးစီတွင် လှုပ်ရှားမှုပုံစံ၊ တေးဂီတနှင့် ဝတ်စုံတို့ ကွဲပြားနိုင်သည်။", a: true },
      ],
      action: [
        { type: "mcq", q: "အောက်ပါအချက်များထဲမှ မြန်မာ့ရိုးရာအက၏ ထူးခြားချက် မဟုတ်သောအရာမှာ အဘယ်နည်း။", o: ["လက်ဟန်", "ခြေဟန်", "ကိုယ်ဟန် ထိန်းသိမ်းခြင်း", "အသံအော်ဟစ်ခြင်း"], a: 3 },
        { type: "mcq", q: "မျက်နှာအမူအရာနှင့် မျက်လုံးအကြည့်တို့သည် မည်သည့်အရာကို ပိုမိုပေါ်လွင်စေသနည်း။", o: ["ဝတ်စုံအရောင်", "အက၏ ခံစားချက်", "စင်မြင့်အလင်းရောင်", "တူရိယာအရေအတွက်"], a: 1 },
        { type: "mcq", q: "ပွဲတော်နှင့် လူထုအခမ်းအနားများတွင် ကပြသော အကမျိုးကို မည်သို့ ခေါ်သနည်း။", o: ["ဇာတ်သဘင်အက", "လူထုရိုးရာအက", "နိုင်ငံခြားအက", "စင်မြင့်အက"], a: 1 },
        { type: "mcq", q: "အကတွင် အခြေခံအားဖြင့် ပါဝင်သည့် အစိတ်အပိုင်းများမှာ အဘယ်နည်း။", o: ["ကိုယ်ဟန် သက်သက်သာ", "စည်းချက်နှင့် တေးဂီတ သက်သက်သာ", "ကိုယ်ဟန်၊ စည်းချက်နှင့် တေးဂီတ", "ဝတ်စုံ သက်သက်သာ"], a: 2 },
      ],
    };
    function renderItem(item, i) {
      const choices = item.type === "tf"
        ? `<button data-pick="true">မှန်</button><button data-pick="false">မှား</button>`
        : item.o.map((opt, j) => `<button data-pick="${j}">${opt}</button>`).join("");
      return `<div class="quiz-q">
      <p class="quiz-q-text">${MY_NUM[i] || i + 1}။ ${item.q}</p>
      <div class="quiz-choices">${choices}</div>
      <p class="quiz-feedback"></p>
    </div>`;
    }

    function updateScore(block) {
      const total = block.querySelectorAll(".quiz-q").length;
      const done = block.querySelectorAll(".quiz-q[data-done]").length;
      const right = block.querySelectorAll(".quiz-choices .is-correct").length;
      block.querySelector("[data-score]").textContent = right + " / " + total;
      if (done === total) block.classList.add("quiz-complete");
    }

    function wire(qEl, item) {
      const correct = item.type === "tf" ? String(item.a) : String(item.a);
      qEl.querySelectorAll("[data-pick]").forEach(btn => {
        btn.addEventListener("click", () => {
          if (qEl.dataset.done) return;
          qEl.dataset.done = "1";
          const pick = btn.dataset.pick;
          const ok = pick === correct;
          qEl.querySelectorAll("[data-pick]").forEach(b => {
            b.disabled = true;
            if (b.dataset.pick === correct) b.classList.add("is-correct");
          });
          if (!ok) btn.classList.add("is-wrong");
          const fb = qEl.querySelector(".quiz-feedback");
          fb.textContent = ok ? "✓ မှန်ပါသည်။" : "✗ မှားပါသည်။ " + (item.e || "");
          fb.className = "quiz-feedback " + (ok ? "fb-ok" : "fb-no");
          updateScore(qEl.closest(".quiz-block"));
        });
      });
    }

    document.querySelectorAll("[data-quiz]").forEach(el => {
      const items = QUIZ[el.dataset.quiz];
      if (!items) return;
      el.innerHTML = `<div class="quiz-block">
      <div class="quiz-block-head">
        <b>မိမိကိုယ်ကို စစ်ဆေးမည် — မှန်/မှား နှင့် ရွေးချယ်ချက်</b>
        <span class="quiz-score" data-score>၀ / ${items.length}</span>
      </div>
      ${items.map(renderItem).join("")}
      <div class="quiz-done">🎉 ဤသင်ခန်းစာ၏ မေးခွန်း အားလုံး ဖြေဆိုပြီးပါပြီ။</div>
    </div>`;
      el.querySelectorAll(".quiz-q").forEach((qEl, i) => wire(qEl, items[i]));
    });
  })();

})();
