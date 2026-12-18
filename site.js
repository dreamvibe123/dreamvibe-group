"use strict";

const profiles = window.DREAMVIBE_PROFILES;
const grid = document.querySelector("#crew-grid");
const filters = [...document.querySelectorAll(".filter")];
const status = document.querySelector("#filter-status");
const dialog = document.querySelector("#profile-dialog");
const dialogContent = document.querySelector("#dialog-content");
const closeDialog = dialog.querySelector(".close-dialog");
const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector("#navigation");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let lastTrigger;

function element(tag, className = "", copy = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (copy) node.textContent = copy;
  return node;
}

function portrait(profile, className) {
  const frame = element("div", className);
  if (profile.image) {
    const img = element("img");
    img.src = profile.image;
    img.alt = "Портрет: " + profile.name;
    img.loading = "lazy";
    img.decoding = "async";
    if (profile.objectPosition) img.style.objectPosition = profile.objectPosition;
    frame.append(img);
  } else {
    const initial = element("span", "member-initial", profile.initials || profile.name[0]);
    initial.setAttribute("aria-hidden", "true");
    frame.append(initial);
  }
  return frame;
}

function metrics(profile, className) {
  const group = element("div", className);
  for (const [value, label] of profile.stats || []) {
    const item = element("div");
    item.append(element("strong", "", value), element("span", "", label));
    group.append(item);
  }
  return group;
}

function openProfile(profile, trigger) {
  lastTrigger = trigger;
  const wrapper = element("div", "dialog-grid");
  const content = element("div", "dialog-copy");
  const title = element("h2", "", profile.name);
  title.id = "dialog-name";
  content.append(element("p", "eyebrow", profile.role), title, element("p", "", profile.lead));
  if (profile.stats) content.append(metrics(profile, "dialog-stats"));
  if (profile.rankingSource) content.append(element("small", "", profile.rankingSource));
  const overview = element("dl");
  for (const [key, label] of [
    ["projects", profile.advisor ? "Опыт работы и консалтинга" : "Компании и проекты"],
    ["advisor", "Executive Advisor"],
    ["credentials", "Выступления и обучение"],
    ["experience", "Опыт и результаты"],
    ["value", "Роль и вклад в DREAMVIBE"],
  ]) {
    if (profile[key]) {
      overview.append(element("dt", "", label), element("dd", "", profile[key]));
    }
  }
  if (overview.childElementCount) content.append(overview);
  if (profile.cases?.length) {
    const portfolio = element("section", "dialog-cases");
    const heading = element("h3", "eyebrow", "Портфолио · избранные кейсы");
    heading.id = "profile-portfolio-title";
    portfolio.setAttribute("aria-labelledby", heading.id);
    const list = element("ul");
    for (const [name, metric, summary] of profile.cases) {
      const item = element("li");
      item.append(element("h4", "", name), element("strong", "", metric), element("p", "", summary));
      list.append(item);
    }
    portfolio.append(heading, list);
    content.append(portfolio);
  }
  if (profile.motto) content.append(element("blockquote", "", "«" + profile.motto + "»"));
  if (profile.url) {
    const link = element("a", "text-link", profile.link);
    link.href = profile.url;
    link.target = "_blank";
    link.rel = "noopener";
    content.append(link);
  }
  wrapper.append(portrait(profile, "dialog-photo"), content);
  dialogContent.replaceChildren(wrapper);
  dialog.showModal();
  dialog.scrollTop = 0;
  closeDialog.focus({preventScroll:true});
}

function createCard(profile, feature) {
  const card = element("article", feature ? "member feature" : "member");
  card.dataset.id = profile.id;
  const copy = element("div", "member-copy");
  copy.append(element("p", "eyebrow", profile.label), element("h3", "", profile.name), element("p", "", profile.lead));
  if (feature) copy.append(metrics(profile, "member-kpis"));
  const more = element("button", "member-button", "Подробнее");
  more.type = "button";
  more.setAttribute("aria-label", "Подробнее: " + profile.name);
  more.setAttribute("aria-haspopup", "dialog");
  more.addEventListener("click", () => openProfile(profile, more));
  copy.append(more);
  card.append(portrait(profile, "member-portrait"), copy);
  return card;
}

