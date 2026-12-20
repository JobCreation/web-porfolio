// 포트폴리오 화면: data/content.json(한국어) 또는 data/content.en.json(영어)을 읽어 그린다.
// 내용 수정은 관리자 페이지에서 한다. 주소는 /ko, /en 두 가지다.
(function () {
  "use strict";

  // 이 스크립트 주소에서 사이트 뿌리를 구한다 (/ko, /en 아래에서도 같은 파일을 찾기 위해)
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/assets\/js\/site\.js.*$/, "");
  var LANG = document.documentElement.lang === "en" ? "en" : "ko";

  // 화면에 박혀 있는 기본 문구. 관리자 › 섹션 제목·버튼 문구에서 바꾸면 그 값이 우선한다.
  var TEXT = {
    ko: {
      about: "소개", fit: "직무 적합성", projects: "프로젝트", process: "일하는 방식", capabilities: "핵심 역량",
      skills: "보유 기술", experience: "경력·활동", education: "학력·교육", awards: "자격·수상", story: "커리어 스토리",
      album: "앨범", links: "링크", contribution: "기여할 수 있는 일", contact: "연락",
      ctaFit: "직무 적합성 보기", ctaProjects: "대표 프로젝트 보기", ctaContact: "연락하기",
      featured: "대표 프로젝트",
      photoOpen: "사진 크게 보기", photoClose: "사진 닫기",
      resume: "이력서", portfolio: "포트폴리오", all: "전체", photo: "사진", screen: "화면", site: "포트폴리오",
      contactLine: "함께 만들 일이 있다면 편하게 연락 주세요.", navLabel: "섹션 이동", langLabel: "언어 선택",
      loadError: "내용을 불러오지 못했습니다. 파일을 직접 연 경우에는 run.bat 으로 실행해 주세요.",
    },
    en: {
      about: "About", fit: "Role Fit", projects: "Projects", process: "How I Work", capabilities: "Strengths",
      skills: "Skills", experience: "Experience", education: "Education", awards: "Certificates", story: "Career Story",
      album: "Album", links: "Links", contribution: "What I Can Contribute", contact: "Contact",
      ctaFit: "See role fit", ctaProjects: "See featured project", ctaContact: "Contact",
      featured: "Featured project",
      photoOpen: "View full photo", photoClose: "Close photo",
      resume: "Resume", portfolio: "Portfolio", all: "All", photo: "photo", screen: "screenshot", site: "Portfolio",
      contactLine: "If there is something to build together, please get in touch.", navLabel: "Sections", langLabel: "Language",
      loadError: "Could not load the content. If you opened the file directly, start it with run.bat instead.",
    },
  };
  TEXT.ko.sideMail = "이메일 보내기"; TEXT.ko.sidePrint = "PDF로 저장"; TEXT.ko.toTop = "맨 위로";
  TEXT.en.sideMail = "Send email"; TEXT.en.sidePrint = "Save as PDF"; TEXT.en.toTop = "Back to top";
  // 한국어 화면에서 섹션 제목 위에 붙는 작은 영문 라벨
  var EYEBROW = {
    about: "About", fit: "Role Fit", projects: "Projects", process: "Process", capabilities: "Strengths",
    skills: "Skills", experience: "Career", education: "Education", awards: "Certificates", story: "Story",
    album: "Album", links: "Links", contribution: "Contribution",
  };
  var labels = {};
  function t(key) { return String(labels[key] || "").trim() || TEXT[LANG][key] || TEXT.ko[key] || key; }

  // h("div", {class: "x"}, 자식...) 형태로 요소를 만든다. 문자열은 항상 텍스트로 들어간다.
  function h(tag, attrs) {
    var el = document.createElement(tag);
    for (var k in attrs || {}) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, child) {
    if (child == null || child === false) return;
    if (Array.isArray(child)) child.forEach(function (c) { append(el, c); });
    else el.append(child);
  }

  // http(s), mailto, tel 주소와 사이트 안 경로만 링크로 허용한다. 빈 칸은 링크가 아니다.
  function safeUrl(u) {
    var raw = String(u == null ? "" : u).trim();
    if (!raw) return null;
    // example.com 처럼 http 없이 적어도 주소로 본다
    if (!/^[a-z][a-z0-9+.-]*:/i.test(raw) && /^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(raw)) raw = "https://" + raw;
    try {
      var p = new URL(raw, BASE || location.href);
      return /^(https?|mailto|tel):$/.test(p.protocol) ? p.href : null;
    } catch (e) { return null; }
  }
  // 올린 사진(uploads/...)은 사이트 뿌리 기준으로 찾는다
  function asset(path) {
    var p = String(path || "").trim();
    if (!p) return "";
    return /^([a-z][a-z0-9+.-]*:|\/)/i.test(p) ? p : BASE + p;
  }
  // 이름 없이 주소만 넣어도 되고, 이름 칸에 주소를 넣어도 링크가 된다
  function link(label, url, cls) {
    var href = safeUrl(url);
    var text = String(label == null ? "" : label).trim();
    if (!href && looksLikeUrl(text)) { href = safeUrl(text); text = ""; }
    if (!href) return null;
    if (!text) text = hostLabel(href);
    var ext = /^https?:/.test(href) && href.indexOf(location.origin) !== 0;
    return h("a", { class: cls, href: href, target: ext ? "_blank" : null, rel: ext ? "noopener" : null }, text, ext ? " ↗" : null);
  }
  // 이름 칸에 들어온 글이 주소인지 (사이트 안 경로는 주소로 보지 않는다)
  function looksLikeUrl(text) {
    return /^(https?:\/\/|mailto:|tel:)/i.test(text) || /^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(text);
  }
  function hostLabel(href) {
    try {
      var u = new URL(href);
      return /^https?:$/.test(u.protocol) ? u.hostname.replace(/^www\./, "") : u.pathname;
    } catch (e) { return "link"; }
  }
  function has(a) { return Array.isArray(a) && a.length > 0; }
  function paragraphs(text) {
    return String(text || "").split(/\n\s*\n|\n/).map(function (s) { return s.trim(); }).filter(Boolean)
      .map(function (s) { return h("p", null, s); });
  }
  // 문장 안의 강조 구절(mark)에 형광펜 띠를 긋는다. 구절이 없거나 문장에 없으면 그대로 둔다.
  function marked(text, mark) {
    var s = String(text || ""), m = String(mark || "").trim();
    var i = m ? s.indexOf(m) : -1;
    if (i < 0) return s;
    return [s.slice(0, i), h("mark", null, m), s.slice(i + m.length)];
  }
  // 제목도 설명도 없는 빈 항목은 화면에 그리지 않는다 (관리자에는 남아 있다)
  function filled(p) { return !!(p && p.title && (p.summary || has(p.highlights))); }
  function bullets(items) {
    return has(items) ? h("ul", null, items.map(function (x) { return h("li", null, x); })) : null;
  }

  /* ---------- 섹션 ---------- */

  // 첫 화면: 검정 띠 위에 큰 문장(왼쪽)과 핵심 수치(오른쪽)
  function hero(d) {
    var p = d.profile || {};
    return h("section", { class: "hero" },
      h("div", { class: "wrap hero-grid" },
        h("div", { class: "hero-copy" },
          h("div", { class: "label" }, p.tagline || "Portfolio"),
          h("h1", null, p.headline ? marked(p.headline, p.headlineMark) : (p.name || "")),
          p.lede && h("p", { class: "lede" }, p.lede),
          h("div", { class: "cta" },
            has(d.fit) && h("a", { class: "btn primary", href: "#fit" }, t("ctaFit") + " ↓"),
            has(d.projects) && h("a", { class: "btn" + (has(d.fit) ? "" : " primary"), href: "#projects" }, t("ctaProjects") + " ↓"),
            reachable(p) && h("a", { class: "textlink", href: "#contact" }, t("ctaContact")))),
        has(d.stats) && h("div", { class: "stats" }, d.stats.map(function (s) {
          return h("div", { class: "stat" }, h("b", { class: "num" }, s.value), h("span", null, s.label));
        }))));
  }

  // 왼쪽 프로필 기둥: 사진, 이름, 버튼, 연락처. 넓은 화면에서는 스크롤해도 따라온다.
  function side(d) {
    var p = d.profile || {};
    var name = p.name || "";
    var photo = p.photo
      ? h("img", { src: asset(p.photo), alt: name + " " + t("photo") })
      : h("div", { class: "ph", "aria-hidden": "true" }, name.slice(0, 1));
    function go(label, href) { return h("a", { class: "btn", href: href }, label, h("span", { "aria-hidden": "true" }, "→")); }
    return h("aside", { class: "side" },
      h("figure", { class: "portrait" }, photo),
      h("div", { class: "side-body" },
        h("div", { class: "who" },
          h("strong", null, name, h("i", null, ".")),
          p.nameEn && h("span", { class: "en" }, p.nameEn),
          p.role && h("span", { class: "role" }, p.role)),
        h("div", { class: "side-acts" },
          p.email && h("a", { class: "btn primary", href: "mailto:" + p.email }, t("sideMail"), h("span", { "aria-hidden": "true" }, "→")),
          safeUrl(p.resumeUrl) && go(t("resume"), safeUrl(p.resumeUrl)),
          safeUrl(p.portfolioUrl) && go(t("portfolio"), safeUrl(p.portfolioUrl)),
          h("button", { class: "btn", type: "button", onclick: function () { window.print(); } }, t("sidePrint"), h("span", { "aria-hidden": "true" }, "→"))),
        h("div", { class: "side-info" },
          p.email && link(p.email, "mailto:" + p.email),
          p.phone && link(p.phone, "tel:" + String(p.phone).replace(/[^0-9+]/g, "")))));
  }

  function about(d) {
    var p = d.profile || {};
    if (!p.bio && !has(d.principles)) return null;
    return h("div", null,
      h("div", { class: "bio" }, paragraphs(p.bio)),
      has(d.principles) && h("div", { class: "principles" }, d.principles.map(function (x) {
        return h("div", { class: "principle" }, h("div", { class: "label" }, x.key), h("p", null, x.text));
      })));
  }

  // 공고 요구사항과 내 근거를 한 줄씩 짝지어 보여 준다
  function fit(d) {
    if (!has(d.fit)) return null;
    return h("div", { class: "fit" }, d.fit.map(function (x, i) {
      return h("article", { class: "fit-row" },
        h("div", { class: "need" },
          h("div", { class: "num" }, String(i + 1).padStart(2, "0")),
          h("h3", null, x.need),
          x.ask && h("p", null, x.ask)),
        h("div", { class: "proof" }, bullets(x.evidence), x.source && h("span", { class: "src" }, x.source)));
    }));
  }

  function projects(d) {
    var all = (d.projects || []).filter(filled);
    if (!all.length) return null;
    var counts = {};
    all.forEach(function (p) { (p.tags || []).forEach(function (x) { counts[x] = (counts[x] || 0) + 1; }); });
    var tags = Object.keys(counts);
    var list = h("div", null);
    var bar = h("div", { class: "filters" });
    var current = "";

    function draw() {
      list.replaceChildren.apply(list, all.filter(function (p) {
        return !current || (p.tags || []).indexOf(current) >= 0;
      }).map(function (p, i) { return card(p, i === 0 && !current); }));
      bar.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.tag === current));
      });
    }
    function chip(tag, label, n) {
      return h("button", { class: "chip", type: "button", "data-tag": tag, onclick: function () { current = tag; draw(); } },
        label, h("small", null, String(n)));
    }
    if (tags.length > 1 && all.length > 1) {
      bar.append(chip("", t("all"), all.length));
      tags.forEach(function (x) { bar.append(chip(x, x, counts[x])); });
    }
    draw();
    return h("div", null, bar.children.length ? bar : null, list);
  }

  function card(p, main) {
    return h("article", { class: "project" + (main ? " main" : "") },
      p.image && h("img", { src: asset(p.image), alt: p.title + " " + t("screen"), loading: "lazy" }),
      h("div", { class: "body" },
        h("div", { class: "label" },
          main ? h("span", { class: "badge" }, t("featured")) : null,
          [p.period, p.role].filter(Boolean).join("  ·  ")),
        h("h3", null, p.title),
        p.summary && h("p", { class: "summary" }, p.summary),
        bullets(p.highlights),
        has(p.stack) && h("div", { class: "tags" }, p.stack.map(function (x) { return h("span", null, x); })),
        has(p.metrics) && h("div", { class: "metrics" }, p.metrics.map(function (m) {
          return h("div", { class: "metric" }, h("b", { class: "num" }, m.value), h("span", null, m.label));
        })),
        has(p.links) && h("div", { class: "links" }, p.links.map(function (l) { return link(l.label, l.url, "btn small"); }))));
  }

  function rows(items, whenKey, cls) {
    if (!has(items)) return null;
    return h("div", { class: "rows" + (cls ? " " + cls : "") }, items.map(function (x) {
      return h("div", { class: "row" },
        h("div", { class: "when" }, x[whenKey || "period"]),
        h("div", null,
          h("h3", null, x.title),
          x.org && h("p", { class: "org" }, x.org),
          x.description && h("p", { class: "desc" }, x.description),
          bullets(x.points)));
    }));
  }

  function capabilities(d) {
    if (!has(d.capabilities)) return null;
    return h("div", { class: "caps" }, d.capabilities.map(function (c, i) {
      return h("article", { class: "cap" },
        h("div", { class: "num" }, String(i + 1).padStart(2, "0")),
        h("h3", null, c.title),
        c.summary && h("p", null, c.summary),
        bullets(c.evidence));
    }));
  }

  function flow(d) {
    if (!has(d.process)) return null;
    return h("ol", { class: "flow" }, d.process.map(function (s, i) {
      return h("li", null,
        h("b", { class: "num" }, String(i + 1).padStart(2, "0")),
        s.when && h("div", { class: "label" }, s.when),
        h("h3", null, s.title),
        s.text && h("p", null, s.text));
    }));
  }

  function story(d) {
    if (!has(d.story)) return null;
    return h("div", { class: "story" }, d.story.map(function (s) {
      return h("article", null,
        h("div", { class: "label" }, [s.chapter, s.period].filter(Boolean).join("  ·  ")),
        h("h3", null, s.title),
        s.text && h("p", null, s.text),
        s.org && h("span", { class: "who" }, s.org));
    }));
  }

  // 앨범: 사진 + 장소 + 제목 + 설명. 사진이 없는 항목은 그리지 않는다.
  // 사진을 누르면 원본을 화면에 크게 띄운다(라이트박스).
  var lb = null, lbImg = null, lbClose = null, lbTrigger = null;

  function ensureLightbox() {
    if (lb) return lb;
    lbImg = h("img", { alt: "" });
    lbClose = h("button", { class: "lb-close", type: "button", onclick: closePhoto }, "×");
    lb = h("div", {
      class: "lb", role: "dialog", "aria-modal": "true", hidden: true,
      onclick: function (ev) { if (ev.target === lb) closePhoto(); },
    }, lbClose, h("div", { class: "lb-stage" }, lbImg));
    document.body.append(lb);
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && lb && !lb.hidden) closePhoto();
    });
    return lb;
  }

  function openPhoto(src, title, trigger) {
    ensureLightbox();
    lbTrigger = trigger || document.activeElement;
    lbClose.setAttribute("aria-label", t("photoClose"));
    lb.setAttribute("aria-label", title || t("photo"));
    lbImg.src = asset(src);
    lbImg.alt = title || t("photo");
    lb.hidden = false;
    document.body.classList.add("lb-open");
    lbClose.focus();
  }

  function closePhoto() {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    document.body.classList.remove("lb-open");
    lbImg.removeAttribute("src");
    if (lbTrigger && lbTrigger.focus) lbTrigger.focus();
  }

  function album(d) {
    var items = (d.album || []).filter(function (x) { return x && x.image; });
    if (!items.length) return null;
    return h("div", { class: "album" }, items.map(function (x) {
      return h("figure", null,
        h("button", {
          class: "zoom", type: "button",
          "aria-label": (x.title ? x.title + " " : "") + t("photoOpen"),
          onclick: function (ev) { openPhoto(x.image, x.title || t("photo"), ev.currentTarget); },
        }, h("img", { src: asset(x.image), alt: x.title || t("photo"), loading: "lazy" })),
        h("figcaption", null,
          x.place && h("div", { class: "label" }, x.place),
          x.title && h("h3", null, x.title),
          x.text && h("p", null, x.text)));
    }));
  }

  // 링크: 묶음 이름 아래 이름 | 주소 목록
  function linkGroups(d) {
    var groups = (d.links || []).map(function (g) {
      var items = (g.items || []).map(function (l) { return link(l.label, l.url, "linkrow"); }).filter(Boolean);
      return items.length ? h("div", null, g.group && h("h3", null, g.group), items) : null;
    }).filter(Boolean);
    return groups.length ? h("div", { class: "linkgroups" }, groups) : null;
  }

  function contribution(d) {
    if (!has(d.contribution)) return null;
    return h("div", { class: "contrib" }, d.contribution.map(function (c, i) {
      return h("div", null,
        h("b", { class: "num" }, String(i + 1).padStart(2, "0")),
        h("h3", null, c.title),
        c.text && h("p", null, c.text));
    }));
  }

  function skills(d) {
    if (!has(d.skills)) return null;
    return h("div", { class: "skills" }, d.skills.map(function (g) {
      return h("div", null, h("h3", null, g.group), bullets(g.items));
    }));
  }

  function reachable(p) {
    return !!(p.email || p.phone || has(p.links) || safeUrl(p.resumeUrl) || safeUrl(p.portfolioUrl));
  }

  function contact(d) {
    var p = d.profile || {};
    if (!reachable(p)) return null;
    return h("section", { class: "contact wrap", id: "contact" },
      h("div", { class: "label" }, "Contact"),
      h("h2", null, p.contactLine || t("contactLine")),
      h("div", { class: "reach" },
        p.email && link(p.email, "mailto:" + p.email, "mail"),
        p.phone && link(p.phone, "tel:" + String(p.phone).replace(/[^0-9+]/g, ""), "mail")),
      h("div", { class: "links" },
        link(t("resume"), p.resumeUrl, "btn small"),
        link(t("portfolio"), p.portfolioUrl, "btn small"),
        (p.links || []).map(function (l) { return link(l.label, l.url, "btn small quiet"); })));
  }

  /* ---------- 조립 ---------- */

  function render(d) {
    var main = document.getElementById("top");
    var nav = document.getElementById("nav");
    var p = d.profile || {};
    labels = d.labels || {};
    var defs = [
      ["about", about(d)],
      ["fit", fit(d)],
      ["projects", projects(d)],
      ["process", flow(d), "soft"],
      ["capabilities", capabilities(d)],
      ["skills", skills(d)],
      ["experience", rows(d.experience, null, "timeline")],
      ["education", rows(d.education)],
      ["awards", rows(d.awards, "date")],
      ["story", story(d)],
      ["album", album(d)],
      ["links", linkGroups(d)],
      ["contribution", contribution(d), "dark"],
    ].filter(function (x) { return x[1]; });

    // 검정 띠(dark)는 화면 폭 전체를 쓰고, 나머지는 프로필 기둥 오른쪽 칸에 둔다
    var inner = [], wide = [];
    defs.forEach(function (x, i) {
      var dark = x[2] === "dark";
      var eyebrow = LANG === "ko" && EYEBROW[x[0]];
      (dark ? wide : inner).push(h("section", { class: "band" + (x[2] ? " " + x[2] : ""), id: x[0] },
        h("div", { class: dark ? "wrap section" : "section" },
          h("header", null,
            h("div", { class: "num" }, String(i + 1).padStart(2, "0"), eyebrow ? h("span", null, eyebrow) : null),
            h("h2", null, t(x[0]))),
          x[1])));
    });
    var c = contact(d);
    main.replaceChildren(hero(d), h("div", { class: "wrap shell" }, side(d), h("div", { class: "main" }, inner)));
    append(main, wide);
    if (c) main.append(c);
    main.append(h("a", { class: "totop", href: "#top", "aria-label": t("toTop"), title: t("toTop") }, "↑"));

    nav.setAttribute("aria-label", t("navLabel"));
    nav.replaceChildren.apply(nav, defs.map(function (x) { return h("a", { href: "#" + x[0] }, t(x[0])); })
      .concat(c ? [h("a", { href: "#contact" }, t("contact"))] : []));

    if (p.name) {
      document.title = p.name + (p.role ? " — " + p.role : "") + " | " + t("site");
      document.getElementById("brand").replaceChildren(p.name, h("i", null, "."));
    }
    document.getElementById("copy").textContent = "© " + new Date().getFullYear() + " " + (p.nameEn || p.name || "");
    spy(defs.map(function (x) { return x[0]; }));
  }

  // 상단 오른쪽 KO / EN 전환. 지금 보는 섹션(#...)을 유지한 채 다른 언어로 간다.
  function langSwitch() {
    var box = document.getElementById("lang");
    if (!box) return;
    box.setAttribute("aria-label", t("langLabel"));
    box.replaceChildren.apply(box, ["ko", "en"].map(function (code) {
      return h("a", {
        href: BASE + code + "/", hreflang: code, "aria-current": code === LANG ? "true" : null,
        onclick: function (ev) { ev.currentTarget.href = BASE + code + "/" + location.hash; },
      }, code.toUpperCase());
    }));
  }

  // 지금 보고 있는 섹션을 상단 메뉴에 표시
  function spy(ids) {
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        document.querySelectorAll("#nav a").forEach(function (a) {
          a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id);
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    ids.forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  langSwitch();
  fetch(BASE + "data/content" + (LANG === "en" ? ".en" : "") + ".json?t=" + Date.now(), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      render(d);
      // 다른 언어에서 #섹션 을 달고 넘어온 경우 그 자리로 간다
      if (location.hash) { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
    })
    .catch(function (e) {
      document.getElementById("state").textContent = t("loadError") + " (" + e.message + ")";
    });
})();
