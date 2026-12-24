// 1. Entrance Curtain Reveal + Hero Video Autoplay Trigger
    /*const entrance = document.getElementById("entrance");
    const tapOpen = document.getElementById("tapOpen");
    const heroVid = document.getElementById("heroVid");

    tapOpen.addEventListener("click", () => {
      if (heroVid) {
        heroVid.play().catch(() => {});
      }
      entrance.classList.add("opening");
      setTimeout(() => entrance.classList.add("opened"), 1150);
    });*/
const entrance = document.getElementById("entrance");
const tapOpen = document.getElementById("tapOpen");
const heroVid = document.getElementById("heroVid");
const bgMusic = document.getElementById("bgMusic");
const audioToggle = document.getElementById("audioToggle");

// Add your 3 MP3 file paths here
const playlist = [
  "assets/song1.mp3",
  "assets/song2.mp3",
  "assets/song3.mp3"
];

if (bgMusic && playlist.length > 0) {
  // Cycle to the next song on each visit (0 -> 1 -> 2 -> 0...)
  const lastIndex = parseInt(localStorage.getItem("weddingSongIndex"), 10);
  //const nextIndex = Number.isNaN(lastIndex) ? 0 : (lastIndex + 1) % playlist.length;
    const nextIndex = Math.floor(Math.random() * playlist.length);
  localStorage.setItem("weddingSongIndex", String(nextIndex));

  bgMusic.src = playlist[nextIndex];
  bgMusic.volume = 0.55; // background level (0.0 to 1.0)
}

function updateAudioButton() {
  if (!bgMusic || !audioToggle) return;
  const isPaused = bgMusic.paused || bgMusic.muted;
  audioToggle.classList.toggle("paused", isPaused);
  audioToggle.setAttribute("aria-label", isPaused ? "Play music" : "Pause music");
}

if (tapOpen) {
  tapOpen.addEventListener("click", () => {
    if (heroVid) {
      heroVid.play().catch(() => {});
    }

    if (bgMusic) {
      bgMusic.muted = false;
      bgMusic
        .play()
        .then(() => {
          if (audioToggle) {
            audioToggle.hidden = false;
            updateAudioButton();
          }
        })
        .catch(() => {
          if (audioToggle) {
            audioToggle.hidden = false;
            updateAudioButton();
          }
        });
    }

    if (entrance) {
      entrance.classList.add("opening");
      setTimeout(() => entrance.classList.add("opened"), 1150);
    }
  });
}

