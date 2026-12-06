import { WEDDING_CONFIG as config } from "./config.js";
import { formatEnglishDate, formatKoreanDateTime } from "./lib/format-date.js";
import { buildMonthGrid } from "./lib/calendar.js";
import { calcCountdown } from "./lib/countdown.js";
import { toTelHref } from "./lib/tel.js";
import { buildStaticMapUrl } from "./lib/map-embed.js";
import {
  formatAccountDetail,
  formatAccountTitle,
  resolveKakaoPayUrl,
} from "./lib/account.js";
import { normalizeGallery } from "./lib/gallery.js";
import {
  createNaverWeddingMap,
  loadNaverMapsScript,
} from "./lib/naver-map.js";
import {
  canMountIntroTaglineSvg,
  extractIntroTaglineSvgMarkup,
  normalizeIntroTaglineAria,
  resolveIntroTaglineSvgSrc,
} from "./lib/intro-tagline.logic.js";
import { prepIntroHandwriteBeforeReveal } from "./lib/intro-handwrite.js";

/** @param {HTMLElement | null} el @param {string} text */
const setText = (el, text) => {
  if (el) el.textContent = text;
};

/** @param {ParentNode} root @param {string} key @param {string} value */
export const bindText = (root, key, value) => {
  root.querySelectorAll(`[data-bind="${key}"]`).forEach((el) => {
    setText(/** @type {HTMLElement} */ (el), value);
  });
};

/** @param {string} src @param {string} emptyLabel */
const createMedia = (src, emptyLabel) => {
  const media = document.createElement("div");
  media.className = "couple-card__media couple-card__media--empty";
  media.textContent = emptyLabel;

  const img = new Image();
  img.alt = emptyLabel;
  img.onload = () => {
    media.classList.remove("couple-card__media--empty");
    media.replaceChildren(img);
  };
  img.src = src;
  return media;
};

/** @param {ParentNode} root */
const bindStatic = (root) => {
  const formatted = formatKoreanDateTime(config.ceremonyAt);
  const dateLine = formatted.ok ? formatted.dateLine : "";
  const weekday = formatted.ok ? formatted.weekday : "";
  const timeLine = formatted.ok ? formatted.timeLine : "";

  const englishDate = formatEnglishDate(config.ceremonyAt);

  bindText(
    root,
    "introNames",
    `${config.groom.shortName} & ${config.bride.shortName}`
  );
  bindText(root, "introTagline", config.introTagline);
  const taglineMount = root.querySelector("[data-intro-tagline-mount]");
  if (taglineMount instanceof HTMLElement) {
    taglineMount.setAttribute(
      "aria-label",
      normalizeIntroTaglineAria(config.introTagline)
    );
  }
  bindText(root, "heroTagline", config.heroTagline);
  bindText(root, "heroCaption", config.heroCaption);
  bindText(root, "coverDateEn", englishDate.ok ? englishDate.value : "");
  bindText(root, "groomName", config.groom.name);
  bindText(root, "brideName", config.bride.name);
  bindText(root, "coverDate", `${dateLine} ${weekday}`.trim());
  bindText(root, "venueName", config.venue.name);
  bindText(root, "venueAddress", config.venue.address);
  bindText(root, "greetingTitle", config.greetingTitle);
  bindText(root, "greeting", config.greeting);
  bindText(root, "groomParents", config.groom.parentsLabel);
  bindText(root, "brideParents", config.bride.parentsLabel);
  bindText(root, "quoteText", config.quote.text);
  bindText(root, "quoteSource", `— ${config.quote.source}`);
  bindText(root, "parentsIntro", config.parentsIntro);
  bindText(root, "groomParentsLabel", config.parents.groom.label);
  bindText(root, "groomParentsNames", config.parents.groom.names);
  bindText(root, "brideParentsLabel", config.parents.bride.label);
  bindText(root, "brideParentsNames", config.parents.bride.names);
  bindText(root, "calendarTitle", dateLine || "예식일");
  bindText(root, "weekday", weekday);
  bindText(root, "timeLine", timeLine);
  bindText(root, "transportBus", config.transport.bus);
  bindText(root, "transportSubway", config.transport.subway);
  bindText(root, "transportCar", config.transport.car);
  bindText(root, "transportParking", config.transport.parking);
  bindText(root, "closing", config.closing);
};

