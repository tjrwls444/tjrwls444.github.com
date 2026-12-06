import { WEDDING_CONFIG as config } from "./config.js";
import { copyText } from "./lib/clipboard.js";
import { normalizeGallery, shiftGalleryIndex } from "./lib/gallery.js";
import {
  collectGalleryUrls,
  prefetchImages,
} from "./lib/gallery-prefetch.js";
import { shouldShowScrollTop } from "./lib/scroll-top.js";
import {
  hydrateGalleryThumbs,
  mountWeddingMap,
  renderAll,
  renderContactModal,
  renderGallery,
  tickCountdown,
} from "./render.js";
import {
  collectIntroTaglinePaths,
  playIntroHandwrite,
} from "./lib/intro-handwrite.js";
import { resolveIntroSequenceWaits } from "./lib/intro-sequence.logic.js";

/** @type {{ index: number }} */
const lightboxState = { index: 0 };

/** @param {HTMLElement | null} toast @param {string} message */
const showToast = (toast, message) => {
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  toast.classList.add("is-visible");
  window.setTimeout(() => {
    toast.classList.remove("is-visible");
    toast.hidden = true;
  }, 1800);
};

const setupReveal = () => {
  const nodes = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.16 }
  );

  nodes.forEach((node) => observer.observe(node));
};

const setupScrollTopButton = () => {
  const btn = document.querySelector("[data-scroll-top]");
  if (!(btn instanceof HTMLElement)) return;

  const sync = () => {
    btn.hidden = !shouldShowScrollTop(window.scrollY);
  };

  sync();
  window.addEventListener("scroll", sync, { passive: true });
};

/**
 * @param {HTMLAudioElement} audio
 * @param {HTMLElement} toggle
 */
const playBgm = async (audio, toggle) => {
  await audio.play();
  toggle.classList.add("is-on");
  toggle.setAttribute("aria-pressed", "true");
};

/**
 * @param {HTMLAudioElement} audio
 * @param {HTMLElement} toggle
 */
const pauseBgm = (audio, toggle) => {
  audio.pause();
  toggle.classList.remove("is-on");
  toggle.setAttribute("aria-pressed", "false");
};

/** @param {string} src */
const bgmExists = async (src) => {
  try {
    const head = await fetch(src, { method: "HEAD" });
    if (head.ok) return true;
    const get = await fetch(src, { method: "GET", headers: { Range: "bytes=0-0" } });
    return get.ok || get.status === 206;
  } catch {
    return false;
  }
};

/** @type {{ userPaused: boolean, started: boolean }} */
const bgmState = { userPaused: false, started: false };

/**
 * @param {HTMLAudioElement} audio
 * @param {HTMLElement} toggle
 * @param {() => void} cleanup
 */
const startBgmFromScroll = (audio, toggle, cleanup) => {
  if (bgmState.userPaused || bgmState.started || !audio.paused) return;

  void playBgm(audio, toggle)
    .then(() => {
      bgmState.started = true;
      cleanup();
    })
    .catch(() => {});
};

/**
 * 스크롤(또는 터치 스크롤) 시 재생. ♪로 끈 뒤에는 스크롤로 다시 켜지 않음.
 * @param {HTMLAudioElement | null} audio
 * @param {HTMLElement | null} toggle
 */
const setupBgm = async (audio, toggle) => {
  if (!audio || !toggle || !config.bgmSrc) return;
  if (!(await bgmExists(config.bgmSrc))) return;

  audio.src = config.bgmSrc;
  audio.setAttribute("playsinline", "");
  toggle.hidden = false;

  const onScrollPlay = () => startBgmFromScroll(audio, toggle, cleanup);

  const cleanup = () => {
    window.removeEventListener("scroll", onScrollPlay);
    document.removeEventListener("touchmove", onScrollPlay);
    document.removeEventListener("wheel", onScrollPlay);
  };

  window.addEventListener("scroll", onScrollPlay, { passive: true });
  document.addEventListener("touchmove", onScrollPlay, { passive: true });
  document.addEventListener("wheel", onScrollPlay, { passive: true });
};

/**
 * @param {HTMLAudioElement | null} audio
 * @param {HTMLElement | null} toggle
 */