if (audioToggle && bgMusic) {
  audioToggle.addEventListener("click", () => {
    if (bgMusic.paused || bgMusic.muted) {
      bgMusic.muted = false;
      bgMusic.play().catch(() => {});
    } else {
      bgMusic.pause();
    }
    updateAudioButton();
  });
}


    // 2. Live Countdown (Mehndi: Jan 28, 2027 20:00 PKT)
    const targetTime = new Date("2027-01-28T20:00:00+05:00").getTime();
    function updateCountdown() {
      const diff = Math.max(0, targetTime - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      document.getElementById("cdD").textContent = String(days).padStart(2, "0");
      document.getElementById("cdH").textContent = String(hours).padStart(2, "0");
      document.getElementById("cdM").textContent = String(mins).padStart(2, "0");
    }
    updateCountdown();
    setInterval(updateCountdown, 30000);

    // 3. Scroll Reveal Observer
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    document.querySelectorAll(".rv").forEach((el) => observer.observe(el));

    // 4. Scratch-to-Reveal Canvas Discs
    const discs = Array.from(document.querySelectorAll(".disc"));
    const revDone = document.getElementById("revDone");
    let revealedCount = 0;

    discs.forEach((disc) => {
      const canvas = disc.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      let isDrawing = false;
      let isDone = false;

      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, "#d7be82");
      grad.addColorStop(0.5, "#b89552");
      grad.addColorStop(1, "#9a7a3e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "rgba(255,255,255,0.28)";
      for (let i = 0; i < 40; i++) {
        ctx.fillRect(Math.random() * 84, Math.random() * 84, 2, 2);
      }

      const scratch = (x, y) => {
        if (isDone) return;
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.fill();
      };

      const checkPercent = () => {
        if (isDone) return;
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let transparent = 0;
        for (let i = 3; i < pixels.length; i += 4) {
          if (pixels[i] === 0) transparent++;
        }
        if (transparent / (canvas.width * canvas.height) > 0.42) {
          isDone = true;
          disc.classList.add("revealed");
          revealedCount++;
          if (revealedCount === discs.length) {
            revDone.classList.add("show");
          }
        }
      };

      const getPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
          x: (clientX - rect.left) * (canvas.width / rect.width),
          y: (clientY - rect.top) * (canvas.height / rect.height),
        };
      };

      canvas.addEventListener("pointerdown", (e) => {
        isDrawing = true;
        const p = getPos(e);
        scratch(p.x, p.y);
      });
      window.addEventListener("pointermove", (e) => {
        if (!isDrawing) return;
        const p = getPos(e);
        scratch(p.x, p.y);
      });
      window.addEventListener("pointerup", () => {
        if (isDrawing) {
          isDrawing = false;
          checkPercent();
        }
      });
    });

    // 5. Calendar Popovers
    document.querySelectorAll(".caltoggle").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const wrap = btn.closest(".calwrap");
        const isOpen = wrap.classList.contains("open");
        document.querySelectorAll(".calwrap.open").forEach((w) => w.classList.remove("open"));
        if (!isOpen) wrap.classList.add("open");
      });
    });
    document.addEventListener("click", () => {
      document.querySelectorAll(".calwrap.open").forEach((w) => w.classList.remove("open"));
    });

    // 6. RSVP Steppers, Radio Dimming & WhatsApp Redirect
    /*document.querySelectorAll(".evBlk").forEach((blk) => {
      const cnt = blk.querySelector(".cnt");
      const out = cnt.querySelector("output");
      const hidden = cnt.querySelector("input[type='hidden']");

      blk.querySelectorAll("input[type='radio']").forEach((r) => {
        r.addEventListener("change", () => {
          cnt.classList.toggle("disabled", r.value === "no" && r.checked);
        });
      });

      cnt.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", () => {
          let val = parseInt(out.textContent, 10) + parseInt(b.dataset.step, 10);
          val = Math.min(12, Math.max(1, val));
          out.textContent = val;
          hidden.value = val;
        });
      });
    });

    document.getElementById("rsvpForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.target;
      const name = form.name.value.trim();
      if (!name) {
        form.name.focus();
        return;
      }
      const mehndi = form.att_mehndi.value === "yes" ? `Yes (${form.guests_mehndi.value})` : "No";
      const barat = form.att_barat.value === "yes" ? `Yes (${form.guests_barat.value})` : "No";
      const walima = form.att_walima.value === "yes" ? `Yes (${form.guests_walima.value})` : "No";
      const msg = form.message.value.trim();

      const text = `Assalam-o-Alaikum! RSVP for Farhan Javed Niazi's Wedding:%0AName: ${encodeURIComponent(name)}%0AMehndi: ${mehndi}%0ABarat: ${barat}%0AWalima: ${walima}${msg ? `%0AMessage: ${encodeURIComponent(msg)}` : ""}`;
      window.open(`https://wa.me/923219508393?text=${text}`, "_blank");

      document.getElementById("doneTitle").textContent = `Thank you, ${name}`;
      document.getElementById("rsvpBox").classList.add("submitted");
    });*/

    // 7. Bilingual EN / Urdu Toggle
    const langToggle = document.getElementById("langToggle");
    let currentLang = "en";
    langToggle.addEventListener("click", () => {
      currentLang = currentLang === "en" ? "ur" : "en";
      document.documentElement.lang = currentLang;
      document.documentElement.dir = currentLang === "ur" ? "rtl" : "ltr";
      langToggle.textContent = currentLang === "en" ? "اردو" : "EN";

      document.querySelectorAll("[data-en][data-ur]").forEach((el) => {
        el.innerHTML = el.getAttribute(`data-${currentLang}`);
      });
      document.querySelectorAll("[data-en-ph][data-ur-ph]").forEach((el) => {
        el.placeholder = el.getAttribute(`data-${currentLang}-ph`);
      });
    });