/** @param {ParentNode} root */
const bindLinks = (root) => {
  const map = {
    naverMapUrl: config.venue.naverMapUrl,
    kakaoMapUrl: config.venue.kakaoMapUrl,
    tmapUrl: config.venue.tmapUrl,
    liveUrl: config.liveUrl,
  };

  root.querySelectorAll("[data-bind-href]").forEach((el) => {
    const key = el.getAttribute("data-bind-href");
    const href = key ? map[/** @type {keyof typeof map} */ (key)] : "";
    if (href) el.setAttribute("href", href);
    else el.setAttribute("hidden", "");
  });
};

/** @returns {Promise<string>} */
const resolveNaverClientId = async () => {
  const fromConfig = String(config.venue.naverMapClientId ?? "").trim();
  if (fromConfig) return fromConfig;

  try {
    const secrets = await import("./secrets.js");
    return String(secrets.NAVER_MAP_CLIENT_ID ?? "").trim();
  } catch {
    return "";
  }
};

/**
 * @param {ParentNode} root
 * @param {"naver" | "static" | "fallback"} mode
 */
const setMapMode = (root, mode) => {
  const naverEl = root.querySelector("[data-naver-map]");
  const staticEl = root.querySelector("[data-map-static]");
  const fallback = root.querySelector("[data-map-fallback]");

  if (naverEl instanceof HTMLElement) naverEl.hidden = mode !== "naver";
  if (staticEl instanceof HTMLElement) staticEl.hidden = mode !== "static";
  if (fallback instanceof HTMLElement) fallback.hidden = mode !== "fallback";
};

/** @param {ParentNode} root */
const showStaticMap = (root) => {
  const image = root.querySelector("[data-map-image]");
  if (!(image instanceof HTMLImageElement)) {
    setMapMode(root, "fallback");
    return;
  }

  const show = (src) => {
    image.onload = () => setMapMode(root, "static");
    image.onerror = () => setMapMode(root, "fallback");
    image.src = src;
  };

  if (config.venue.mapImage) {
    show(encodeURI(config.venue.mapImage));
    return;
  }

  const staticMap = buildStaticMapUrl(config.venue.lat, config.venue.lng);
  if (!staticMap.ok) {
    setMapMode(root, "fallback");
    return;
  }

  show(staticMap.url);
};

/** @param {ParentNode} root */
export const mountWeddingMap = async (root) => {
  const naverEl = root.querySelector("[data-naver-map]");
  const clientId = await resolveNaverClientId();

  if (!clientId || !(naverEl instanceof HTMLElement)) {
    showStaticMap(root);
    return;
  }

  const loaded = await loadNaverMapsScript(clientId);
  if (!loaded.ok) {
    showStaticMap(root);
    return;
  }

  setMapMode(root, "naver");
  const created = createNaverWeddingMap(naverEl, {
    lat: config.venue.lat,
    lng: config.venue.lng,
    name: config.venue.name,
  });

  if (!created.ok) showStaticMap(root);
};

/**
 * @param {{ relation: string, name: string, phone: string }} person
 */
const createContactRow = (person) => {
  const row = document.createElement("div");
  row.className = "contact-row";

  const relation = document.createElement("span");
  relation.className = "contact-row__relation";
  relation.textContent = person.relation;

  const name = document.createElement("span");
  name.className = "contact-row__name";
  name.textContent = person.name;

  const tel = toTelHref(person.phone);
  if (tel.ok) {
    const link = document.createElement("a");
    link.className = "contact-row__btn";
    link.href = tel.href;
    link.textContent = "연락하기";
    row.append(relation, name, link);
    return row;
  }

  const disabled = document.createElement("span");
  disabled.className = "contact-row__btn contact-row__btn--disabled";
  disabled.textContent = "번호 없음";
  row.append(relation, name, disabled);
  return row;
};