const toggleBgm = async (audio, toggle) => {
  if (!audio || !toggle) return;
  if (audio.paused) {
    try {
      await playBgm(audio, toggle);
      bgmState.started = true;
      bgmState.userPaused = false;
    } catch {
      showToast(
        document.querySelector("[data-toast]"),
        "재생이 차단되었습니다. 다시 눌러 주세요."
      );
    }
    return;
  }
  pauseBgm(audio, toggle);
  bgmState.userPaused = true;
};

/** @param {string} url */
const paintQr = (url) => {
  const target = document.querySelector("[data-qr-target]");
  if (!(target instanceof HTMLElement)) return;
  const factory = /** @type {any} */ (window).qrcode;
  if (typeof factory !== "function") {
    target.textContent = url;
    return;
  }

  const qr = factory(0, "M");
  qr.addData(url);
  qr.make();
  target.innerHTML = qr.createImgTag(5, 8);
};

const openQr = () => {
  const modal = document.querySelector("[data-qr-modal]");
  if (!(modal instanceof HTMLElement)) return;
  paintQr(location.href.split("#")[0]);
  modal.hidden = false;
};

const closeQr = () => {
  const modal = document.querySelector("[data-qr-modal]");
  if (modal instanceof HTMLElement) modal.hidden = true;
};

/** @param {"groom" | "bride"} side */
const openContactModal = (side) => {
  const modal = document.querySelector("[data-contact-modal]");
  if (!(modal instanceof HTMLElement)) return;
  renderContactModal(side);
  modal.hidden = false;
};

const closeContactModal = () => {
  const modal = document.querySelector("[data-contact-modal]");
  if (modal instanceof HTMLElement) modal.hidden = true;
};

/** @param {number} index */
const showLightboxImage = (index) => {
  const items = normalizeGallery(config.gallery);
  if (!items.length) return;

  const safeIndex = ((index % items.length) + items.length) % items.length;
  lightboxState.index = safeIndex;

  const img = document.querySelector("[data-lightbox-img]");
  const count = document.querySelector("[data-lightbox-count]");
  if (img instanceof HTMLImageElement) {
    img.alt = `갤러리 ${safeIndex + 1}`;
    img.src = items[safeIndex].src;
  }
  if (count instanceof HTMLElement) {
    count.textContent = `${safeIndex + 1} / ${items.length}`;
  }
};

/** @param {number} index */
const openLightbox = (index) => {
  const box = document.querySelector("[data-lightbox]");
  if (!(box instanceof HTMLElement)) return;
  showLightboxImage(index);
  box.hidden = false;
  document.body.classList.add("is-lightbox-open");
};

const closeLightbox = () => {
  const box = document.querySelector("[data-lightbox]");
  const img = document.querySelector("[data-lightbox-img]");
  if (box instanceof HTMLElement) box.hidden = true;
  if (img instanceof HTMLImageElement) img.removeAttribute("src");
  document.body.classList.remove("is-lightbox-open");
};

/** @param {1 | -1} delta */
const stepLightbox = (delta) => {
  const items = normalizeGallery(config.gallery);
  showLightboxImage(shiftGalleryIndex(lightboxState.index, items.length, delta));
};

/** @param {string} tabId */
const activateTab = (tabId) => {
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-tab") === tabId);
  });
  document.querySelectorAll("[data-panel]").forEach((panel) => {
    if (panel instanceof HTMLElement) {
      panel.hidden = panel.getAttribute("data-panel") !== tabId;
    }
  });
};

/** @param {HTMLElement | null} toast */
const shareInvitation = async (toast) => {
  const payload = {
    title: config.share.title,
    text: config.share.text,
    url: location.href.split("#")[0],
  };

  if (navigator.share) {
    try {
      await navigator.share(payload);
      return;
    } catch {
      /* cancelled */
    }
  }

  const result = await copyText(payload.url);
  showToast(toast, result.ok ? "링크를 복사했습니다." : "공유를 지원하지 않습니다.");
};

/**
 * @param {string} action
 * @param {HTMLElement} el
 * @param {{ toast: HTMLElement | null, audio: HTMLAudioElement | null, bgmBtn: HTMLElement | null, galleryExpanded: { value: boolean } }} ctx
 */
