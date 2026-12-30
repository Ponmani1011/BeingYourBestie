/**
 * HIBESTIE — Interactive Dark Story-Cinema Engine
 *
 * - Manual user-controlled progression (user clicks button to go next — NO auto-skip!)
 * - Full-screen interactivity: mouse/touch parallax tilt, tap-anywhere stardust ripples,
 *   interactive realistic characters, floating scene sparks, live catchable orbs, lanterns.
 */

document.addEventListener("DOMContentLoaded", () => {
  const film = window.BESTIE_FILM;
  if (!film || !Array.isArray(film.acts)) return;

  const acts = film.acts;
  const stage = document.getElementById("cinemaStage");
  const timelineBar = document.getElementById("timelineBar");
  const worldMount = document.getElementById("worldMount");
  const sceneStamp = document.getElementById("sceneStamp");
  const interactiveLayer = document.getElementById("interactiveLayer");
  const chatLayer = document.getElementById("chatLayer");
  const charStage = document.getElementById("characterStage");
  const narrationBlock = document.getElementById("narrationBlock");
  const prevActBtn = document.getElementById("prevActBtn");
  const nextActBtn = document.getElementById("nextActBtn");
  const nextActLabel = document.getElementById("nextActLabel");
  const whisperToast = document.getElementById("whisperToast");
  const lanternLayer = document.getElementById("lanternLayer");
  const cursorGlow = document.getElementById("cursorGlow");
  const nowPlayingTag = document.getElementById("nowPlayingTag");

  const introCurtain = document.getElementById("introCurtain");
  const playFilmBtn = document.getElementById("playFilmBtn");
  const musicBtn = document.getElementById("musicBtn");
  const skipGlobalBtn = document.getElementById("skipGlobalBtn");
  const replayTopBtn = document.getElementById("replayTopBtn");

  const audio = new window.BestieAudioEngine(film.music);
  audio.onStateChange = (state) => {
    musicBtn.classList.toggle("is-on", state.isPlaying);
    if (nowPlayingTag) nowPlayingTag.textContent = "";
  };

  let started = false;
  let actIndex = 0;
  let caughtCount = 0;
  let toastTimer = null;
  let sceneTimers = [];
  let catchSpawner = null;

  /* ── Top Progress Bar Segments (only if present) ── */
  const fills = timelineBar
    ? acts.map((act, idx) => {
      const seg = document.createElement("button");
      seg.type = "button";
      seg.className = "tl-seg";
      seg.setAttribute("aria-label", act.moment);
      const fill = document.createElement("span");
      fill.className = "tl-fill";
      seg.appendChild(fill);
      seg.addEventListener("click", (e) => {
        e.stopPropagation();
        audio.playClick();
        showAct(idx);
      });
      timelineBar.appendChild(seg);
      return fill;
    })
    : [];

  /* ── Live Starfield & Interactive Firefly Sky ── */
  let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  initSkyCanvas();

  function initSkyCanvas() {
    const canvas = document.getElementById("cinemaSky");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let stars = [];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const total = w < 640 ? 64 : 112;
      stars = Array.from({ length: total }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() < 0.16 ? 2.2 + Math.random() * 1.6 : 0.7 + Math.random() * 1.35,
        a: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        speed: 0.014 + Math.random() * 0.025,
        firefly: Math.random() < 0.25,
        hue: Math.random() < 0.42 ? "#fce6bc" : Math.random() < 0.72 ? "#f0c086" : "#d8e3f5"
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      stars.forEach((s) => {
        s.phase += s.speed;
        // Fireflies gently drift toward the user's cursor / last touch
        if (s.firefly) {
          const dx = pointer.x - s.x;
          const dy = pointer.y - s.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 280 && dist > 12) {
            s.x += (dx / dist) * 0.32;
            s.y += (dy / dist) * 0.32;
          } else {
            s.y -= 0.16;
          }
          if (s.y < -8) s.y = h + 8;
        }
        ctx.globalAlpha = Math.max(0.12, s.a * (0.55 + 0.45 * Math.sin(s.phase)));
        ctx.fillStyle = s.hue;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(draw);
  }

  /* ── Smooth 3D Parallax & Cursor Glow Across Entire Screen ── */
  function updateParallax(x, y) {
    pointer.x = x;
    pointer.y = y;
    const rx = (x / window.innerWidth - 0.5) * 2;
    const ry = (y / window.innerHeight - 0.5) * 2;
    worldMount.style.setProperty("--px", `${(-rx * 14).toFixed(1)}px`);
    worldMount.style.setProperty("--py", `${(-ry * 9).toFixed(1)}px`);
    charStage.style.setProperty("--px", `${(-rx * 8).toFixed(1)}px`);
    charStage.style.setProperty("--py", `${(-ry * 4).toFixed(1)}px`);
    cursorGlow.style.left = `${x}px`;
    cursorGlow.style.top = `${y}px`;
  }

  window.addEventListener("pointermove", (e) => updateParallax(e.clientX, e.clientY), { passive: true });
  window.addEventListener("touchmove", (e) => {
    if (e.touches[0]) updateParallax(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  /* ── Helpers ── */
  function clearSceneTimers() {
    sceneTimers.forEach((id) => clearTimeout(id));
    sceneTimers = [];
    if (catchSpawner) {
      clearInterval(catchSpawner);
      catchSpawner = null;
    }
  }

  function showWhisper(text, ms = 2800) {
    clearTimeout(toastTimer);
    whisperToast.textContent = text;
    whisperToast.classList.remove("hidden");
    toastTimer = setTimeout(() => whisperToast.classList.add("hidden"), ms);
  }

  function spawnRippleAndSpark(x, y, emoji = "✨") {
    const ripple = document.createElement("span");
    ripple.className = "tap-ripple";
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    lanternLayer.appendChild(ripple);
    setTimeout(() => ripple.remove(), 800);

    const el = document.createElement("span");
    el.className = "sky-lantern";
    el.textContent = emoji;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty("--sway", `${(Math.random() - 0.5) * 120}px`);
    el.style.setProperty("--dur", `${2.8 + Math.random() * 1.8}s`);
    lanternLayer.appendChild(el);
    setTimeout(() => el.remove(), 5000);
  }

  /* ── Render Any Scene (stays until USER clicks Next!) ── */
  function showAct(index) {
    clearSceneTimers();
    actIndex = Math.max(0, Math.min(acts.length - 1, index));
    const act = acts[actIndex];

    stage.style.background = act.bgTone;
    audio.setSlotForScene(act.musicSlot);
    worldMount.innerHTML = window.BestieScenes.renderWorld(act.id);

    if (sceneStamp) {
      sceneStamp.textContent = "";
    }

    // Transparent realistic character cutouts / SVG fallback
    charStage.innerHTML = "";
    (act.characters || []).forEach((ch) => {
      const rig = window.BestieCharacters.createCharacterElement(ch, act.id);
      rig.addEventListener("click", (e) => {
        e.stopPropagation();
        rig.classList.remove("is-happy-hop");
        void rig.offsetWidth;
        rig.classList.add("is-happy-hop");
        audio.playHotspot();
        spawnRippleAndSpark(e.clientX, e.clientY, ch.who === "ponmani" ? "💙" : "💜");
        const line = act.tapLines?.[ch.who];
        if (line) showWhisper(line);
      });
      charStage.appendChild(rig);
    });

    // Clear & repopulate interactive props + chat bubbles
    interactiveLayer.innerHTML = "";
    chatLayer.innerHTML = "";

    // Custom interactive screenplay for 6th std (Screen 2)
    if (act.id === "std6") {
      renderScreenplay6th(act);
      return;
    }

    // Custom interactive screenplay for VK School conversation (Screen 3)
    if (act.id === "std7") {
      renderScreenplayVK(act);
      return;
    }

    // Custom interactive screenplay for "The tough time" (Screen 4)
    if (act.id === "std8to10") {
      renderScreenplayToughTime(act);
      return;
    }

    // Custom interactive screenplay for "During college time" (Screen 5)
    if (act.id === "std11to12") {
      renderScreenplayCollege(act);
      return;
    }

    // Custom 6-part animated college "atrocities" showcase (Screen 6)
    if (act.id === "college") {
      renderScreenplayAtrocities(act);
      return;
    }

    // Custom goodbye conversation: Appu leaving for Hyderabad (Screen 7)
    if (act.id === "work") {
      renderScreenplayHyderabad(act);
      return;
    }

    // Screen 8: Animated 3D memory slides with captions + "Our album" button
    if (act.id === "finale") {
      renderScreenplaySlider(act, "memories");
      return;
    }

    (act.sparks || []).forEach((sp) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "scene-spark";
      btn.style.left = `${sp.x}%`;
      btn.style.top = `${sp.y}%`;
      btn.textContent = sp.icon;
      btn.setAttribute("aria-label", sp.note);
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        audio.playHotspot();
        spawnRippleAndSpark(e.clientX, e.clientY, sp.icon);
        showWhisper(sp.note, 3400);
      });
      interactiveLayer.appendChild(btn);
    });

    (act.chatPops || []).forEach((msg, idx) => {
      const t = setTimeout(() => {
        const bubble = document.createElement("div");
        bubble.className = `film-chat-pop ${msg.from === "Appu" ? "from-appu" : ""}`;
        bubble.innerHTML = `<small>${msg.from.toUpperCase()}</small>${msg.text}`;
        chatLayer.appendChild(bubble);
        if (started) audio.playClick();
      }, 650 + idx * 1450);
      sceneTimers.push(t);
    });

    if (act.catchable && Array.isArray(act.catchItems)) {
      const spawnOrb = () => {
        if (acts[actIndex]?.id !== act.id) return;
        const orb = document.createElement("button");
        orb.type = "button";
        orb.className = "catch-orb";
        const emoji = act.catchItems[Math.floor(Math.random() * act.catchItems.length)];
        orb.textContent = emoji;
        orb.style.left = `${10 + Math.random() * 80}%`;
        orb.style.setProperty("--drift", `${(Math.random() - 0.5) * 90}px`);
        orb.style.setProperty("--fall-dur", `${5.6 + Math.random() * 2.2}s`);
        orb.addEventListener("click", (e) => {
          e.stopPropagation();
          caughtCount += 1;
          audio.playCatch();
          spawnRippleAndSpark(e.clientX, e.clientY, "✨");
          showWhisper(`Caught ${emoji}! ${caughtCount} memor${caughtCount === 1 ? "y" : "ies"} kept 💜`, 1800);
          orb.remove();
        });
        interactiveLayer.appendChild(orb);
        setTimeout(() => orb.remove(), 8200);
      };
      spawnOrb();
      catchSpawner = setInterval(spawnOrb, 1800);
    }

    if (act.isFinale) {
      const cake = document.getElementById("finaleCake");
      if (cake) {
        cake.addEventListener("click", (e) => {
          e.stopPropagation();
          audio.playHug();
          for (let i = 0; i < 8; i += 1) {
            spawnRippleAndSpark(e.clientX + (Math.random() - 0.5) * 110, e.clientY, i % 2 ? "🏮" : "💜");
          }
          showWhisper("Every birthday, every gift, every candle — always with you, Appu.", 3600);
        });
      }
      for (let i = 0; i < 4; i += 1) {
        sceneTimers.push(
          setTimeout(() => spawnRippleAndSpark(window.innerWidth * (0.2 + Math.random() * 0.6), window.innerHeight * 0.78, "🏮"), i * 450)
        );
      }
    }

    // Vivid story narration (all lines fade in gently and stay visible to read comfortably!)
    narrationBlock.innerHTML = "";
    (act.narration || []).forEach((line, i) => {
      const p = document.createElement("p");
      p.className = "narration-line";
      if (act.isFinale && i === act.narration.length - 1) p.classList.add("is-love");
      p.textContent = line;
      p.style.animationDelay = `${i * 380}ms`;
      narrationBlock.appendChild(p);
    });

    // Restore manual buttons on all non-custom screens
    prevActBtn.classList.toggle("hidden", actIndex === 0);
    nextActBtn.classList.remove("hidden");
    nextActLabel.textContent = act.nextLabel || "Next moment →";

    // Update top progress fills
    fills.forEach((f, i) => {
      f.style.width = i <= actIndex ? "100%" : "0%";
    });
  }

  /* ── Helper to mount a 3D transparent character with graceful fallback ── */
  function create3DImg(src, fallbackSrc, alt, cls = "duo-3d-img") {
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt;
    img.className = cls;
    img.draggable = false;
    if (fallbackSrc) {
      img.addEventListener("error", () => {
        if (img.dataset.fellBack) return;
        img.dataset.fellBack = "1";
        img.src = fallbackSrc;
      });
    }
    return img;
  }

  function createDuoRig(src, alt, extraClass = "", fallbackSrc = "characters/duo-college.png") {
    const rig = document.createElement("div");
    rig.className = `duo-rig ${extraClass}`;
    rig.setAttribute("role", "button");
    rig.setAttribute("tabindex", "0");
    rig.setAttribute("aria-label", alt);
    rig.appendChild(create3DImg(src, fallbackSrc, alt, "duo-3d-img"));
    return rig;
  }

  function createSoloRig(src, fallbackSrc, alt, extraClass = "") {
    const rig = document.createElement("div");
    rig.className = `solo-3d-rig ${extraClass}`;
    rig.setAttribute("role", "button");
    rig.setAttribute("tabindex", "0");
    rig.setAttribute("aria-label", alt);
    rig.appendChild(create3DImg(src, fallbackSrc, alt, "solo-3d-img"));
    return rig;
  }

  /* ── Emotion-driven Emoji Flow across screen ── */
  function flowEmotionEmojis(emojis, count = 8, fall = false) {
    for (let i = 0; i < count; i += 1) {
      setTimeout(() => {
        const el = document.createElement("span");
        el.className = fall ? "emo-fall" : "sky-lantern";
        el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        el.style.left = `${8 + Math.random() * 84}vw`;
        el.style.top = fall ? `-36px` : `${55 + Math.random() * 30}vh`;
        el.style.setProperty("--sway", `${(Math.random() - 0.5) * 110}px`);
        el.style.setProperty("--dur", `${2.8 + Math.random() * 1.9}s`);
        el.style.fontSize = `${1.3 + Math.random() * 0.9}rem`;
        lanternLayer.appendChild(el);
        setTimeout(() => el.remove(), 5200);
      }, i * 110);
    }
  }

  /* ── Screenplay 2: Interactive 6th Std Moment (3D School Duo) ── */
  function renderScreenplay6th(act) {
    charStage.innerHTML = "";
    narrationBlock.innerHTML = "";
    prevActBtn.classList.add("hidden");
    nextActBtn.classList.add("hidden");

    const memories = [
      { text: "We used to speak only english.", dir: "from-left", num: "01", icon: "💬" },
      { text: "We afraid of Caterpillar and ran to class.", dir: "from-right", num: "02", icon: "🐛" },
      { text: "Abdul kalam and Dance performance.", dir: "from-bottom", num: "03", icon: "✨" }
    ];
    let revealed = 0;

    const aura = document.createElement("div");
    aura.className = "sp6-aura";
    aura.innerHTML = `<span class="sp6-mote m1">✦</span><span class="sp6-mote m2">✧</span><span class="sp6-mote m3">✦</span><span class="sp6-mote m4">·</span><span class="sp6-mote m5">✧</span>`;
    interactiveLayer.appendChild(aura);

    const duoRig = createDuoRig("characters/duo-school.png", "Ponmani and Appu in school uniform", "duo-bottom-center");
    duoRig.addEventListener("click", (e) => {
      e.stopPropagation();
      duoRig.classList.remove("is-happy-hop");
      void duoRig.offsetWidth;
      duoRig.classList.add("is-happy-hop");
      audio.playHotspot();
      spawnRippleAndSpark(e.clientX, e.clientY, "💙");
    });
    charStage.appendChild(duoRig);

    const box = document.createElement("div");
    box.className = "sp6-stage";
    box.innerHTML = `
      <div class="sp6-prompt" id="sp6Prompt">
        <p class="sp6-ask">Do you remember this</p>
        <button type="button" class="sp6-point-btn" id="sp6PointBtn" aria-label="Show memories">👉</button>
      </div>
      <div class="sp6-together hidden" id="sp6Together">
        <div class="sp6-heading-wrap">
          <h2 class="sp6-heading">During 6th std</h2>
          <span class="sp6-flourish" aria-hidden="true"></span>
        </div>
        <div class="sp6-memories" id="sp6Memories"></div>
        <button type="button" class="sp6-heart-btn" id="sp6HeartBtn" aria-label="Reveal memory">❤️</button>
        <button type="button" class="cinematic-next-btn sp6-next-btn hidden" id="sp6NextBtn">Wanna hear next story</button>
      </div>
    `;
    interactiveLayer.appendChild(box);

    const promptEl = box.querySelector("#sp6Prompt");
    const pointBtn = box.querySelector("#sp6PointBtn");
    const togetherEl = box.querySelector("#sp6Together");
    const memoriesEl = box.querySelector("#sp6Memories");
    const heartBtn = box.querySelector("#sp6HeartBtn");
    const nextBtn = box.querySelector("#sp6NextBtn");

    pointBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.playHotspot();
      spawnRippleAndSpark(e.clientX, e.clientY, "✨");
      promptEl.classList.add("hidden");
      aura.classList.add("is-wide");
      duoRig.classList.add("duo-low");
      togetherEl.classList.remove("hidden");
    });

    heartBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (revealed >= memories.length) return;
      const item = memories[revealed];
      const line = document.createElement("p");
      line.className = `sp6-memory-line ${item.dir}`;
      line.innerHTML = `<span class="sp6-num">${item.num}</span><span class="sp6-txt">${item.text}</span><span class="sp6-ico" aria-hidden="true">${item.icon}</span>`;
      memoriesEl.appendChild(line);

      spawnRippleAndSpark(e.clientX, e.clientY, revealed === memories.length - 1 ? "✨" : "❤️");
      audio.playTone(580 + revealed * 110, 0.2, "sine", 0.045, 760 + revealed * 110);
      revealed += 1;

      if (revealed >= memories.length) {
        heartBtn.classList.add("hidden");
        nextBtn.classList.remove("hidden");
        audio.playSparkle();
        for (let i = 0; i < 6; i += 1) {
          setTimeout(() => {
            spawnRippleAndSpark(
              window.innerWidth * (0.2 + Math.random() * 0.6),
              window.innerHeight * (0.45 + Math.random() * 0.25),
              i % 2 ? "✨" : "💛"
            );
          }, i * 110);
        }
      }
    });

    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.playSwipe();
      showAct(1);
    });
  }

  /* ── Screenplay 3: "During VK school" Live Turn-by-Turn Conversation (3D School Duo) ── */
  function renderScreenplayVK(act) {
    charStage.innerHTML = "";
    narrationBlock.innerHTML = "";
    prevActBtn.classList.add("hidden");
    nextActBtn.classList.add("hidden");

    const script = [
      { who: "ponmani", text: "We used to play Maram thottu.", icon: "🌳" },
      { who: "appu", text: "during lunch,right?", icon: "🍱" },
      { who: "ponmani", text: "Remember our Maths mam?", icon: "📐" },
      { who: "appu", text: "Jothi mam?", icon: "😄" },
      { who: "ponmani", text: "Remember our Old frds?", icon: "🫶" },
      { who: "appu", text: "Yeah some of them!", icon: "🫂" },
      { who: "ponmani", text: "Golden Days", icon: "✨" },
      { who: "appu", text: "I accept", icon: "💖" }
    ];
    let turn = 0;

    const aura = document.createElement("div");
    aura.className = "sp6-aura";
    aura.innerHTML = `<span class="sp6-mote m1">✦</span><span class="sp6-mote m2">✧</span><span class="sp6-mote m3">✦</span><span class="sp6-mote m4">·</span><span class="sp6-mote m5">✧</span>`;
    interactiveLayer.appendChild(aura);

    const duoRig = createDuoRig("characters/duo-vk-school.png", "Ponmani and Appu grown up at VK School", "duo-bottom-center", "characters/duo-school.png");
    charStage.appendChild(duoRig);

    const box = document.createElement("div");
    box.className = "vk-stage";
    box.innerHTML = `
      <div class="vk-intro" id="vkIntro">
        <button type="button" class="cinematic-next-btn vk-start-btn" id="vkStartBtn">Our Golden days-&gt;</button>
      </div>
      <div class="vk-convo hidden" id="vkConvo">
        <div class="sp6-heading-wrap vk-heading-wrap">
          <h2 class="sp6-heading">During VK school</h2>
          <span class="sp6-flourish" aria-hidden="true"></span>
        </div>
        <div class="vk-chat-feed" id="vkChatFeed"></div>
        <div class="vk-speaker-row" id="vkSpeakerRow">
          <button type="button" class="vk-speak-btn vk-btn-p" id="vkBtnP">
            <span class="vk-btn-dot"></span> Ponmani 💬
          </button>
          <button type="button" class="vk-speak-btn vk-btn-a" id="vkBtnA" disabled>
            Appu 💬 <span class="vk-btn-dot"></span>
          </button>
        </div>
        <button type="button" class="cinematic-next-btn vk-next-btn hidden" id="vkNextBtn">Continue our story →</button>
      </div>
    `;
    interactiveLayer.appendChild(box);

    const introEl = box.querySelector("#vkIntro");
    const startBtn = box.querySelector("#vkStartBtn");
    const convoEl = box.querySelector("#vkConvo");
    const feedEl = box.querySelector("#vkChatFeed");
    const speakerRow = box.querySelector("#vkSpeakerRow");
    const btnP = box.querySelector("#vkBtnP");
    const btnA = box.querySelector("#vkBtnA");
    const nextBtn = box.querySelector("#vkNextBtn");

    function syncTurnButtons() {
      if (turn >= script.length) {
        speakerRow.classList.add("hidden");
        nextBtn.classList.remove("hidden");
        audio.playSparkle();
        for (let i = 0; i < 6; i += 1) {
          setTimeout(() => {
            spawnRippleAndSpark(
              window.innerWidth * (0.18 + Math.random() * 0.64),
              window.innerHeight * (0.42 + Math.random() * 0.28),
              i % 2 ? "✨" : "💖"
            );
          }, i * 100);
        }
        return;
      }
      const pActive = script[turn].who === "ponmani";
      btnP.disabled = !pActive;
      btnA.disabled = pActive;
      btnP.classList.toggle("is-turn", pActive);
      btnA.classList.toggle("is-turn", !pActive);
    }

    function speak(who, btnEl) {
      if (turn >= script.length || script[turn].who !== who) return;
      const entry = script[turn];
      duoRig.classList.remove("is-happy-hop");
      void duoRig.offsetWidth;
      duoRig.classList.add("is-happy-hop");

      const bubble = document.createElement("div");
      bubble.className = `vk-bubble ${who === "ponmani" ? "vk-left" : "vk-right"}`;
      bubble.innerHTML = `
        <span class="vk-bubble-icon" aria-hidden="true">${entry.icon}</span>
        <div class="vk-bubble-body">
          <small>${who === "ponmani" ? "Ponmani" : "Annamol"}</small>
          <p>${entry.text}</p>
        </div>
      `;
      feedEl.appendChild(bubble);
      feedEl.scrollTo({ top: feedEl.scrollHeight, behavior: "smooth" });

      const r = btnEl.getBoundingClientRect();
      spawnRippleAndSpark(r.left + r.width / 2, r.top, entry.icon);
      audio.playTone(who === "ponmani" ? 560 + turn * 28 : 660 + turn * 28, 0.16, "sine", 0.042, 820);

      turn += 1;
      syncTurnButtons();
    }

    startBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.playHotspot();
      spawnRippleAndSpark(e.clientX, e.clientY, "✨");
      introEl.classList.add("hidden");
      aura.classList.add("is-wide");
      duoRig.classList.add("duo-low");
      convoEl.classList.remove("hidden");
      syncTurnButtons();
    });

    btnP.addEventListener("click", (e) => { e.stopPropagation(); speak("ponmani", btnP); });
    btnA.addEventListener("click", (e) => { e.stopPropagation(); speak("appu", btnA); });
    nextBtn.addEventListener("click", (e) => { e.stopPropagation(); audio.playSwipe(); showAct(2); });
  }

  /* ── Screenplay 4: "The tough time" (Separate 3D Ponmani & Appu turned opposite sides texting!) ── */
  function renderScreenplayToughTime(act) {
    charStage.innerHTML = "";
    narrationBlock.innerHTML = "";
    prevActBtn.classList.add("hidden");
    nextActBtn.classList.add("hidden");

    audio.setSlotForScene("emotional");
    worldMount.innerHTML = window.BestieScenes.renderWorld("std11to12");

    const script = [
      { who: "ponmani", text: "I am struggling.", icon: "🌧️", mood: "dim", emojis: ["🌧️", "💧", "😔"], fall: true },
      { who: "appu", text: "Me too.", icon: "🥀", mood: "dim", emojis: ["🥀", "💧", "🫂"], fall: true },
      { who: "ponmani", text: "I am in pain.", icon: "💔", mood: "dim", emojis: ["💔", "💧", "🌧️"], fall: true },
      { who: "appu", text: "Me too da.", icon: "🫂", mood: "heal", emojis: ["🫂", "🤍", "💙"], fall: false },
      { who: "ponmani", text: "Lets heal.", icon: "🌱", mood: "heal", emojis: ["🌱", "✨", "💚"], fall: false },
      { who: "appu", text: "sure ma.", icon: "🤍", mood: "heal", emojis: ["🤍", "🫂", "✨"], fall: false },
      { who: "ponmani", text: "I May come back to Tiruppur.", icon: "🚆", mood: "warm", emojis: ["🚆", "✨", "🏠"], fall: false },
      { who: "appu", text: "Oh really.", icon: "😮", mood: "warm", emojis: ["😮", "✨", "💛"], fall: false },
      { who: "ponmani", text: "Let's join in same college.", icon: "🎓", mood: "warm", emojis: ["🎓", "✨", "🙌"], fall: false },
      { who: "appu", text: "i may not.", icon: "🥺", mood: "dim", emojis: ["🥺", "💧", "💔"], fall: true },
      { who: "ponmani", text: "I will miss you.", icon: "💌", mood: "dim", emojis: ["💌", "🥺", "💜"], fall: false },
      { who: "appu", text: "Surprise. We are in the same college.", icon: "🎉", mood: "joy", emojis: ["🎉", "✨", "💖", "🥳"], fall: false, surprise: true },
      { who: "ponmani", text: "Aww, Thank you!", icon: "🥹", mood: "joy", emojis: ["🥹", "💜", "💙", "✨"], fall: false }
    ];
    let idx = 0;

    // Separate 3D characters facing opposite sides in different cities!
    const ponmaniRig = createSoloRig("characters/ponmani-texting-3d.png", "characters/ponmani-college.png", "Ponmani texting in another city", "solo-tt-left");
    const appuRig = createSoloRig("characters/appu-texting-3d.png", "characters/appu-school.png", "Appu texting in another city", "solo-tt-right");
    charStage.appendChild(ponmaniRig);
    charStage.appendChild(appuRig);

    const citySplit = document.createElement("div");
    citySplit.className = "tt-city-divider";
    citySplit.setAttribute("aria-hidden", "true");
    interactiveLayer.appendChild(citySplit);

    const box = document.createElement("div");
    box.className = "tt-stage";
    box.innerHTML = `
      <div class="sp6-heading-wrap tt-heading-wrap">
        <h2 class="sp6-heading">The tough time</h2>
        <span class="sp6-flourish" aria-hidden="true"></span>
      </div>
      <div class="tt-signal-bar" id="ttSignalBar">
        <span class="tt-pin">City A • Ponmani</span>
        <span class="tt-wire"><i class="tt-dot"></i></span>
        <span class="tt-pin">Appu • City B</span>
      </div>
      <div class="tt-phone-card" id="ttPhoneCard">
        <div class="tt-phone-notch" aria-hidden="true"></div>
        <div class="tt-stream" id="ttStream">
          <p class="tt-empty-hint" id="ttEmptyHint">tap below to start their text…</p>
        </div>
      </div>
      <div class="tt-controls" id="ttControls">
        <button type="button" class="vk-speak-btn vk-btn-p is-turn" id="ttBtnP">
          <span class="vk-btn-dot"></span> Ponmani 📱
        </button>
        <button type="button" class="vk-speak-btn vk-btn-a" id="ttBtnA" disabled>
          Appu 📱 <span class="vk-btn-dot"></span>
        </button>
      </div>
      <button type="button" class="cinematic-next-btn tt-next-btn hidden" id="ttNextBtn">
        During our college time
      </button>
    `;
    interactiveLayer.appendChild(box);

    const signalBar = box.querySelector("#ttSignalBar");
    const phoneCard = box.querySelector("#ttPhoneCard");
    const streamEl = box.querySelector("#ttStream");
    const emptyHint = box.querySelector("#ttEmptyHint");
    const controlsEl = box.querySelector("#ttControls");
    const btnP = box.querySelector("#ttBtnP");
    const btnA = box.querySelector("#ttBtnA");
    const nextBtn = box.querySelector("#ttNextBtn");

    function updateTurn() {
      if (idx >= script.length) {
        controlsEl.classList.add("hidden");
        nextBtn.classList.remove("hidden");
        ponmaniRig.classList.remove("is-speaking");
        appuRig.classList.remove("is-speaking");
        audio.playSparkle();
        return;
      }
      const pActive = script[idx].who === "ponmani";
      btnP.disabled = !pActive;
      btnA.disabled = pActive;
      btnP.classList.toggle("is-turn", pActive);
      btnA.classList.toggle("is-turn", !pActive);
      ponmaniRig.classList.toggle("is-speaking", pActive);
      appuRig.classList.toggle("is-speaking", !pActive);
    }

    function sendText(who, sourceEl) {
      if (idx >= script.length || script[idx].who !== who) return;
      if (emptyHint) emptyHint.remove();
      const item = script[idx];
      phoneCard.dataset.mood = item.mood;

      const rig = who === "ponmani" ? ponmaniRig : appuRig;
      rig.classList.remove("is-happy-hop");
      void rig.offsetWidth;
      rig.classList.add("is-happy-hop");

      const row = document.createElement("div");
      row.className = `tt-msg ${who === "ponmani" ? "tt-p" : "tt-a"} ${item.surprise ? "is-surprise" : ""}`;
      row.innerHTML = `<span class="tt-msg-who">${who === "ponmani" ? "P" : "A"}</span><span class="tt-msg-text">${item.text}</span><span class="tt-msg-ico" aria-hidden="true">${item.icon}</span>`;
      streamEl.appendChild(row);
      streamEl.scrollTo({ top: streamEl.scrollHeight, behavior: "smooth" });

      // Flow emotion-matched emojis across the whole screen!
      flowEmotionEmojis(item.emojis, item.surprise ? 16 : 7, item.fall);

      if (item.surprise) {
        signalBar.classList.add("is-united");
        citySplit.classList.add("is-gone");
        ponmaniRig.classList.add("solo-reunited-l");
        appuRig.classList.add("solo-reunited-r");
        stage.style.background = "linear-gradient(180deg, #1a2d52 0%, #3a4f73 48%, #9c6f6d 80%, #e6be8c 100%)";
        audio.setSlotForScene("happy");
        audio.playHug();
      } else {
        const freq = item.mood === "dim" ? 410 : item.mood === "heal" ? 520 : 620;
        audio.playTone(freq, 0.17, "sine", 0.038, freq + 110);
      }

      idx += 1;
      updateTurn();
    }

    btnP.addEventListener("click", (e) => { e.stopPropagation(); sendText("ponmani", btnP); });
    btnA.addEventListener("click", (e) => { e.stopPropagation(); sendText("appu", btnA); });
    ponmaniRig.addEventListener("click", (e) => { e.stopPropagation(); if (idx < script.length && script[idx].who === "ponmani") sendText("ponmani", btnP); });
    appuRig.addEventListener("click", (e) => { e.stopPropagation(); if (idx < script.length && script[idx].who === "appu") sendText("appu", btnA); });
    nextBtn.addEventListener("click", (e) => { e.stopPropagation(); audio.playSwipe(); showAct(3); });
    updateTurn();
  }

  /* ── Screenplay 5: "During college time" (ONLY Ponmani searches → Appu appears at BSc IT!) ── */
  function renderScreenplayCollege(act) {
    charStage.innerHTML = "";
    narrationBlock.innerHTML = "";
    prevActBtn.classList.add("hidden");
    nextActBtn.classList.add("hidden");

    audio.setSlotForScene("happy");
    worldMount.innerHTML = window.BestieScenes.renderWorld("std8to10");

    const script = [
      { who: "ponmani", text: "When did you choose BSC IT?", icon: "😲" },
      { who: "appu", text: "When did you choose BSC CS?", icon: "😳" },
      { who: "ponmani", text: "So we are not from the same class?", icon: "🥺" },
      { who: "appu", text: "We can still connect during break ma.", icon: "☕" },
      { who: "ponmani", text: "Yeah, Lets meet daily atleast.", icon: "🤝" },
      { who: "appu", text: "Of course, chello.", icon: "💖" },
      { who: "ponmani", text: "You wanna see our atrocities", icon: "😏" },
      { who: "appu", text: "Yeah", icon: "🔥" }
    ];
    let turn = 0;

    const aura = document.createElement("div");
    aura.className = "sp6-aura";
    interactiveLayer.appendChild(aura);

    const flash = document.createElement("div");
    flash.className = "clg-shock-flash";
    interactiveLayer.appendChild(flash);

    // ONLY Ponmani solo 3D image pacing left ↔ right searching for Appu!
    const ponmaniRig = createSoloRig("characters/ponmani-college-3d.png", "characters/ponmani-college.png", "Ponmani searching for Appu", "solo-searching");
    const searchBadge = document.createElement("span");
    searchBadge.className = "clg-search-badge";
    searchBadge.textContent = "🔍 Finding Appu…";
    ponmaniRig.appendChild(searchBadge);
    charStage.appendChild(ponmaniRig);

    const box = document.createElement("div");
    box.className = "clg-stage";
    box.innerHTML = `
      <div class="sp6-heading-wrap clg-heading-wrap">
        <h2 class="sp6-heading">During college time</h2>
        <span class="sp6-flourish" aria-hidden="true"></span>
      </div>
      <div class="clg-doors hidden" id="clgDoors">
        <div class="clg-door door-cs"><span class="door-plate">BSc CS</span><span class="door-knob"></span></div>
        <div class="clg-door door-it"><span class="door-plate">BSc IT</span><span class="door-knob"></span></div>
      </div>
      <div class="clg-find-wrap" id="clgFindWrap">
        <button type="button" class="cinematic-next-btn clg-find-btn" id="clgFindBtn">Find Appu 🔍</button>
      </div>
      <div class="clg-convo hidden" id="clgConvo">
        <div class="clg-feed" id="clgFeed"></div>
        <div class="vk-speaker-row" id="clgSpeakerRow">
          <button type="button" class="vk-speak-btn vk-btn-p is-turn" id="clgBtnP">
            <span class="vk-btn-dot"></span> Ponmani 💬
          </button>
          <button type="button" class="vk-speak-btn vk-btn-a" id="clgBtnA" disabled>
            Appu 💬 <span class="vk-btn-dot"></span>
          </button>
        </div>
        <button type="button" class="cinematic-next-btn tt-next-btn hidden" id="clgNextBtn">See our atrocities →</button>
      </div>
    `;
    interactiveLayer.appendChild(box);

    const doorsEl = box.querySelector("#clgDoors");
    const findWrap = box.querySelector("#clgFindWrap");
    const findBtn = box.querySelector("#clgFindBtn");
    const convoEl = box.querySelector("#clgConvo");
    const feedEl = box.querySelector("#clgFeed");
    const speakerRow = box.querySelector("#clgSpeakerRow");
    const btnP = box.querySelector("#clgBtnP");
    const btnA = box.querySelector("#clgBtnA");
    const nextBtn = box.querySelector("#clgNextBtn");

    let appuRig = null;

    function syncTurn() {
      if (turn >= script.length) {
        speakerRow.classList.add("hidden");
        nextBtn.classList.remove("hidden");
        ponmaniRig.classList.remove("is-speaking");
        if (appuRig) appuRig.classList.remove("is-speaking");
        audio.playSparkle();
        flowEmotionEmojis(["🔥", "✨", "💜"], 10, false);
        return;
      }
      const pActive = script[turn].who === "ponmani";
      btnP.disabled = !pActive;
      btnA.disabled = pActive;
      btnP.classList.toggle("is-turn", pActive);
      btnA.classList.toggle("is-turn", !pActive);
      ponmaniRig.classList.toggle("is-speaking", pActive);
      if (appuRig) appuRig.classList.toggle("is-speaking", !pActive);
    }

    function speak(who, el) {
      if (turn >= script.length || script[turn].who !== who) return;
      const entry = script[turn];
      const rig = who === "ponmani" ? ponmaniRig : appuRig;
      if (rig) {
        rig.classList.remove("is-happy-hop");
        void rig.offsetWidth;
        rig.classList.add("is-happy-hop");
      }

      const line = document.createElement("div");
      line.className = `clg-line ${who === "ponmani" ? "clg-p" : "clg-a"}`;
      line.innerHTML = `<span class="clg-line-ico" aria-hidden="true">${entry.icon}</span><span class="clg-line-txt">${entry.text}</span>`;
      feedEl.appendChild(line);
      feedEl.scrollTo({ top: feedEl.scrollHeight, behavior: "smooth" });

      const r = el.getBoundingClientRect();
      spawnRippleAndSpark(r.left + r.width / 2, r.top, entry.icon);
      audio.playTone(who === "ponmani" ? 540 + turn * 26 : 640 + turn * 26, 0.16, "sine", 0.042, 820);

      turn += 1;
      syncTurn();
    }

    findBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      findWrap.classList.add("hidden");
      searchBadge.remove();
      aura.classList.add("is-wide");
      doorsEl.classList.remove("hidden");

      flash.classList.add("is-flash");
      audio.playOops();
      setTimeout(() => audio.playSparkle(), 280);

      ponmaniRig.classList.remove("solo-searching");
      ponmaniRig.classList.add("solo-clg-left", "is-shocked");
      setTimeout(() => ponmaniRig.classList.remove("is-shocked"), 900);

      appuRig = createSoloRig("characters/appu-college-3d.png", "characters/appu-school.png", "Appu near BSc IT classroom", "solo-clg-right");
      charStage.appendChild(appuRig);

      ponmaniRig.addEventListener("click", (ev) => { ev.stopPropagation(); if (turn < script.length && script[turn].who === "ponmani") speak("ponmani", btnP); });
      appuRig.addEventListener("click", (ev) => { ev.stopPropagation(); if (turn < script.length && script[turn].who === "appu") speak("appu", btnA); });

      const shockTag = document.createElement("span");
      shockTag.className = "clg-shock-pop";
      shockTag.textContent = "😲!";
      ponmaniRig.appendChild(shockTag);
      setTimeout(() => shockTag.remove(), 1400);

      convoEl.classList.remove("hidden");
      syncTurn();
    });

    btnP.addEventListener("click", (e) => { e.stopPropagation(); speak("ponmani", btnP); });
    btnA.addEventListener("click", (e) => { e.stopPropagation(); speak("appu", btnA); });
    nextBtn.addEventListener("click", (e) => { e.stopPropagation(); audio.playSwipe(); showAct(4); });
  }

  /* ── Screenplay 6: All 6 College "Atrocities" Visual Tabs (NO skip btn inside tabs!) ── */
  function renderScreenplayAtrocities(act) {
    const parts = [
      {
        id: "lunch",
        tab: "Lunch",
        title: "Lunch under the tree shadow",
        sub: "Two small tiffins, endless food swaps & shade.",
        img: "characters/atr-lunch.png",
        fallback: "characters/duo-college.png",
        world: "college",
        motion: "atr-bounce-soft",
        tone: "linear-gradient(180deg, #142442 0%, #243b5e 52%, #595567 80%, #be9670 100%)",
        decorHTML: `
          <div class="atr-lunch-mat">
            <button type="button" class="atr-tiffin" id="atrTiffin1" title="Tap to share food!">🍱<span class="atr-steam"></span></button>
            <button type="button" class="atr-tiffin" id="atrTiffin2" title="Tap to share food!">🍛<span class="atr-steam"></span></button>
          </div>
          <div class="tt-leaves">${Array.from({ length: 6 }, (_, i) => `<span class="tt-leaf l${i + 1}">🍃</span>`).join("")}</div>`
      },
      {
        id: "corridor",
        tab: "Corridor",
        title: "Roaming in the corridor",
        sub: "Walking side-by-side like we owned every arch.",
        img: "characters/atr-corridor.png",
        fallback: "characters/duo-college.png",
        world: "std8to10",
        motion: "atr-walk-loop",
        tone: "linear-gradient(180deg, #162749 0%, #2c4166 50%, #7d5963 82%, #c99e76 100%)",
        decorHTML: `
          <div class="atr-corridor-track" aria-hidden="true"><div class="atr-arch-strip"></div></div>
          <div class="atr-float-icons"><span class="af1">😂</span><span class="af2">💬</span><span class="af3">✨</span><span class="af4">🤭</span></div>`
      },
      {
        id: "canteen",
        tab: "Canteen",
        title: "Going canteen together",
        sub: "Steaming chai, crispy snacks & zero hurry.",
        img: "characters/atr-canteen.png",
        fallback: "characters/duo-college.png",
        world: "std6",
        motion: "atr-bounce-happy",
        tone: "linear-gradient(180deg, #18233f 0%, #3a3856 50%, #86565c 80%, #d8ad7c 100%)",
        decorHTML: `
          <div class="atr-awning" aria-hidden="true"><span>CANTEEN</span></div>
          <div class="atr-counter">
            <button type="button" class="atr-snack" id="atrChaiBtn" title="Clink cups!">☕<span class="atr-steam"></span></button>
            <button type="button" class="atr-snack" id="atrSnackBtn" title="Share snack!">🥟</button>
            <button type="button" class="atr-snack" id="atrChaiBtn2" title="Clink cups!">☕<span class="atr-steam"></span></button>
          </div>`
      },
      {
        id: "dance",
        tab: "Dance",
        title: "Dancing during festivals",
        sub: "Lights up, garlands swaying, pure unstoppable joy.",
        img: "characters/atr-dance.png",
        fallback: "characters/duo-college.png",
        world: "finale",
        motion: "atr-dance-loop",
        tone: "linear-gradient(180deg, #182144 0%, #3b2d52 46%, #8d4d60 78%, #e2b47f 100%)",
        decorHTML: `
          <div class="atr-spotlights" aria-hidden="true"><span class="atr-beam b1"></span><span class="atr-beam b2"></span></div>
          <div class="atr-garland" aria-hidden="true">🌼 ✦ 🌺 ✦ 🌼 ✦ 🌺 ✦ 🌼</div>
          <div class="atr-confetti">${Array.from({ length: 10 }, (_, i) => `<span class="atr-pet p${i + 1}">${i % 2 ? "🌼" : "✨"}</span>`).join("")}</div>`
      },
      {
        id: "saree",
        tab: "Sarees",
        title: "Slaying in sarees",
        sub: "Golden zari, malli poo & total main-character energy.",
        img: "characters/duo-saree.png",
        fallback: "characters/duo-saree.png",
        world: "intro",
        motion: "atr-slay-sway",
        tone: "linear-gradient(180deg, #162342 0%, #34345c 45%, #864f62 78%, #e8be8c 100%)",
        decorHTML: `
          <div class="atr-runway-glow" aria-hidden="true"></div>
          <div class="atr-flashes"><span class="fl f1">✦</span><span class="fl f2">✧</span><span class="fl f3">✦</span><span class="fl f4">🌸</span><span class="fl f5">✧</span></div>`
      },
      {
        id: "bus",
        tab: "Bus",
        title: "Standing near the bus",
        sub: "One last laugh before heading home under the dusk sky.",
        img: "characters/atr-bus.png",
        fallback: "characters/duo-college.png",
        world: "work",
        motion: "atr-wave-idle",
        tone: "linear-gradient(180deg, #121e3a 0%, #2b3859 48%, #774f60 80%, #d4a479 100%)",
        decorHTML: `
          <button type="button" class="atr-bus" id="atrBusBtn" aria-label="Tap the bus">
            <div class="bus-roof">COLLEGE BUS</div>
            <div class="bus-windows"><i></i><i></i><i></i><i></i></div>
            <div class="bus-headlight" id="atrBusLight"></div>
            <div class="bus-wheels"><span></span><span></span></div>
          </button>`
      }
    ];

    let step = 0;

    function renderPart() {
      const p = parts[step];
      charStage.innerHTML = "";
      narrationBlock.innerHTML = "";
      interactiveLayer.innerHTML = "";
      chatLayer.innerHTML = "";
      prevActBtn.classList.add("hidden");
      nextActBtn.classList.add("hidden");

      stage.style.background = p.tone;
      worldMount.innerHTML = window.BestieScenes.renderWorld(p.world);

      const decor = document.createElement("div");
      decor.className = `atr-decor atr-${p.id}`;
      decor.innerHTML = p.decorHTML;
      interactiveLayer.appendChild(decor);

      const duo = createDuoRig(p.img, p.title, `duo-bottom-center atr-duo ${p.motion}`, p.fallback);
      duo.addEventListener("click", (e) => {
        e.stopPropagation();
        duo.classList.remove("is-happy-hop");
        void duo.offsetWidth;
        duo.classList.add("is-happy-hop");
        audio.playHotspot();
        spawnRippleAndSpark(e.clientX, e.clientY, p.id === "saree" ? "👑" : p.id === "dance" ? "🌼" : "✨");
      });
      charStage.appendChild(duo);

      // Sleek visual tab switcher (NO skip to next part button inside tabs!)
      const ui = document.createElement("div");
      ui.className = "atr-ui";
      ui.innerHTML = `
        <div class="atr-tab-strip" role="tablist" aria-label="College memories">
          ${parts.map((pt, i) => `<button type="button" class="atr-tab-pill ${i === step ? "is-active" : ""}" data-step="${i}">${pt.tab}</button>`).join("")}
        </div>
        <div class="sp6-heading-wrap">
          <h2 class="sp6-heading atr-title">${p.title}</h2>
          <span class="sp6-flourish" aria-hidden="true"></span>
          <p class="atr-sub">${p.sub}</p>
        </div>
        ${step === parts.length - 1 ? `<button type="button" class="cinematic-next-btn atr-final-btn" id="atrSeeWhatBtn">See what you did</button>` : ""}
      `;
      interactiveLayer.appendChild(ui);

      const seeWhatBtn = ui.querySelector("#atrSeeWhatBtn");
      if (seeWhatBtn) {
        seeWhatBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          audio.playSwipe();
          showAct(5);
        });
      }

      ui.querySelectorAll(".atr-tab-pill").forEach((pill) => {
        pill.addEventListener("click", (e) => {
          e.stopPropagation();
          audio.playClick();
          step = Number(pill.dataset.step);
          renderPart();
        });
      });

      const foodSwap = ["🍱", "🍛", "🍜", "🥗", "🥪"];
      ["atrTiffin1", "atrTiffin2"].forEach((id) => {
        const el = decor.querySelector(`#${id}`);
        if (el) {
          el.addEventListener("click", (e) => {
            e.stopPropagation();
            const pick = foodSwap[Math.floor(Math.random() * foodSwap.length)];
            el.firstChild.textContent = pick;
            audio.playCatch();
            spawnRippleAndSpark(e.clientX, e.clientY, pick);
            showWhisper("Sharing food straight out of each other's box! 🍱");
          });
        }
      });

      ["atrChaiBtn", "atrChaiBtn2", "atrSnackBtn"].forEach((id) => {
        const el = decor.querySelector(`#${id}`);
        if (el) {
          el.addEventListener("click", (e) => {
            e.stopPropagation();
            audio.playTone(980, 0.14, "sine", 0.045, 1320);
            spawnRippleAndSpark(e.clientX, e.clientY, id.includes("Chai") ? "☕" : "✨");
            showWhisper(id.includes("Chai") ? "Cheers to canteen chai breaks! ☕" : "Best snacks taste better together!");
          });
        }
      });

      const bus = decor.querySelector("#atrBusBtn");
      if (bus) {
        bus.addEventListener("click", (e) => {
          e.stopPropagation();
          bus.classList.remove("is-honk");
          void bus.offsetWidth;
          bus.classList.add("is-honk");
          audio.playTone(330, 0.16, "triangle", 0.05, 310);
          setTimeout(() => audio.playTone(415, 0.2, "triangle", 0.04, 405), 140);
          spawnRippleAndSpark(e.clientX, e.clientY, "✨");
          showWhisper("See you tomorrow, chello! 🚌💛");
        });
      }

      if (p.id === "saree") {
        audio.playSparkle();
        flowEmotionEmojis(["✨", "🌸", "👑"], 8, false);
      }
    }

    renderPart();
  }

  /* ── Screenplay 7: Goodbye to Hyderabad (Turn-by-Turn Conversation → "So...") ── */
  function renderScreenplayHyderabad(act) {
    charStage.innerHTML = "";
    narrationBlock.innerHTML = "";
    prevActBtn.classList.add("hidden");
    nextActBtn.classList.add("hidden");

    audio.setSlotForScene("emotional");
    worldMount.innerHTML = window.BestieScenes.renderWorld("work");

    const script = [
      { who: "ponmani", text: "will you be okay alone?", icon: "🥺", emojis: ["🥺", "💙"] },
      { who: "appu", text: "Yeah i think so.", icon: "🙂", emojis: ["🙂", "✨"] },
      { who: "ponmani", text: "Don't hide if things get hard.", icon: "🫂", emojis: ["🫂", "🤍"] },
      { who: "appu", text: "I won't. You too!", icon: "🤝", emojis: ["🤝", "✨"] },
      { who: "ponmani", text: "Sure i will run to you!", icon: "🏃‍♀️", emojis: ["🏃‍♀️", "💨", "💙"] },
      { who: "appu", text: "Good gurl.", icon: "😄", emojis: ["😄", "✨"] },
      { who: "ponmani", text: "Miss you ma.", icon: "💌", emojis: ["💌", "🥺", "💜"] },
      { who: "appu", text: "me too!", icon: "💜", emojis: ["💜", "🫂"] },
      { who: "ponmani", text: "Take care, come visit me often.", icon: "🏡", emojis: ["🏡", "💛"] },
      { who: "appu", text: "Sure, i will come.", icon: "✈️", emojis: ["✈️", "✨"] },
      { who: "ponmani", text: "Will wait for you.", icon: "🕯️", emojis: ["🕯️", "🤍"] },
      { who: "appu", text: "text me often.", icon: "📱", emojis: ["📱", "💬"] },
      { who: "ponmani", text: "Sure!", icon: "💙", emojis: ["💙", "💜", "✨"] }
    ];
    let idx = 0;

    const ponmaniRig = createSoloRig("characters/ponmani-home-3d.png", "characters/ponmani-texting-3d.png", "Ponmani in Tiruppur", "solo-hyd-stay");
    const appuRig = createSoloRig("characters/appu-hyderabad-3d.png", "characters/appu-texting-3d.png", "Appu leaving for Hyderabad", "solo-hyd-leave");
    charStage.appendChild(ponmaniRig);
    charStage.appendChild(appuRig);

    const box = document.createElement("div");
    box.className = "tt-stage hyd-stage";
    box.innerHTML = `
      <div class="sp6-heading-wrap tt-heading-wrap">
        <h2 class="sp6-heading">Off to Hyderabad</h2>
        <span class="sp6-flourish" aria-hidden="true"></span>
      </div>
      <div class="tt-signal-bar">
        <span class="tt-pin">Tiruppur</span>
        <span class="tt-wire"><i class="tt-dot"></i></span>
        <span class="tt-pin">Hyderabad</span>
      </div>
      <div class="tt-phone-card" data-mood="warm">
        <div class="tt-phone-notch" aria-hidden="true"></div>
        <div class="tt-stream" id="hydStream">
          <p class="tt-empty-hint" id="hydEmpty">before the goodbye…</p>
        </div>
      </div>
      <div class="tt-controls" id="hydControls">
        <button type="button" class="vk-speak-btn vk-btn-p is-turn" id="hydBtnP">
          <span class="vk-btn-dot"></span> Ponmani 💬
        </button>
        <button type="button" class="vk-speak-btn vk-btn-a" id="hydBtnA" disabled>
          Appu 💬 <span class="vk-btn-dot"></span>
        </button>
      </div>
      <button type="button" class="cinematic-next-btn tt-next-btn hidden" id="hydSoBtn">So...</button>
    `;
    interactiveLayer.appendChild(box);

    const streamEl = box.querySelector("#hydStream");
    const emptyEl = box.querySelector("#hydEmpty");
    const controlsEl = box.querySelector("#hydControls");
    const btnP = box.querySelector("#hydBtnP");
    const btnA = box.querySelector("#hydBtnA");
    const soBtn = box.querySelector("#hydSoBtn");

    function updateTurn() {
      if (idx >= script.length) {
        controlsEl.classList.add("hidden");
        soBtn.classList.remove("hidden");
        ponmaniRig.classList.remove("is-speaking");
        appuRig.classList.remove("is-speaking");
        audio.playSparkle();
        return;
      }
      const pActive = script[idx].who === "ponmani";
      btnP.disabled = !pActive;
      btnA.disabled = pActive;
      btnP.classList.toggle("is-turn", pActive);
      btnA.classList.toggle("is-turn", !pActive);
      ponmaniRig.classList.toggle("is-speaking", pActive);
      appuRig.classList.toggle("is-speaking", !pActive);
    }

    function speak(who) {
      if (idx >= script.length || script[idx].who !== who) return;
      if (emptyEl) emptyEl.remove();
      const item = script[idx];

      const rig = who === "ponmani" ? ponmaniRig : appuRig;
      rig.classList.remove("is-happy-hop");
      void rig.offsetWidth;
      rig.classList.add("is-happy-hop");

      const row = document.createElement("div");
      row.className = `tt-msg ${who === "ponmani" ? "tt-p" : "tt-a"}`;
      row.innerHTML = `<span class="tt-msg-who">${who === "ponmani" ? "P" : "A"}</span><span class="tt-msg-text">${item.text}</span><span class="tt-msg-ico" aria-hidden="true">${item.icon}</span>`;
      streamEl.appendChild(row);
      streamEl.scrollTo({ top: streamEl.scrollHeight, behavior: "smooth" });

      flowEmotionEmojis(item.emojis, 5, false);
      audio.playTone(who === "ponmani" ? 480 + idx * 14 : 560 + idx * 14, 0.16, "sine", 0.038, 700);

      idx += 1;
      updateTurn();
    }

    btnP.addEventListener("click", (e) => { e.stopPropagation(); speak("ponmani"); });
    btnA.addEventListener("click", (e) => { e.stopPropagation(); speak("appu"); });
    ponmaniRig.addEventListener("click", (e) => { e.stopPropagation(); if (idx < script.length && script[idx].who === "ponmani") speak("ponmani"); });
    appuRig.addEventListener("click", (e) => { e.stopPropagation(); if (idx < script.length && script[idx].who === "appu") speak("appu"); });
    soBtn.addEventListener("click", (e) => { e.stopPropagation(); audio.playSwipe(); showAct(6); });
    updateTurn();
  }

  /* ── Screenplay 8 ("memories" 3D slides → "Our album" btn) & Screenplay 9 ("photos" final page) ── */
  function renderScreenplaySlider(act, mode = "memories") {
    charStage.innerHTML = "";
    narrationBlock.innerHTML = "";
    interactiveLayer.innerHTML = "";
    chatLayer.innerHTML = "";
    prevActBtn.classList.add("hidden");
    nextActBtn.classList.add("hidden");
    clearSceneTimers();

    const isAlbum = mode === "album";
    audio.setSlotForScene("emotional");
    worldMount.innerHTML = window.BestieScenes.renderWorld("finale");

    const sourceList = isAlbum ? film.photoSlides : film.memorySlides;
    const slides = (sourceList && sourceList.length)
      ? sourceList
      : [{ src: "characters/duo-saree.png", fallbackSrc: "characters/duo-saree.png", caption: "Always us, forever" }];

    let slideIdx = 0;
    let slidePaused = false;

    const wrap = document.createElement("div");
    wrap.className = "ps-stage";
    wrap.innerHTML = `
      <div class="sp6-heading-wrap">
        <h2 class="sp6-heading">${isAlbum ? "Our album" : "Our Memories"}</h2>
        <span class="sp6-flourish" aria-hidden="true"></span>
      </div>

      <div class="ps-frame" id="psFrame">
        <div class="ps-track" id="psTrack"></div>
        <p class="ps-caption" id="psCaption"></p>
      </div>

      <div class="ps-dots" id="psDots"></div>

      ${isAlbum
        ? `<p class="ps-love-note">chinguya, saranghae❤️</p>`
        : `<p class="ps-love-note">No matter how many miles sit between Tiruppur and Hyderabad, I will always be there for you. I love you, Appu. 💙💜</p>`}

      <div class="ps-actions">
        <button type="button" class="subtle-back-btn ps-ctrl" id="psPrevBtn" aria-label="Previous slide">←</button>
        <button type="button" class="subtle-back-btn ps-ctrl" id="psPauseBtn" aria-label="Pause or play slider">❚❚</button>
        ${isAlbum
        ? `<button type="button" class="cinematic-next-btn" id="psReplayBtn">Watch again ↻</button>`
        : `<button type="button" class="cinematic-next-btn" id="psAlbumBtn">Our album</button>`}
        <button type="button" class="subtle-back-btn ps-ctrl" id="psNextBtn" aria-label="Next slide">→</button>
      </div>
    `;
    interactiveLayer.appendChild(wrap);

    const trackEl = wrap.querySelector("#psTrack");
    const captionEl = wrap.querySelector("#psCaption");
    const dotsEl = wrap.querySelector("#psDots");
    const pauseBtn = wrap.querySelector("#psPauseBtn");

    const slideEls = slides.map((s, i) => {
      const item = document.createElement("div");
      item.className = `ps-slide ${i === 0 ? "is-active" : ""}`;
      const img = create3DImg(s.src, s.fallbackSrc || "characters/duo-saree.png", s.caption || "Memory photo", "ps-img");
      item.appendChild(img);
      trackEl.appendChild(item);
      return item;
    });

    const dotEls = slides.map((_, i) => {
      const d = document.createElement("button");
      d.type = "button";
      d.className = `ps-dot ${i === 0 ? "is-active" : ""}`;
      d.setAttribute("aria-label", `Slide ${i + 1}`);
      d.addEventListener("click", (e) => {
        e.stopPropagation();
        audio.playClick();
        goSlide(i);
      });
      dotsEl.appendChild(d);
      return d;
    });

    function goSlide(n) {
      slideIdx = (n + slides.length) % slides.length;
      slideEls.forEach((el, i) => el.classList.toggle("is-active", i === slideIdx));
      dotEls.forEach((el, i) => el.classList.toggle("is-active", i === slideIdx));
      const cap = slides[slideIdx].caption || "";
      captionEl.textContent = cap;
      captionEl.classList.toggle("hidden", !cap);
    }

    goSlide(0);

    // Automatically slides every 3.5 seconds!
    const autoTimer = setInterval(() => {
      if (!slidePaused) goSlide(slideIdx + 1);
    }, 3500);
    catchSpawner = autoTimer;

    pauseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      slidePaused = !slidePaused;
      pauseBtn.textContent = slidePaused ? "▶" : "❚❚";
      audio.playClick();
    });

    wrap.querySelector("#psPrevBtn").addEventListener("click", (e) => { e.stopPropagation(); audio.playSwipe(); goSlide(slideIdx - 1); });
    wrap.querySelector("#psNextBtn").addEventListener("click", (e) => { e.stopPropagation(); audio.playSwipe(); goSlide(slideIdx + 1); });

    const albumBtn = wrap.querySelector("#psAlbumBtn");
    if (albumBtn) {
      albumBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        clearInterval(autoTimer);
        audio.playSparkle();
        renderScreenplaySlider(act, "album");
      });
    }

    const replayBtn = wrap.querySelector("#psReplayBtn");
    if (replayBtn) {
      replayBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        clearInterval(autoTimer);
        audio.playSparkle();
        showAct(0);
      });
    }
  }

  /* ── Controls ── */
  playFilmBtn.addEventListener("click", async () => {
    started = true;
    introCurtain.classList.add("is-hidden");
    audio.ensureContext();
    audio.isPlaying = true;
    await audio.playSlot(acts[0].musicSlot);
    showAct(0);
  });

  musicBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    audio.togglePlay();
  });

  if (skipGlobalBtn) {
    skipGlobalBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.playSwipe();
      if (!started) {
        started = true;
        introCurtain.classList.add("is-hidden");
        audio.ensureContext();
        audio.isPlaying = true;
        audio.playSlot(acts[0].musicSlot);
        showAct(0);
      } else if (actIndex < acts.length - 1) {
        showAct(actIndex + 1);
      } else {
        caughtCount = 0;
        showAct(0);
      }
    });
  }

  replayTopBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    caughtCount = 0;
    audio.playSparkle();
    showAct(0);
  });

  prevActBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    audio.playSwipe();
    showAct(actIndex - 1);
  });

  nextActBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    audio.playSwipe();
    if (acts[actIndex]?.isFinale) {
      caughtCount = 0;
      showAct(0);
    } else {
      showAct(actIndex + 1);
    }
  });

  // Entire screen is interactive: tapping any empty sky/ground creates glowing stardust ripples & lanterns!
  stage.addEventListener("click", (e) => {
    if (!started || e.target.closest("button") || e.target.closest(".char-rig")) return;
    const isFinale = Boolean(acts[actIndex]?.isFinale);
    const pool = isFinale ? ["🏮", "💜", "💙", "✨"] : ["✨", "💜", "💙", "🌸"];
    spawnRippleAndSpark(e.clientX, e.clientY, pool[Math.floor(Math.random() * pool.length)]);
    audio.playTone(isFinale ? 587 : 740, 0.14, "sine", 0.032, 920);
  });

  // Keyboard support
  window.addEventListener("keydown", (e) => {
    if (!started) return;
    if (e.key === "ArrowRight" && actIndex < acts.length - 1) showAct(actIndex + 1);
    if (e.key === "ArrowLeft" && actIndex > 0) showAct(actIndex - 1);
  });

  // Softly render dark sky world behind opening curtain
  worldMount.innerHTML = window.BestieScenes.renderWorld("intro");
});
