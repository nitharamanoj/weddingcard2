/* =========================================================
   EASY CONFIGURATION — Update your wedding date & photos here
   ========================================================= */
const WEDDING_CONFIG = {
    // Local wedding date and time, including the venue's UTC offset.
    targetDateISO: "2027-01-11T11:00:00+05:30",
    monthNames: [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ],
    // Add photo file paths here to show the gallery.
    galleryPhotos: [
        { src: "images/wedding-flat-lay-with-rosary.png", preview: "images/wedding-flat-lay-with-rosary-preview.jpg", alt: "A rosary lies beside Betty and Binju’s wedding program and invitation, surrounded by white roses, gold rings, and a lit candle." },
        { src: "images/bible.png", preview: "images/bible-preview.webp", alt: "Wedding rings on an open Bible with Matthew 19:6 highlighted and white roses nearby" },
        { src: "images/ivory-lace.png", preview: "images/ivory-lace-preview.webp", alt: "The bride and groom rest their ringed hands on an open Bible, framed by her ivory lace sleeve." },
        { src: "images/im6.jpg", alt: "The couple toast with champagne flutes decorated with white roses." },
        { src: "images/sweet.png", preview: "images/sweet-preview.webp", alt: "Gold-wrapped chocolates on wedding favor cards that read ‘Love is Sweet’, ‘Binju & Betty’ and ‘11 January 2027’." },
        { src: "images/im8.jpg", alt: "Two wooden chairs tied with white roses and ribbons face the church altar." },
        { src: "Romantic Garden Wedding Walk.png", preview: "images/garden-walk-preview.webp", alt: "The bride and groom walk hand in hand along a sunlit garden path lined with white flowers." }
    ]
};

/* ================= COUNTDOWN & DYNAMIC CALENDAR ================= */
function initCountdownAndCalendar() {
    const target = new Date(WEDDING_CONFIG.targetDateISO);
    const daysEl = document.getElementById("countdownDays");
    const hoursEl = document.getElementById("countdownHours");
    const minutesEl = document.getElementById("countdownMinutes");
    const secondsEl = document.getElementById("countdownSeconds");

    function updateCountdown() {
        const now = new Date();
        let diff = Math.max(0, Math.floor((target - now) / 1000));
        const days = Math.floor(diff / 86400);
        diff %= 86400;
        const hours = Math.floor(diff / 3600);
        diff %= 3600;
        const mins = Math.floor(diff / 60);
        const secs = diff % 60;
        daysEl.textContent = String(days).padStart(2, "0");
        hoursEl.textContent = String(hours).padStart(2, "0");
        minutesEl.textContent = String(mins).padStart(2, "0");
        secondsEl.textContent = String(secs).padStart(2, "0");
    }

    if (daysEl && hoursEl && minutesEl && secondsEl) {
        updateCountdown();
        setInterval(updateCountdown, 1000);
    }

    // Build Monthly Calendar highlighting the wedding day with a heart
    const [year, monthNumber, weddingDay] = WEDDING_CONFIG.targetDateISO.slice(0, 10).split("-").map(Number);
    const month = monthNumber - 1;

    const calTitle = document.getElementById("calendarMonthTitle");
    const calGrid = document.getElementById("calendarDaysGrid");
    if (!calTitle || !calGrid) return;

    calTitle.textContent = `${WEDDING_CONFIG.monthNames[month]} ${year}`;
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    calGrid.innerHTML = "";
    for (let i = 0; i < firstWeekday; i++) {
        calGrid.appendChild(document.createElement("div"));
    }
    for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement("div");
        cell.className = "cal-cell";
        if (d === weddingDay) {
            cell.innerHTML = `
                <div class="cal-heart-day" aria-label="Wedding day ${d}">
                    <svg viewBox="0 0 24 22" aria-hidden="true">
                        <path d="M12 21C12 21 1.5 13.5 1.5 7.5C1.5 4.46 3.96 2 7 2C8.76 2 10.35 2.81 11.4 4.09L12 4.8L12.6 4.09C13.65 2.81 15.24 2 17 2C20.04 2 22.5 4.46 22.5 7.5C22.5 13.5 12 21 12 21Z"/>
                    </svg>
                    <span>${d}</span>
                </div>`;
        } else {
            cell.textContent = d;
        }
        calGrid.appendChild(cell);
    }
}