const runAction = async (action, el, ctx) => {
  if (action === "copy-address") {
    const result = await copyText(config.venue.address);
    showToast(ctx.toast, result.ok ? "주소를 복사했습니다." : "복사에 실패했습니다.");
    return;
  }
  if (action === "copy-account") {
    const result = await copyText(el.dataset.value ?? "");
    showToast(ctx.toast, result.ok ? "계좌번호를 복사했습니다." : "복사에 실패했습니다.");
    return;
  }
  if (action === "copy-link") {
    const result = await copyText(location.href.split("#")[0]);
    showToast(ctx.toast, result.ok ? "주소를 복사했습니다." : "복사에 실패했습니다.");
    return;
  }
  if (action === "share") {
    await shareInvitation(ctx.toast);
    return;
  }
  if (action === "scroll-top") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  if (action === "show-qr") {
    openQr();
    return;
  }
  if (action === "qr-close") {
    closeQr();
    return;
  }
  if (action === "open-contact") {
    const side = el.dataset.side === "bride" ? "bride" : "groom";
    openContactModal(side);
    return;
  }
  if (action === "contact-close") {
    closeContactModal();
    return;
  }
  if (action === "lightbox-open") {
    openLightbox(Number(el.dataset.index ?? 0));
    return;
  }
  if (action === "lightbox-prev") {
    stepLightbox(-1);
    return;
  }
  if (action === "lightbox-next") {
    stepLightbox(1);
    return;
  }
  if (action === "lightbox-close") {
    closeLightbox();
    return;
  }
  if (action === "gallery-more") {
    ctx.galleryExpanded.value = true;
    renderGallery(document, true);
    hydrateGalleryThumbs(document, { includeCollapsed: true });
    return;
  }
  if (action === "tab" && el.dataset.tab) {
    activateTab(el.dataset.tab);
    return;
  }
  if (action === "toggle-bgm") {
    await toggleBgm(ctx.audio, ctx.bgmBtn);
  }
};

/** @param {number} ms */
const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const waitFontsReady = () => {
  if (!document.fonts?.ready) return Promise.resolve();
  return Promise.race([document.fonts.ready, wait(4000)]);
};

/** 준비 끝 → 인트로 문구 표시 */
const revealIntroMark = () => {
  const veil = document.querySelector("[data-intro-veil]");
  if (veil instanceof HTMLElement) veil.classList.remove("is-loading");
};

/** 첫 진입: 좌우 문 열림 + 커버 문구/사진 등장 */
const finishIntro = () => {
  const veil = document.querySelector("[data-intro-veil]");
  const cover = document.querySelector("[data-cover]");

  document.body.classList.remove("is-intro");
  document.body.classList.add("is-intro-done");
  if (cover instanceof HTMLElement) cover.classList.add("is-ready");
  if (!(veil instanceof HTMLElement)) return;

  veil.classList.add("is-done");
  window.setTimeout(() => {
    veil.setAttribute("hidden", "");
    veil.setAttribute("aria-hidden", "true");
  }, 1500);
};

/** 페이지 준비 후 갤러리 thumb → 원본 순으로 백그라운드 프리페치 */
const warmGalleryAssets = async () => {
  const items = normalizeGallery(config.gallery);
  const { thumbs, originals } = collectGalleryUrls(items);

  // 화면에 보이는 미리보기부터 DOM에 붙임 (캐시되면 즉시 표시)
  hydrateGalleryThumbs(document, { includeCollapsed: false });
  await prefetchImages(thumbs, 3);
  hydrateGalleryThumbs(document, { includeCollapsed: true });

  // 라이트박스 원본은 더 낮은 동시성으로 미리 받아 클릭 시 바로 보이게
  await prefetchImages(originals, 2);
};

const scheduleGalleryWarmup = () => {
  // 인트로 직후 바로 미리보기 thumb 붙이고, 원본 프리페치는 idle에
  hydrateGalleryThumbs(document, { includeCollapsed: false });
  const run = () => {
    void warmGalleryAssets();
  };
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(run, { timeout: 1200 });
    return;
  }
  window.setTimeout(run, 200);
};