/**
 * 선택한 측(신랑/신부)만 연락 모달에 그린다.
 * @param {"groom" | "bride"} side
 */
export const renderContactModal = (side) => {
  const body = document.querySelector("[data-contact-body]");
  if (!body) return;

  const group = config.contacts[side];
  if (!group) {
    body.replaceChildren();
    return;
  }

  const section = document.createElement("section");
  section.className = "contact-side";

  const title = document.createElement("h3");
  title.className = "contact-side__title";
  title.textContent = group.title;

  const list = document.createElement("div");
  list.className = "contact-side__list";
  list.append(...group.people.map(createContactRow));

  section.append(title, list);
  body.replaceChildren(section);
};

/** @param {ParentNode} root */
const renderCouple = (root) => {
  const host = root.querySelector("[data-couple]");
  if (!host) return;

  host.replaceChildren(
    ...[config.groom, config.bride].map((person) => {
      const card = document.createElement("article");
      card.className = "couple-card";
      const role = document.createElement("p");
      role.className = "couple-card__role";
      role.textContent = person.role;
      const name = document.createElement("h3");
      name.className = "couple-card__name";
      name.textContent = person.name;
      const bio = document.createElement("p");
      bio.className = "couple-card__bio";
      bio.textContent = person.bio;
      card.append(createMedia(person.image, person.role), role, name, bio);
      return card;
    })
  );
};

/** @param {ParentNode} root */
const renderStories = (root) => {
  const host = root.querySelector("[data-stories]");
  if (!host) return;

  host.replaceChildren(
    ...config.stories.map((story, index) => {
      const item = document.createElement("article");
      item.className = "story-item";
      const media = document.createElement("div");
      media.className = "story-item__media story-item__media--empty";
      media.textContent = String(index + 1).padStart(2, "0");
      const img = new Image();
      img.alt = story.title;
      img.onload = () => {
        media.classList.remove("story-item__media--empty");
        media.replaceChildren(img);
      };
      img.src = story.image;
      const title = document.createElement("h3");
      title.textContent = story.title;
      const body = document.createElement("p");
      body.textContent = story.body;
      item.append(media, title, body);
      return item;
    })
  );
};

/** @param {ParentNode} root */
const renderInterview = (root) => {
  const host = root.querySelector("[data-interview]");
  if (!host) return;

  host.replaceChildren(
    ...config.interview.map((item) => {
      const dl = document.createElement("dl");
      dl.className = "interview-item";
      const dt = document.createElement("dt");
      dt.textContent = `Q. ${item.q}`;
      const dd = document.createElement("dd");
      dd.textContent = item.a;
      dl.append(dt, dd);
      return dl;
    })
  );
};

/** @param {ParentNode} root */
const renderCalendar = (root) => {
  const host = root.querySelector("[data-calendar]");
  if (!host) return;

  const grid = buildMonthGrid(config.ceremonyAt);
  if (!grid.ok) {
    host.replaceChildren();
    return;
  }

  const heads = ["일", "월", "화", "수", "목", "금", "토"].map((label) => {
    const el = document.createElement("div");
    el.className = "cal__head";
    el.textContent = label;
    return el;
  });

  const cells = grid.cells.map((cell) => {
    const el = document.createElement("div");
    el.className = "cal__cell";
    if (!cell.inMonth) el.classList.add("cal__cell--muted");
    if (cell.isCeremony) el.classList.add("cal__cell--ceremony");
    el.textContent = String(cell.day);
    return el;
  });

  host.replaceChildren(...heads, ...cells);
};

/**
 * @param {ParentNode} root
 * @param {boolean} expanded
 */
/**
 * 갤러리 마크업만 구성 (이미지 src 는 넣지 않음 → 최초 로딩 영향 없음)
 * @param {ParentNode} root
 * @param {boolean} expanded
 */