/* ================= 3D COVERFLOW PHOTO GALLERY ================= */
function initGallery() {
    const gallery = document.getElementById("photoGallery");
    const photos = WEDDING_CONFIG.galleryPhotos;
    if (!gallery || photos.length === 0) return;

    const stage = document.getElementById("coverflowStage");
    const counter = document.getElementById("galleryCounter");
    const prevBtn = document.getElementById("galleryPrev");
    const nextBtn = document.getElementById("galleryNext");
    const lightboxModal = document.getElementById("lightboxModal");
    const lightboxImg = document.getElementById("lightboxImg");

    if (!stage) return;

    gallery.classList.toggle("gallery-section--single", photos.length === 1);
    let activeIdx = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    let slideshowTimer;

    const slides = photos.map((photo, idx) => {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "gallery-slide";
        const img = document.createElement("img");
        const picture = document.createElement("picture");
        if (photo.avif) {
            const source = document.createElement("source");
            source.type = "image/avif";
            source.srcset = photo.avif;
            picture.appendChild(source);
        }
        picture.appendChild(img);
        img.decoding = "async";
        img.src = photo.preview || photo.src;
        img.alt = photo.alt;
        if (photo.filter) img.style.filter = photo.filter;
        if (photo.position) img.style.objectPosition = photo.position;
        el.appendChild(picture);

        if (photo.preview) {
            const fullPhoto = document.createElement("link");
            fullPhoto.rel = "preload";
            fullPhoto.as = "image";
            fullPhoto.fetchPriority = "low";
            fullPhoto.href = photo.src;
            document.head.appendChild(fullPhoto);
        }

        el.addEventListener("click", () => {
            if (idx === activeIdx) {
                lightboxImg.src = photo.preview ? photo.src : (img.currentSrc || img.src);
                lightboxImg.alt = photo.alt;
                lightboxImg.style.filter = photo.filter || "";
                lightboxModal.showModal();
            } else {
                activeIdx = idx;
                renderCoverflow();
            }
            syncTimer();
        });

        stage.appendChild(el);
        return el;
    });

    function renderCoverflow() {
        const total = slides.length;
        slides.forEach((slide, idx) => {
            let offset = idx - activeIdx;
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const absOff = Math.abs(offset);
            const tx = offset * 58;
            const tz = -absOff * 145;
            const ry = offset * 42;
            const scale = offset === 0 ? 1 : Math.max(0.7, 1 - absOff * 0.14);
            const opacity = offset === 0 ? 1 : absOff === 1 ? 0.78 : absOff === 2 ? 0.45 : 0.15;

            slide.classList.toggle("is-center", offset === 0);
            slide.tabIndex = offset === 0 ? 0 : -1;
            slide.style.transform = offset === 0 ? "none" :
                `translateX(${tx}%) translateZ(${tz}px) rotateY(${ry}deg) scale(${scale})`;
            slide.style.opacity = opacity;
            slide.style.zIndex = 100 - absOff;
        });

        counter.textContent = `${activeIdx + 1} / ${total}`;
    }

    function moveBy(step) {
        activeIdx = (activeIdx + step + slides.length) % slides.length;
        renderCoverflow();
    }

    function syncTimer() {
        clearInterval(slideshowTimer);
        const readingPhoto = lightboxModal.open || gallery.querySelector(":focus-visible");
        if (inView && !document.hidden && !reducedMotion.matches && !readingPhoto && slides.length > 1) {
            slideshowTimer = setInterval(() => moveBy(1), 4000);
        }
    }

    function browseBy(step) {
        moveBy(step);
        syncTimer();
    }

    prevBtn.addEventListener("click", () => browseBy(-1));
    nextBtn.addEventListener("click", () => browseBy(1));
    gallery.addEventListener("focusin", syncTimer);
    gallery.addEventListener("focusout", () => queueMicrotask(syncTimer));

    // Touch swipe support
    let touchStartX = 0;
    let touchStartY = 0;
    stage.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
    }, { passive: true });

    stage.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
            browseBy(dx < 0 ? 1 : -1);
        }
    }, { passive: true });

    if (lightboxModal) {
        lightboxModal.addEventListener("close", syncTimer);
        lightboxModal.addEventListener("click", (e) => {
            if (e.target === lightboxModal || e.target.id === "closeLightbox") {
                lightboxModal.close();
            }
        });
    }

    renderCoverflow();
    gallery.hidden = false;
    if (slides.length > 1) {
        new IntersectionObserver(([entry]) => {
            inView = entry.intersectionRatio >= 0.4;
            syncTimer();
        }, { threshold: 0.4 }).observe(stage);
        document.addEventListener("visibilitychange", syncTimer);
        reducedMotion.addEventListener("change", syncTimer);
    }
}

