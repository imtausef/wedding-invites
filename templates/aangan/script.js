/* ============================================================
       1. HERO ENTRANCE & SCROLL REVEAL
       ============================================================ */
    window.addEventListener("DOMContentLoaded", () => {
      requestAnimationFrame(() => {
        document.getElementById("heroBox").classList.add("on");
        document.getElementById("scrollHint").classList.add("on");
      });

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io.unobserve(e.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      document.querySelectorAll(".rv").forEach((el) => io.observe(el));

      // Show sound toggle only if <audio> has a src
      const audio = document.getElementById("bgAudio");
      const volWrap = document.getElementById("volWrap");
      const volBtn = document.getElementById("vol");
      if (audio && audio.getAttribute("src")) {
        volWrap.hidden = false;
        volBtn.addEventListener("click", () => {
          if (audio.paused) {
            audio.play().catch(() => {});
            volBtn.setAttribute("aria-label", "Mute Sound");
          } else {
            audio.pause();
            volBtn.setAttribute("aria-label", "Unmute Sound");
          }
        });
      }

      // Show video smoothly if src is added later
      const film = document.getElementById("film");
      if (film && film.getAttribute("src")) {
        film.classList.add("ready");
        film.play().catch(() => {});
      }
    });

    /* ============================================================
       2. HEART SCRATCH-TO-REVEAL CANVAS
       ============================================================ */
    (function initScratch() {
      const canvas = document.getElementById("scratch");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const W = canvas.width;
      const H = canvas.height;
      let isDrawing = false;
      let cleared = false;

      // Paint metallic gold/sage foil
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#b8a378");
      grad.addColorStop(0.35, "#d8c69e");
      grad.addColorStop(0.65, "#a69267");
      grad.addColorStop(1, "#c7b48b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle shimmer text on foil
      ctx.fillStyle = "rgba(59, 68, 50, 0.72)";
      ctx.font = "italic 20px 'Cormorant Garamond', Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("Scratch here", W / 2, H / 2 + 6);

      function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
          x: ((clientX - rect.left) / rect.width) * W,
          y: ((clientY - rect.top) / rect.height) * H
        };
      }

      function scratchAt(pos) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      function checkProgress() {
        if (cleared) return;
        const data = ctx.getImageData(0, 0, W, H).data;
        let transparent = 0;
        for (let i = 3; i < data.length; i += 16) {
          if (data[i] < 128) transparent++;
        }
        if (transparent / (data.length / 16) > 0.42) {
          cleared = true;
          canvas.classList.add("cleared");
        }
      }

      canvas.addEventListener("pointerdown", (e) => {
        isDrawing = true;
        scratchAt(getPos(e));
      });
      window.addEventListener("pointermove", (e) => {
        if (!isDrawing || cleared) return;
        scratchAt(getPos(e));
      });
      window.addEventListener("pointerup", () => {
        if (isDrawing) {
          isDrawing = false;
          checkProgress();
        }
      });
      canvas.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          cleared = true;
          canvas.classList.add("cleared");
        }
      });
    })();

    /* ============================================================
       3. SAVE THE DATE (.ICS CALENDAR DOWNLOAD)
       ============================================================ */
    document.getElementById("saveDate").addEventListener("click", () => {
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Walima Invitation//EN",
        "BEGIN:VEVENT",
        "DTSTART:20270421T133000Z", // 6:30 PM PKT (UTC+5)
        "DTEND:20270421T170000Z",   // 10:00 PM PKT (UTC+5)
        "SUMMARY:Walima Ceremony - Asar & Fatimah",
        "DESCRIPTION:We are honored to welcome you to the Walima of Asar & Fatimah.",
        "LOCATION:Encore by Zafar Group, Lahore",
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Asar-and-Fatimah-Walima.ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    /* ============================================================
       4. PHOTO SLIDESHOW (AUTO + SWIPE + DOTS)
       ============================================================ */
    (function initSlides() {
      const slides = Array.from(document.querySelectorAll("#slides .slide"));
      const dotsWrap = document.getElementById("dots");
      if (!slides.length) return;
      let idx = 0;
      let timer;

      slides.forEach((_, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", `Go to photo ${i + 1}`);
        b.addEventListener("click", () => { show(i); reset(); });
        dotsWrap.appendChild(b);
      });

      const dots = Array.from(dotsWrap.querySelectorAll("button"));

      function show(i) {
        idx = (i + slides.length) % slides.length;
        slides.forEach((s, n) => s.classList.toggle("active", n === idx));
        dots.forEach((d, n) => d.classList.toggle("active", n === idx));
      }

      function reset() {
        clearInterval(timer);
        timer = setInterval(() => show(idx + 1), 4200);
      }

      const container = document.getElementById("slides");
      let startX = 0;
      container.addEventListener("pointerdown", (e) => { startX = e.clientX; });
      container.addEventListener("pointerup", (e) => {
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 40) {
          show(dx < 0 ? idx + 1 : idx - 1);
          reset();
        }
      });

      show(0);
      reset();
    })();

    /* ============================================================
       5. LIVE COUNTDOWN TIMER
       ============================================================ */
    (function initCountdown() {
      const target = new Date("2027-04-21T18:30:00+05:00").getTime();
      const pad = (n) => String(n).padStart(2, "0");

      function tick() {
        const diff = Math.max(0, target - Date.now());
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        document.getElementById("cdDays").textContent = pad(d);
        document.getElementById("cdHours").textContent = pad(h);
        document.getElementById("cdMins").textContent = pad(m);
        document.getElementById("cdSecs").textContent = pad(s);
      }
      tick();
      setInterval(tick, 1000);
    })();

    /* ============================================================
       6. RSVP FORM
       ============================================================ */
    (function initRsvp() {
      const form = document.getElementById("rf");
      const err = document.getElementById("rsvpErr");
      const done = document.getElementById("rsvpDone");
      const doneMsg = document.getElementById("rsvpDoneMsg");
      const guestSelect = document.getElementById("guestSelect");

      form.querySelectorAll('input[name="att"]').forEach((r) => {
        r.addEventListener("change", () => {
          guestSelect.style.display = r.value === "no" && r.checked ? "none" : "block";
        });
      });

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        err.textContent = "";
        const name = form.name.value.trim();
        const att = form.att.value;
        if (!name) {
          err.textContent = "Please enter your name.";
          return;
        }
        if (!att) {
          err.textContent = "Please select whether you will attend.";
          return;
        }
        const guests = form.guests.value;
        doneMsg.textContent =
          att === "yes"
            ? `Thank you, ${name}! We look forward to welcoming ${guests === "1" ? "you" : guests + " guests"}.`
            : `Thank you for letting us know, ${name}. We will miss you!`;
        form.hidden = true;
        done.hidden = false;
      });

      document.getElementById("rsvpEdit").addEventListener("click", () => {
        done.hidden = true;
        form.hidden = false;
      });
    })();