export const renderGallery = (root, expanded = false) => {
  const host = root.querySelector("[data-gallery]");
  const moreBtn = root.querySelector("[data-action='gallery-more']");
  if (!host) return;

  const items = normalizeGallery(config.gallery);
  const limit = config.galleryPreviewCount;
  host.replaceChildren(
    ...items.map((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-item gallery-item--empty";
      btn.textContent = String(index + 1).padStart(2, "0");
      btn.dataset.action = "lightbox-open";
      btn.dataset.index = String(index);
      btn.dataset.thumb = item.thumb;
      if (!expanded && index >= limit) btn.classList.add("is-collapsed");
      return btn;
    })
  );

  if (moreBtn instanceof HTMLElement) {
    moreBtn.hidden = expanded || items.length <= limit;
  }
};

/**
 * 캐시/프리페치된 thumb 를 DOM에 붙인다.
 * @param {ParentNode} root
 * @param {{ includeCollapsed?: boolean }} [options]
 */
export const hydrateGalleryThumbs = (root, options = {}) => {
  const includeCollapsed = Boolean(options.includeCollapsed);
  const host = root.querySelector("[data-gallery]");
  if (!host) return;

  host.querySelectorAll(".gallery-item").forEach((btn) => {
    if (!(btn instanceof HTMLElement)) return;
    if (!includeCollapsed && btn.classList.contains("is-collapsed")) return;
    if (btn.querySelector("img")) return;

    const thumb = btn.dataset.thumb;
    if (!thumb) return;

    const index = Number(btn.dataset.index ?? 0) + 1;
    const img = document.createElement("img");
    img.alt = `갤러리 ${index}`;
    img.decoding = "async";
    // DOM에 붙인 뒤 src 설정 (detached + lazy 면 로드 안 됨)
    btn.replaceChildren(img);
    img.onload = () => btn.classList.remove("gallery-item--empty");
    img.onerror = () => {
      btn.classList.add("gallery-item--empty");
      btn.textContent = String(index).padStart(2, "0");
    };
    img.src = thumb;
    if (img.complete && img.naturalWidth > 0) {
      btn.classList.remove("gallery-item--empty");
    }
  });
};

/**
 * @param {import("./lib/account.js").Account} account
 * @returns {HTMLElement}
 */
const createAccountActions = (account) => {
  const actions = document.createElement("div");
  actions.className = "account-actions";

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "account-copy";
  copyBtn.textContent = "복사";
  copyBtn.dataset.action = "copy-account";
  copyBtn.dataset.value = account.number;
  actions.append(copyBtn);

  const pay = resolveKakaoPayUrl(account);
  if (!pay.ok) return actions;

  const payLink = document.createElement("a");
  payLink.className = "account-kakaopay";
  payLink.href = pay.url;
  payLink.target = "_blank";
  payLink.rel = "noopener noreferrer";
  payLink.textContent = "카카오페이";
  actions.append(payLink);
  return actions;
};

/**
 * @param {ParentNode} root
 * @param {"groom" | "bride"} side
 */
const renderAccounts = (root, side) => {
  const list = root.querySelector(`[data-accounts="${side}"]`);
  if (!list) return;

  list.replaceChildren(
    ...config.accounts[side].map((account) => {
      const li = document.createElement("li");
      const meta = document.createElement("div");
      meta.className = "account-meta";
      const title = document.createElement("strong");
      title.textContent = formatAccountTitle(account);
      const detail = document.createElement("span");
      detail.textContent = formatAccountDetail(account);
      meta.append(title, detail);
      li.append(meta, createAccountActions(account));
      return li;
    })
  );
};