/* ================= GUESTBOOK (LOCAL STORAGE) ================= */
function initGuestbook() {
    const STORAGE_KEY = "binju_betty_guestbook_v2";

    const form = document.getElementById("guestbookForm");
    const nameInput = document.getElementById("gbName");
    const wishInput = document.getElementById("gbWish");
    const listEl = document.getElementById("wishesList");
    if (!form || !listEl) return;

    function loadWishes() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(saved) ? saved : [];
        } catch {
            return [];
        }
    }

    function renderWishes() {
        const items = loadWishes();
        listEl.innerHTML = "";
        items.forEach((item) => {
            const card = document.createElement("div");
            card.className = "wish-item";

            const head = document.createElement("div");
            head.className = "wish-item-head";

            const author = document.createElement("span");
            author.className = "wish-author";
            author.textContent = item.name;

            const date = document.createElement("span");
            date.className = "wish-date";
            date.textContent = item.date;

            const body = document.createElement("p");
            body.className = "wish-body";
            body.textContent = item.message;

            head.appendChild(author);
            head.appendChild(date);
            card.appendChild(head);
            card.appendChild(body);
            listEl.appendChild(card);
        });
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = nameInput.value.trim();
        const message = wishInput.value.trim();
        if (!name || !message) return;

        const items = loadWishes();
        const nowLabel = new Date().toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric"
        });
        items.unshift({ name, date: nowLabel, message });
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch {
            // Ignore storage quota errors
        }

        nameInput.value = "";
        wishInput.value = "";
        renderWishes();
        showToast("Thank you for sending your wishes! ♥");
    });

    renderWishes();
}

/* ================= TOAST ================= */
function showToast(text) {
    const toast = document.getElementById("toastMsg");
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("is-visible");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

/* ================= INVITATION MUSIC ================= */
function initMusicToggle() {
    const btn = document.getElementById("musicDiscBtn");
    const audio = document.getElementById("invitationMusic");
    const openBtn = document.getElementById("openBtn");
    if (!btn || !audio) return;
    let waitingForGesture = false;
    const songUrl = audio.src;
    let download = null;

    // A phone can defer native audio preloading until a tap. Buffer the song
    // on the cover, keeping the original URL available for an early Open.
    async function bufferOnCover() {
        const controller = new AbortController();
        download = controller;
        try {
            const response = await fetch(songUrl, { signal: controller.signal });
            if (!response.ok) throw new Error("Song download failed");
            const song = await response.blob();
            if (!controller.signal.aborted) audio.src = URL.createObjectURL(song);
        } catch {
            // The player can still stream the original URL.
        } finally {
            download = null;
            audio.preload = "auto";
        }
    }

    function syncButton() {
        const playing = !audio.paused && !audio.error;
        const label = `${playing ? "Pause" : "Play"} ${audio.title}`;
        btn.classList.toggle("is-playing", playing);
        btn.setAttribute("aria-label", label);
        btn.title = label;
    }

    audio.addEventListener("play", syncButton);
    audio.addEventListener("pause", syncButton);
    audio.addEventListener("error", syncButton);
    syncButton();

    async function playMusic(automatic) {
        waitingForGesture = false;
        download?.abort();
        if (audio.error) {
            audio.src = songUrl;
            audio.load();
        }
        try {
            await audio.play();
        } catch (error) {
            syncButton();
            if (automatic && error.name === "NotAllowedError") {
                waitingForGesture = true;
            } else if (!automatic && error.name !== "AbortError") {
                showToast("The music couldn’t play. Tap the music button to try again.");
            }
        }
    }

    btn.addEventListener("click", () => {
        waitingForGesture = false;
        if (audio.paused) playMusic(false);
        else audio.pause();
    });

    // Keep play() in the Open gesture, on the same document as the recording.
    openBtn.addEventListener("click", (event) => {
        if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) playMusic(true);
    });

    function retryOnGesture(event) {
        if (waitingForGesture && location.hash !== "#cover" && !event.target.closest("#musicDiscBtn, .back-cover-pill")) {
            playMusic(true);
        }
    }
    document.addEventListener("click", retryOnGesture);
    document.addEventListener("keydown", retryOnGesture);
    window.addEventListener("hashchange", (event) => {
        if (location.hash === "#cover") {
            waitingForGesture = false;
            audio.pause();
            audio.currentTime = 0;
        } else if (new URL(event.oldURL).hash === "#cover" && audio.paused) {
            playMusic(true);
        }
    });
    if (location.hash === "#cover" && window.fetch && window.AbortController && URL.createObjectURL) {
        bufferOnCover();
    } else {
        audio.preload = "auto";
        if (location.hash !== "#cover") playMusic(true);
    }
}