function renderTeam(group, announce = true) {
  const visible = profiles.filter((profile, i) => {
    if (group === "all") return true;
    // Явная группа участника (profile.group) имеет приоритет; иначе — прежняя логика по позиции.
    const memberGroup = profile.group || (i < 3 ? "leadership" : i < 9 ? "core" : "partners");
    return memberGroup === group;
  });
  const result = document.createDocumentFragment();
  for (const profile of visible) result.append(createCard(profile, profile.id === "olesya"));
  grid.replaceChildren(result);
  for (const filter of filters) {
    const active = filter.dataset.filter === group;
    filter.classList.toggle("is-active", active);
    filter.setAttribute("aria-pressed", String(active));
  }
  if (announce) status.textContent = "Профилей показано: " + visible.length;
}

for (const filter of filters) filter.addEventListener("click", () => renderTeam(filter.dataset.filter));
for (const link of document.querySelectorAll("[data-view]")) {
  link.addEventListener("click", () => renderTeam(link.dataset.view));
}
closeDialog.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
dialog.addEventListener("close", () => lastTrigger?.focus({preventScroll:true}));

function setMenu(open) {
  navigation.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}
menuButton.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
navigation.addEventListener("click", event => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});

const stages = [
  ["Определение целей", "Уточняем капитал, горизонт, отношение к риску и требования к активу. Перед новым циклом цели пересматриваем."],
  ["Поиск и проверка", "Организуем независимую проверку права, титула, технического состояния и финансов."],
  ["Структурирование сделки", "Согласуем структуру владения с консультантами инвестора. Проводим KYC/AML и проверяем происхождение средств."],
  ["Управление и отчётность", "По договорённости управляем объектом, отчитываемся и работаем над доходностью, расходами и качеством."],
  ["Выход, удержание или реинвестирование", "Инвестор решает, продать, рефинансировать, частично передать или удержать актив и начать ли новый цикл."],
];
const diagram = [...document.querySelectorAll(".cycle-node")];
const steps = document.querySelector("#steps");
const rows = stages.map(([title, detail], i) => {
  const row = element("div", "step-row");
  const button = element("button", "step-toggle");
  button.type = "button";
  const indicator = element("span", "", "+");
  indicator.setAttribute("aria-hidden", "true");
  button.append(element("span", "", String(i + 1).padStart(2, "0")), element("span", "", title), indicator);
  const panel = element("p", "step-panel", detail);
  panel.id = "cycle-panel-" + i;
  button.setAttribute("aria-controls", panel.id);
  button.addEventListener("click", () => setStage(button.getAttribute("aria-expanded") === "true" ? -1 : i));
  row.append(button, panel);
  steps.append(row);
  diagram[i].setAttribute("aria-controls", panel.id);
  diagram[i].addEventListener("click", () => setStage(i));
  return {button, panel, indicator};
});

function setStage(index) {
  rows.forEach(({button, panel, indicator}, i) => {
    const open = i === index;
    button.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    indicator.textContent = open ? "−" : "+";
    diagram[i].setAttribute("aria-pressed", String(open));
  });
}

function updateNavigation() {
  const room = document.documentElement.scrollHeight - window.innerHeight;
  const percentage = room > 0 ? Math.max(0, Math.min(1, window.scrollY / room)) : 0;
  document.querySelector(".top-progress").style.transform = "scaleX(" + percentage + ")";
  const links = [...navigation.querySelectorAll("a[href^='#']")];
  const current = links.findLast(link => document.querySelector(link.hash).getBoundingClientRect().top <= 148);
  for (const link of links) {
    if (link === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

let navigationFrame = null;
addEventListener("scroll", () => {
  if (navigationFrame !== null) return;
  navigationFrame = requestAnimationFrame(() => {
    updateNavigation();
    navigationFrame = null;
  });
}, {passive:true});
addEventListener("resize", updateNavigation);

renderTeam("all", false);
setStage(0);
updateNavigation();

if ("IntersectionObserver" in window && !reduceMotion.matches) {
  const sections = [...document.querySelectorAll(".reveal")];
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("is-pending");
      revealObserver.unobserve(entry.target);
    }
  }, {rootMargin:"0px 0px -24px 0px", threshold:.04});
  for (const section of sections) {
    if (section.getBoundingClientRect().top > innerHeight - 24) {
      section.classList.add("is-pending");
      revealObserver.observe(section);
    }
  }
}