/** @param {ParentNode} root */
const renderTabs = (root) => {
  const list = root.querySelector("[data-tab-list]");
  const panels = root.querySelector("[data-tab-panels]");
  if (!list || !panels) return;

  list.replaceChildren(
    ...config.infoTabs.map((tab, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tabs__tab${index === 0 ? " is-active" : ""}`;
      btn.dataset.action = "tab";
      btn.dataset.tab = tab.id;
      btn.setAttribute("role", "tab");
      btn.textContent = tab.label;
      return btn;
    })
  );

  panels.replaceChildren(
    ...config.infoTabs.map((tab, index) => {
      const panel = document.createElement("div");
      panel.className = "tabs__panel";
      panel.dataset.panel = tab.id;
      panel.hidden = index !== 0;
      const title = document.createElement("h3");
      title.textContent = tab.title;
      const body = document.createElement("p");
      body.textContent = tab.body;
      panel.append(title, body);
      return panel;
    })
  );
};

/** @param {ParentNode} root */
const renderVideoLive = (root) => {
  const videoSection = root.querySelector("[data-section-video]");
  const liveSection = root.querySelector("[data-section-live]");
  const videoHost = root.querySelector("[data-video]");

  if (videoSection instanceof HTMLElement) {
    videoSection.hidden = !config.videoUrl;
  }
  if (liveSection instanceof HTMLElement) {
    liveSection.hidden = !config.liveUrl;
  }

  if (videoHost && config.videoUrl) {
    const iframe = document.createElement("iframe");
    iframe.src = config.videoUrl;
    iframe.title = "웨딩 영상";
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    videoHost.replaceChildren(iframe);
  }
};

/** @param {ParentNode} root */
export const tickCountdown = (root) => {
  const result = calcCountdown(config.ceremonyAt);
  if (!result.ok) return;

  bindText(root, "cdDays", String(result.days));
  bindText(root, "cdHours", String(result.hours));
  bindText(root, "cdMinutes", String(result.minutes));
  bindText(root, "cdSeconds", String(result.seconds));
  bindText(
    root,
    "countdownNote",
    result.isPast ? "예식일이 지났습니다." : "예식까지 남은 시간"
  );
};

/**
 * @param {string} heroSrc
 * @returns {Promise<boolean>} 사진 로드 성공 여부
 */
export const applyHeroImage = (heroSrc) => {
  const media = document.querySelector("[data-hero-bg]");
  const photo = document.querySelector("[data-hero-img]");
  if (!(media instanceof HTMLElement) || !(photo instanceof HTMLImageElement)) {
    return Promise.resolve(false);
  }
  if (!heroSrc) return Promise.resolve(false);

  return new Promise((resolve) => {
    photo.onload = () => {
      media.classList.add("has-photo");
      resolve(true);
    };
    photo.onerror = () => {
      media.classList.remove("has-photo");
      photo.removeAttribute("src");
      resolve(false);
    };
    photo.alt = "웨딩 메인 사진";
    photo.src = encodeURI(heroSrc);
  });
};

/**
 * introTagline SVG를 마운트 노드에 인라인 삽입한다.
 * 실패 시 텍스트 폴백(`data-bind="introTagline"`)을 유지한다.
 * @param {ParentNode} root
 * @returns {Promise<boolean>}
 */
export const mountIntroTaglineSvg = async (root) => {
  const mount = root.querySelector("[data-intro-tagline-mount]");
  const src = resolveIntroTaglineSvgSrc(config);
  if (
    !(mount instanceof HTMLElement) ||
    !canMountIntroTaglineSvg({ src, hasMount: true })
  ) {
    return false;
  }

  try {
    const response = await fetch(src);
    if (!response.ok) return false;
    const markup = extractIntroTaglineSvgMarkup(await response.text());
    if (!markup.ok) return false;
    mount.replaceChildren();
    mount.insertAdjacentHTML("afterbegin", markup.value);
    prepIntroHandwriteBeforeReveal(mount);
    return true;
  } catch {
    return false;
  }
};

/**
 * @param {ParentNode} root
 * @returns {Promise<boolean>}
 */
export const renderAll = async (root) => {
  bindStatic(root);
  bindLinks(root);
  renderCouple(root);
  renderStories(root);
  renderInterview(root);
  renderCalendar(root);
  renderGallery(root, false);
  renderAccounts(root, "groom");
  renderAccounts(root, "bride");
  renderTabs(root);
  renderVideoLive(root);
  tickCountdown(root);
  await mountIntroTaglineSvg(root);
  return applyHeroImage(config.heroImage);
};