/* ================= INVITATION AUTO-SCROLL ================= */
function initAutoScroll() {
    const button = document.getElementById("autoScrollBtn");
    const page = document.scrollingElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!button || !page) return;

    const pixelsPerSecond = 32;
    let frame = null;

    function atBottom() {
        return page.scrollTop + page.clientHeight >= page.scrollHeight - 1;
    }

    function pause() {
        if (frame === null) return;
        cancelAnimationFrame(frame);
        frame = null;
        button.textContent = "Auto-scroll";
    }

    function start(delay = 0) {
        let lastTime = performance.now() + delay;
        let remainder = 0;
        button.textContent = "Pause scroll";

        function advance(now) {
            if (atBottom()) {
                pause();
                return;
            }
            if (now > lastTime) {
                remainder += Math.min(now - lastTime, 100) * pixelsPerSecond / 1000;
                const pixels = Math.floor(remainder);
                if (pixels > 0) {
                    window.scrollBy({ top: pixels, behavior: "instant" });
                    remainder -= pixels;
                }
                lastTime = now;
            }
            frame = requestAnimationFrame(advance);
        }
        frame = requestAnimationFrame(advance);
    }

    button.addEventListener("click", () => {
        if (frame !== null) {
            pause();
            return;
        }
        if (atBottom()) {
            window.scrollTo({ top: 0, behavior: "instant" });
        }
        start();
    });

    function pauseForInteraction(event) {
        if (!event.target.closest(".page-controls")) pause();
    }
    document.addEventListener("pointerdown", pauseForInteraction, { passive: true });
    document.addEventListener("focusin", pauseForInteraction);
    document.addEventListener("wheel", pause, { passive: true });
    document.addEventListener("keydown", (event) => {
        if (event.key === " " && event.target.closest("button")) return;
        if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Escape"].includes(event.key)) pause();
    });
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) pause();
    });
    reducedMotion.addEventListener("change", () => {
        if (reducedMotion.matches) pause();
    });
    window.addEventListener("pagehide", pause);

    button.hidden = false;
    function startOnOpen() {
        if (!reducedMotion.matches && !document.hidden && location.hash !== "#cover") start(1800);
    }
    window.addEventListener("hashchange", (event) => {
        if (location.hash === "#cover") pause();
        else if (new URL(event.oldURL).hash === "#cover") startOnOpen();
    });
    startOnOpen();
}

document.addEventListener("DOMContentLoaded", () => {
    initMusicToggle();
    // The invitation is hidden on the cover, so its text does not trigger font loads yet.
    if (location.hash === "#cover" && document.fonts) {
        const fonts = new Set(Array.from(document.fonts, face =>
            `${face.style} ${face.weight.split(" ")[0]} 1em ${face.family}`
        ));
        for (const font of fonts) document.fonts.load(font, "Betty & Binju").catch(() => {});
    }
    initCountdownAndCalendar();
    initGallery();
    initGuestbook();
    initAutoScroll();
});
