(() => {
  "use strict";

  const defaults = {
    name: "小寿星",
    birthday: "",
    from: "皮蛋",
    bgm: null,
    heroMessage: "愿你新的一岁，眼里有光，手里有糖，心里有底气。",
    endingMessage: "愿这一年，仍有人陪你看日落，也有勇气独自追星光。",
    letterTitle: "生日快乐，也天天快乐。",
    wishes: [],
    fortunes: ["今天会遇见一件让你嘴角上扬的小事。"],
    gifts: [
      {
        id: "gift-01",
        title: "神秘礼物 · 一号",
        text: "凭下面的兑换暗号向皮蛋领取第一份生日惊喜。",
        code: "GIFT 01"
      },
      {
        id: "gift-02",
        title: "神秘礼物 · 二号",
        text: "凭下面的兑换暗号向皮蛋领取第二份生日惊喜。",
        code: "GIFT 02"
      },
      {
        id: "gift-03",
        title: "神秘礼物 · 三号",
        text: "凭下面的兑换暗号向皮蛋领取第三份生日惊喜。",
        code: "GIFT 03"
      }
    ],
    letter: ["生日快乐！"]
  };

  const params = new URLSearchParams(window.location.search);
  const supplied = window.BIRTHDAY_CONFIG || {};
  const config = {
    ...defaults,
    ...supplied,
    name: params.get("name") || supplied.name || defaults.name,
    birthday: params.get("birthday") || supplied.birthday || defaults.birthday,
    from: params.get("from") || supplied.from || defaults.from
  };

  const body = document.body;
  const main = document.querySelector("#main");
  const welcome = document.querySelector("#welcome");
  const openGift = document.querySelector("#openGift");
  const musicToggle = document.querySelector("#musicToggle");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let musicPreference = "auto";

  function setAll(selector, value) {
    document.querySelectorAll(selector).forEach((node) => {
      node.textContent = value;
    });
  }

  function getDateInfo(value) {
    const match = String(value || "").trim().match(/^(?:\d{4}-)?(\d{1,2})-(\d{1,2})$/);
    if (!match) {
      return { label: "TODAY", slug: "birthday", full: "今天" };
    }

    const month = Number(match[1]);
    const day = Number(match[2]);
    if (month < 1 || month > 12 || day < 1 || day > 31) {
      return { label: "TODAY", slug: "birthday", full: "今天" };
    }

    const monthText = String(month).padStart(2, "0");
    const dayText = String(day).padStart(2, "0");
    return {
      label: `${monthText} · ${dayText}`,
      slug: `${monthText}${dayText}`,
      full: `${month} 月 ${day} 日`
    };
  }

  const dateInfo = getDateInfo(config.birthday);
  const siteTitle =
    dateInfo.slug === "birthday"
      ? `给${config.name}的生日礼物`
      : `给${config.name}的生日礼物 · ${dateInfo.slug}`;

  document.title = siteTitle;
  body.dataset.siteSlug = dateInfo.slug;
  document.querySelector('meta[name="description"]').content =
    `${dateInfo.full}，送给${config.name}的一封会动的生日信。`;

  setAll('[data-field="name"]', config.name);
  setAll('[data-field="from"]', config.from);
  setAll('[data-field="date"]', dateInfo.label);
  setAll('[data-field="dateFull"]', dateInfo.full);
  setAll('[data-field="heroMessage"]', config.heroMessage);
  setAll('[data-field="endingMessage"]', config.endingMessage);
  setAll('[data-field="letterTitle"]', config.letterTitle);

  const wishGrid = document.querySelector("#wishGrid");
  (config.wishes || []).forEach((wish, index) => {
    const card = document.createElement("article");
    card.className = `wish-card wish-${wish.color || "coral"} reveal`;
    card.style.setProperty("--card-order", index);

    const top = document.createElement("div");
    top.className = "wish-card-top";

    const number = document.createElement("span");
    number.textContent = wish.number || String(index + 1).padStart(2, "0");

    const icon = document.createElement("span");
    icon.className = "wish-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = ["✿", "☼", "✦"][index % 3];
    top.append(number, icon);

    const title = document.createElement("h3");
    title.textContent = wish.title;

    const text = document.createElement("p");
    text.textContent = wish.text;

    card.append(top, title, text);
    wishGrid.append(card);
  });

  const letterBody = document.querySelector("#letterBody");
  const paragraphs = Array.isArray(config.letter) ? config.letter : [config.letter];
  paragraphs.forEach((paragraph) => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    letterBody.append(p);
  });

  function tapFeedback(pattern = 12) {
    if ("vibrate" in navigator && !reducedMotion.matches) {
      navigator.vibrate(pattern);
    }
  }

  // Confetti: a tiny, dependency-free canvas animation.
  const canvas = document.querySelector("#confetti");
  const context = canvas.getContext("2d");
  const particles = [];
  let pixelRatio = 1;
  let animationFrame = 0;

  function resizeCanvas() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * pixelRatio);
    canvas.height = Math.floor(window.innerHeight * pixelRatio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function burst(originX = window.innerWidth / 2, originY = window.innerHeight * 0.36, amount = 90) {
    if (reducedMotion.matches) return;

    const colors = ["#ef6a58", "#f3c849", "#6f9db4", "#9ab274", "#f4b5b1", "#25211d"];
    for (let index = 0; index < amount; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        gravity: 0.13 + Math.random() * 0.08,
        drag: 0.985,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.2,
        width: 5 + Math.random() * 7,
        height: 8 + Math.random() * 9,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1
      });
    }

    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(drawConfetti);
    }
  }

  function drawConfetti() {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.vx *= particle.drag;
      particle.vy = particle.vy * particle.drag + particle.gravity;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.rotation += particle.spin;
      particle.life -= 0.006;

      if (particle.life <= 0 || particle.y > window.innerHeight + 30) {
        particles.splice(index, 1);
        continue;
      }

      context.save();
      context.globalAlpha = Math.min(1, particle.life * 2);
      context.fillStyle = particle.color;
      context.translate(particle.x, particle.y);
      context.rotate(particle.rotation);
      context.fillRect(
        -particle.width / 2,
        -particle.height / 2,
        particle.width,
        particle.height
      );
      context.restore();
    }

    if (particles.length) {
      animationFrame = window.requestAnimationFrame(drawConfetti);
    } else {
      animationFrame = 0;
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function revealExperience() {
    body.classList.add("experience-open");
    main.setAttribute("aria-hidden", "false");
    main.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
    window.setTimeout(() => {
      const bounds = welcome.getBoundingClientRect();
      burst(window.innerWidth * 0.5, Math.max(100, bounds.height * 0.28), 130);
    }, 250);
  }

  openGift.addEventListener("click", () => {
    if (welcome.classList.contains("is-opening")) return;
    tapFeedback([15, 40, 20]);

    // Mobile browsers allow audible playback only inside a user gesture.
    // Starting here makes the requested BGM begin as soon as the gift opens.
    if (musicPreference === "auto") {
      setMusic(true).catch((error) => {
        console.warn("Automatic background music could not start.", error);
      });
    }

    welcome.classList.add("is-opening");
    openGift.disabled = true;
    window.setTimeout(() => {
      welcome.hidden = true;
      revealExperience();
    }, reducedMotion.matches ? 80 : 850);
  });

  if (params.get("open") === "1") {
    welcome.hidden = true;
    revealExperience();
  }

  // Candle interaction.
  const flames = [...document.querySelectorAll(".flame-button")];
  const candleStatus = document.querySelector("#candleStatus");
  const resetCandles = document.querySelector("#resetCandles");
  const blowCandles = document.querySelector("#blowCandles");

  function updateCandleStatus() {
    const remaining = flames.filter(
      (flame) => flame.getAttribute("aria-pressed") !== "true"
    ).length;
    candleStatus.innerHTML = remaining
      ? `还有 <strong>${remaining}</strong> 簇烛火亮着`
      : "<strong>愿望收到。</strong> 今天也要超级开心。";

    if (!remaining) {
      body.classList.add("all-candles-out");
      resetCandles.hidden = false;
      blowCandles.disabled = true;
      tapFeedback([20, 30, 20, 30, 50]);
      window.setTimeout(() => {
        burst(window.innerWidth * 0.5, window.innerHeight * 0.38, 150);
      }, 180);
    }
  }

  function extinguish(flame) {
    if (flame.getAttribute("aria-pressed") === "true") return;
    flame.setAttribute("aria-pressed", "true");
    flame.closest(".cake").classList.add("has-blown-candle");
    tapFeedback(10);
    updateCandleStatus();
  }

  flames.forEach((flame) => {
    flame.addEventListener("click", () => extinguish(flame));
  });

  blowCandles.addEventListener("click", () => {
    const remaining = flames.filter(
      (flame) => flame.getAttribute("aria-pressed") !== "true"
    );
    tapFeedback([12, 30, 12]);
    remaining.forEach((flame, index) => {
      window.setTimeout(() => extinguish(flame), index * 120);
    });
  });

  resetCandles.addEventListener("click", () => {
    flames.forEach((flame) => flame.setAttribute("aria-pressed", "false"));
    body.classList.remove("all-candles-out");
    resetCandles.hidden = true;
    blowCandles.disabled = false;
    updateCandleStatus();
    tapFeedback(12);
  });

  // Fortune card.
  const drawFortune = document.querySelector("#drawFortune");
  const fortuneCard = document.querySelector("#fortuneCard");
  const fortuneText = document.querySelector("#fortuneText");
  const fortuneNumber = document.querySelector("#fortuneNumber");
  const fortunes = config.fortunes?.length ? config.fortunes : defaults.fortunes;
  let lastFortune = -1;

  function pickFortune() {
    if (fortunes.length === 1) return 0;
    let next = Math.floor(Math.random() * fortunes.length);
    while (next === lastFortune) {
      next = Math.floor(Math.random() * fortunes.length);
    }
    return next;
  }

  drawFortune.addEventListener("click", () => {
    if (drawFortune.disabled) return;
    drawFortune.disabled = true;
    lastFortune = pickFortune();
    fortuneCard.classList.remove("is-revealed");
    void fortuneCard.offsetWidth;
    fortuneCard.classList.add("is-revealed");
    fortuneText.textContent = fortunes[lastFortune];
    fortuneNumber.textContent = String(lastFortune + 1).padStart(2, "0");
    drawFortune.textContent = "再抽一支";
    tapFeedback(15);
    window.setTimeout(() => {
      drawFortune.disabled = false;
    }, 650);
  });

  // Birthday gift draw: one choice per browser, kept locally after the draw.
  const giftCards = document.querySelector("#giftCards");
  const giftBooth = document.querySelector("#giftBooth");
  const giftResult = document.querySelector("#giftResult");
  const giftResultTitle = document.querySelector("#giftResultTitle");
  const giftResultText = document.querySelector("#giftResultText");
  const giftResultCode = document.querySelector("#giftResultCode");
  const giftStatus = document.querySelector("#giftStatus");
  const drawGift = document.querySelector("#drawGift");
  const gifts =
    Array.isArray(config.gifts) && config.gifts.length ? config.gifts : defaults.gifts;
  const giftStorageKey = `birthday-gift-draw-${dateInfo.slug}-${gifts
    .map((gift, index) => gift.id || index)
    .join("-")}`;
  let giftIsDrawing = false;

  if (params.get("resetGift") === "1") {
    try {
      window.localStorage.removeItem(giftStorageKey);
    } catch {
      // Storage can be unavailable in strict private-browsing modes.
    }
  }

  gifts.forEach((gift, index) => {
    const card = document.createElement("div");
    card.className = "gift-pick-card";
    card.dataset.giftIndex = String(index);
    card.style.setProperty("--gift-index", index);
    card.setAttribute("aria-hidden", "true");

    const number = document.createElement("span");
    number.className = "gift-card-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const box = document.createElement("span");
    box.className = "gift-card-box";
    box.append(document.createElement("i"));

    const question = document.createElement("span");
    question.className = "gift-card-question";
    question.textContent = "?";

    card.append(number, box, question);
    giftCards.append(card);
  });

  const giftCardNodes = [...giftCards.querySelectorAll(".gift-pick-card")];

  function getStoredGiftIndex() {
    try {
      const saved = JSON.parse(
        window.localStorage.getItem(giftStorageKey) || "null"
      );
      return Number.isInteger(saved?.index) && gifts[saved.index]
        ? saved.index
        : null;
    } catch {
      return null;
    }
  }

  function saveGiftIndex(index) {
    try {
      window.localStorage.setItem(
        giftStorageKey,
        JSON.stringify({ index, giftId: gifts[index].id || String(index) })
      );
    } catch {
      // The draw still works for the current page when storage is blocked.
    }
  }

  function chooseGiftIndex() {
    if (gifts.length === 1) return 0;
    if (window.crypto?.getRandomValues) {
      const value = new Uint32Array(1);
      window.crypto.getRandomValues(value);
      return value[0] % gifts.length;
    }
    return Math.floor(Math.random() * gifts.length);
  }

  function showGiftResult(index, animate = true) {
    const gift = gifts[index];
    giftCardNodes.forEach((card, cardIndex) => {
      card.classList.toggle("is-picked", cardIndex === index);
      card.classList.toggle("is-missed", cardIndex !== index);
    });

    giftResultTitle.textContent = gift.title || `生日礼物 ${index + 1}`;
    giftResultText.textContent =
      gift.text || "这份礼物已经为你留好，记得找皮蛋兑换。";
    giftResultCode.textContent = gift.code || `GIFT ${String(index + 1).padStart(2, "0")}`;
    giftResult.hidden = false;
    drawGift.hidden = true;
    giftStatus.textContent = "抽到啦！这份礼物已经为你留好。";

    if (animate) {
      giftResult.classList.remove("is-revealed");
      void giftResult.offsetWidth;
      giftResult.classList.add("is-revealed");
    }
  }

  drawGift.addEventListener("click", () => {
    const savedGift = getStoredGiftIndex();
    if (giftIsDrawing || savedGift !== null) {
      if (savedGift !== null) showGiftResult(savedGift, false);
      return;
    }

    giftIsDrawing = true;
    drawGift.disabled = true;
    giftResult.hidden = true;
    giftCardNodes.forEach((card) => {
      card.classList.remove("is-picked", "is-missed");
    });
    giftCards.classList.add("is-shuffling");
    giftStatus.textContent = "正在把好运摇出来…";
    tapFeedback([15, 30, 15]);

    const pickedIndex = chooseGiftIndex();
    const drawDelay = reducedMotion.matches ? 180 : 1500;

    window.setTimeout(() => {
      giftCards.classList.remove("is-shuffling");
      saveGiftIndex(pickedIndex);
      showGiftResult(pickedIndex, true);
      giftIsDrawing = false;
      tapFeedback([20, 30, 20, 30, 60]);

      const boothRect = giftBooth.getBoundingClientRect();
      burst(
        boothRect.left + boothRect.width * 0.5,
        Math.max(110, boothRect.top + boothRect.height * 0.34),
        105
      );
    }, drawDelay);
  });

  const storedGift = getStoredGiftIndex();
  if (storedGift !== null) {
    showGiftResult(storedGift, false);
  }

  // Letter dialog.
  const letterDialog = document.querySelector("#letterDialog");
  const openLetter = document.querySelector("#openLetter");
  const letterCover = document.querySelector("#letterCover");
  const closeLetter = document.querySelector("#closeLetter");

  function showLetter() {
    if (typeof letterDialog.showModal === "function") {
      letterDialog.showModal();
    } else {
      letterDialog.setAttribute("open", "");
    }
    body.classList.add("dialog-open");
    tapFeedback(12);
  }

  function hideLetter() {
    if (letterDialog.open) {
      letterDialog.close();
    } else {
      letterDialog.removeAttribute("open");
    }
  }

  openLetter.addEventListener("click", showLetter);
  letterCover.addEventListener("click", showLetter);
  closeLetter.addEventListener("click", hideLetter);

  letterDialog.addEventListener("click", (event) => {
    if (event.target === letterDialog) hideLetter();
  });

  letterDialog.addEventListener("close", () => {
    body.classList.remove("dialog-open");
  });

  document.querySelector("#celebrateAgain").addEventListener("click", () => {
    burst(window.innerWidth * 0.3, window.innerHeight * 0.42, 100);
    window.setTimeout(() => {
      burst(window.innerWidth * 0.72, window.innerHeight * 0.34, 100);
    }, 180);
    tapFeedback([20, 30, 20, 30, 60]);
  });

  const bgmAudio = document.querySelector("#bgmAudio");
  const bgm = config.bgm && config.bgm.src ? config.bgm : null;
  const bgmTitle = bgm?.title || "背景音乐";

  if (bgm) {
    bgmAudio.src = new URL(bgm.src, document.baseURI).href;
    bgmAudio.volume = Math.min(1, Math.max(0, Number(bgm.volume) || 0.55));
  }

  musicToggle.title = `背景音乐：${bgmTitle}`;

  function updateMusicUi(active) {
    musicToggle.setAttribute("aria-pressed", String(active));
    musicToggle.setAttribute(
      "aria-label",
      `${active ? "暂停" : "播放"}背景音乐：${bgmTitle}`
    );
    musicToggle.classList.toggle("is-playing", active);
    document.querySelector(".music-label").textContent = active ? "暂停" : "BGM";
  }

  // A soft generated loop is used only when the requested audio file is unavailable.
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  let audioContext;
  let musicGain;
  let musicTimer;
  let noteIndex = 0;
  const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];

  function stopGeneratedMusic() {
    clearInterval(musicTimer);
    musicTimer = null;
  }

  function playNote(frequency, startTime) {
    const oscillator = audioContext.createOscillator();
    const noteGain = audioContext.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency, startTime);
    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.exponentialRampToValueAtTime(0.035, startTime + 0.05);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.25);
    oscillator.connect(noteGain);
    noteGain.connect(musicGain);
    oscillator.start(startTime);
    oscillator.stop(startTime + 1.3);
  }

  async function startGeneratedMusic() {
    if (!audioContext) {
      audioContext = new AudioContextClass();
      musicGain = audioContext.createGain();
      musicGain.gain.value = 0.85;
      musicGain.connect(audioContext.destination);
    }

    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    stopGeneratedMusic();
    playNote(melody[noteIndex], audioContext.currentTime + 0.05);
    noteIndex = (noteIndex + 1) % melody.length;
    musicTimer = window.setInterval(() => {
      playNote(melody[noteIndex], audioContext.currentTime + 0.04);
      noteIndex = (noteIndex + 1) % melody.length;
    }, 720);
  }

  async function setMusic(active) {
    if (!active) {
      bgmAudio.pause();
      stopGeneratedMusic();
      updateMusicUi(false);
      return;
    }

    if (bgm) {
      try {
        await bgmAudio.play();
        stopGeneratedMusic();
        updateMusicUi(true);
        return;
      } catch (error) {
        console.warn(`Unable to play ${bgmTitle}; using the fallback melody.`, error);
      }
    }

    if (!AudioContextClass) {
      musicToggle.hidden = true;
      return;
    }

    await startGeneratedMusic();
    updateMusicUi(true);
  }

  musicToggle.addEventListener("click", () => {
    const active = musicToggle.getAttribute("aria-pressed") !== "true";
    musicPreference = active ? "on" : "off";
    setMusic(active);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && musicToggle.getAttribute("aria-pressed") === "true") {
      setMusic(false);
    }
  });

  // Gentle reveal-on-scroll for cards and sections.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px" }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }
})();
