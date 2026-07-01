(function () {
  const pad = (value) => String(value).padStart(2, "0");

  function initCountdown() {
    const root = document.querySelector("[data-countdown]");
    if (!root) return;

    const target = new Date(root.dataset.countdown).getTime();
    const daysEl = root.querySelector("[data-days]");
    const hoursEl = root.querySelector("[data-hours]");
    const minutesEl = root.querySelector("[data-minutes]");
    const secondsEl = root.querySelector("[data-seconds]");

    const render = () => {
      const distance = Math.max(0, target - Date.now());
      const days = Math.floor(distance / 86400000);
      const hours = Math.floor((distance % 86400000) / 3600000);
      const minutes = Math.floor((distance % 3600000) / 60000);
      const seconds = Math.floor((distance % 60000) / 1000);

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minutesEl.textContent = pad(minutes);
      secondsEl.textContent = pad(seconds);
    };

    render();
    setInterval(render, 1000);
  }

  function initCarousel() {
    const root = document.querySelector("[data-carousel]");
    if (!root) return;

    const slides = Array.from(root.querySelectorAll("[data-slide]"));
    const prev = root.querySelector("[data-prev]");
    const next = root.querySelector("[data-next]");
    const dotsWrap = root.querySelector("[data-dots]");
    let index = 0;
    let startX = 0;

    const dots = slides.map((_, dotIndex) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `切换到第 ${dotIndex + 1} 个体验区`);
      dot.addEventListener("click", () => setSlide(dotIndex));
      dotsWrap.appendChild(dot);
      return dot;
    });

    function setSlide(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => {
        slide.classList.toggle("active", slideIndex === index);
      });
      dots.forEach((dot, dotIndex) => {
        dot.classList.toggle("active", dotIndex === index);
      });
    }

    prev.addEventListener("click", () => setSlide(index - 1));
    next.addEventListener("click", () => setSlide(index + 1));
    root.addEventListener("touchstart", (event) => {
      startX = event.touches[0].clientX;
    }, { passive: true });
    root.addEventListener("touchend", (event) => {
      const endX = event.changedTouches[0].clientX;
      const distance = endX - startX;
      if (Math.abs(distance) < 45) return;
      setSlide(distance < 0 ? index + 1 : index - 1);
    }, { passive: true });

    setSlide(0);
  }

  function getModal() {
    const modal = document.querySelector("[data-modal]");
    if (!modal) return null;

    return {
      root: modal,
      title: modal.querySelector("#modalTitle"),
      body: modal.querySelector("[data-modal-body]")
    };
  }

  function openModal(title, text) {
    const modal = getModal();
    if (!modal) return;

    modal.title.textContent = title;
    modal.body.textContent = text;
    modal.root.classList.add("open");
    modal.root.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    const modal = getModal();
    if (!modal) return;

    modal.root.classList.remove("open");
    modal.root.setAttribute("aria-hidden", "true");
  }

  function initModalTriggers() {
    document.querySelectorAll("[data-modal-title]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        openModal(trigger.dataset.modalTitle, trigger.dataset.modalText);
      });
    });

    document.querySelectorAll("[data-close-modal]").forEach((button) => {
      button.addEventListener("click", closeModal);
    });

    const modalRoot = document.querySelector("[data-modal]");
    if (modalRoot) {
      modalRoot.addEventListener("click", (event) => {
        if (event.target === modalRoot) closeModal();
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeModal();
    });
  }

  function initTabs() {
    const root = document.querySelector("[data-tabs]");
    if (!root) return;

    const buttons = Array.from(root.querySelectorAll("[data-tab]"));
    const panels = Array.from(root.querySelectorAll("[data-panel]"));

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const target = button.dataset.tab;
        buttons.forEach((item) => item.classList.toggle("active", item === button));
        panels.forEach((panel) => {
          panel.classList.toggle("active", panel.dataset.panel === target);
        });
      });
    });
  }

  function initMapButton() {
    const button = document.querySelector("[data-open-map]");
    if (!button) return;

    button.addEventListener("click", () => {
      const query = encodeURIComponent("滨江草坪 夏日码头");
      window.open(`https://uri.amap.com/search?keyword=${query}`, "_blank");
    });
  }

  function initPassChoice() {
    const cards = Array.from(document.querySelectorAll("[data-pass]"));
    const input = document.querySelector("[data-pass-input]");
    if (!cards.length || !input) return;

    cards.forEach((card) => {
      card.addEventListener("click", () => {
        cards.forEach((item) => item.classList.toggle("active", item === card));
        input.value = card.dataset.pass;
      });
    });
  }

  function initBookingForm() {
    const form = document.querySelector("[data-booking-form]");
    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const formData = new FormData(form);
      const name = formData.get("name");
      const date = formData.get("date");
      const pass = formData.get("pass");
      const interest = formData.get("interest");

      openModal(
        "预约成功",
        `${name}，你已锁定「${pass}」。到场日期：${date}，优先打卡：${interest}。开市前请留意入场提醒。`
      );
      form.reset();
      const passInput = document.querySelector("[data-pass-input]");
      const firstPass = document.querySelector("[data-pass]");
      document.querySelectorAll("[data-pass]").forEach((card) => {
        card.classList.toggle("active", card === firstPass);
      });
      if (passInput && firstPass) passInput.value = firstPass.dataset.pass;
    });
  }

  function initMusicPlayer() {
    const player = document.createElement("div");
    player.className = "music-player";
    player.innerHTML = `
      <audio src="audio/天行九歌.mp3" loop preload="metadata"></audio>
      <button class="music-toggle" type="button" aria-label="播放背景音乐" aria-pressed="false">
        <span class="music-disc"></span>
        <span class="music-text">音乐</span>
      </button>
    `;
    document.body.appendChild(player);

    const audio = player.querySelector("audio");
    const button = player.querySelector("button");
    const text = player.querySelector(".music-text");

    button.addEventListener("click", async () => {
      if (audio.paused) {
        try {
          await audio.play();
          player.classList.add("playing");
          button.setAttribute("aria-label", "暂停背景音乐");
          button.setAttribute("aria-pressed", "true");
          text.textContent = "播放中";
        } catch (error) {
          text.textContent = "点击播放";
        }
      } else {
        audio.pause();
        player.classList.remove("playing");
        button.setAttribute("aria-label", "播放背景音乐");
        button.setAttribute("aria-pressed", "false");
        text.textContent = "音乐";
      }
    });
  }

  initCountdown();
  initCarousel();
  initModalTriggers();
  initTabs();
  initMapButton();
  initPassChoice();
  initBookingForm();
  initMusicPlayer();
})();