/** 이름 페이드인 클래스 */
const revealIntroNames = () => {
  const veil = document.querySelector("[data-intro-veil]");
  if (veil instanceof HTMLElement) veil.classList.add("is-names-in");
};

/**
 * 준비 → 이름 페이드인 → tagline 손글씨 → 1초 → 문 열림
 * @param {{ audio: HTMLAudioElement | null, bgm: HTMLElement | null }} ctx
 */
const bootstrapIntro = async ({ audio, bgm }) => {
  const reduced = prefersReducedMotion();
  await Promise.all([waitFontsReady(), renderAll(document)]);

  const waits = resolveIntroSequenceWaits({
    reducedMotion: reduced,
    hasTaglinePaths: collectIntroTaglinePaths(document).length > 0,
  });

  // 0초: 문만 있는 빈 화면 → 이후 박자마다 등장
  if (waits.emptyHoldMs > 0) await wait(waits.emptyHoldMs);

  // 마크를 먼저 그린 뒤(이름 opacity:0) 페이드 클래스를 붙여
  // 브라우저가 0→1 전환을 건너뛰지 않게 한다.
  revealIntroMark();
  if (waits.beforeNamesMs > 0) await wait(waits.beforeNamesMs);
  revealIntroNames();
  if (waits.namesFadeMs > 0) await wait(waits.namesFadeMs);
  if (waits.afterNamesGapMs > 0) await wait(waits.afterNamesGapMs);

  await playIntroHandwrite(document, { reducedMotion: reduced });
  if (waits.afterTaglineDoorMs > 0) await wait(waits.afterTaglineDoorMs);

  finishIntro();
  setupReveal();
  setupScrollTopButton();
  void setupBgm(audio, bgm);
  void mountWeddingMap(document);
  scheduleGalleryWarmup();
};

export const initWeddingApp = () => {
  const toastEl = document.querySelector("[data-toast]");
  const audioEl = document.querySelector("[data-bgm]");
  const bgmBtn = document.querySelector("[data-action='toggle-bgm']");
  const toast = toastEl instanceof HTMLElement ? toastEl : null;
  const audio = audioEl instanceof HTMLAudioElement ? audioEl : null;
  const bgm = bgmBtn instanceof HTMLElement ? bgmBtn : null;
  const galleryExpanded = { value: false };

  void bootstrapIntro({ audio, bgm });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const contactModal = document.querySelector("[data-contact-modal]");
    if (
      contactModal instanceof HTMLElement &&
      !contactModal.hidden &&
      target === contactModal
    ) {
      closeContactModal();
      return;
    }

    const lightbox = document.querySelector("[data-lightbox]");
    if (
      lightbox instanceof HTMLElement &&
      !lightbox.hidden &&
      target === lightbox
    ) {
      closeLightbox();
      return;
    }

    const actionEl = target.closest("[data-action]");
    if (!(actionEl instanceof HTMLElement) || !actionEl.dataset.action) return;
    void runAction(actionEl.dataset.action, actionEl, {
      toast,
      audio,
      bgmBtn: bgm,
      galleryExpanded,
    });
  });

  document.addEventListener("keydown", (event) => {
    const lightbox = document.querySelector("[data-lightbox]");
    if (!(lightbox instanceof HTMLElement) || lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") stepLightbox(-1);
    if (event.key === "ArrowRight") stepLightbox(1);
  });

  /** 라이트박스 좌우 스와이프 */
  (() => {
    const box = document.querySelector("[data-lightbox]");
    if (!(box instanceof HTMLElement)) return;
    /** @type {number | null} */
    let startX = null;
    box.addEventListener(
      "touchstart",
      (event) => {
        startX = event.changedTouches[0]?.clientX ?? null;
      },
      { passive: true }
    );
    box.addEventListener(
      "touchend",
      (event) => {
        if (startX === null || box.hidden) return;
        const endX = event.changedTouches[0]?.clientX ?? startX;
        const delta = endX - startX;
        startX = null;
        if (Math.abs(delta) < 48) return;
        stepLightbox(delta < 0 ? 1 : -1);
      },
      { passive: true }
    );
  })();

  window.setInterval(() => tickCountdown(document), 1000);
  document.documentElement.dataset.ready = "true";
};
