// Fixed sample month. These values never leave the page.
const habits = [
  {
    name: "Вода",
    icon: "drop",
    color: "#1975ba",
    light: "#e1f1ff",
    goal: 8,
    values: [8, 5, 8, 7, 8, 8, 5],
  },
  {
    name: "Витамины",
    icon: "pill",
    color: "#bc5a26",
    light: "#fdf0e3",
    goal: 1,
    values: [1, 1, 1, 0, 1, 1, 1],
  },
  {
    name: "Чтение",
    icon: "book",
    color: "#7851b0",
    light: "#f0e9fb",
    goal: 1,
    values: [1, 0, 1, 1, 1, 0, 0],
  },
  {
    name: "Кофе",
    icon: "coffee",
    color: "#935d40",
    light: "#f6ebe5",
    goal: 2,
    values: [1, 2, 2, 2, 0, 2, 1],
  },
];
const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const $ = (id) => document.getElementById(id);
const grid = $("grid"),
  calendar = $("calendar");
const adjust = document.createElement("div");
adjust.hidden = true;
adjust.className = "adjust";
adjust.innerHTML =
  '<strong aria-live="polite"></strong><button class="change" aria-label="Уменьшить количество">−1</button><button class="change" aria-label="Увеличить количество">+1</button><button>Готово</button>';
grid.after(adjust);
const [minus, plus, finish] = adjust.querySelectorAll("button");
let values, selected, detail, counter;
const weekStart = 22,
  today = 28;
const cells = [],
  month = [];
function reset() {
  // June 2026 starts on a Monday. The final displayed week is editable.
  values = habits.map((h, i) =>
    Array.from({ length: 21 }, (_, n) => {
      const score = ((n + 1) * (i + 5) + i * 3) % 11;
      return score < 3 ? 0 : score > 5 ? h.goal : Math.floor(h.goal * 0.6);
    }).concat(h.values),
  );
  selected = detail = today;
  counter = null;
  render();
}
function label(day) {
  const result = new Date(2026, 5, day).toLocaleDateString("ru", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return result[0].toUpperCase() + result.slice(1);
}
function update(i, day, value) {
  values[i][day - 1] = Math.max(0, value);
  selected = detail = day;
  render();
}
function build() {
  grid.innerHTML = '<span class="week-label">22–28 июня</span>';
  for (const [i, name] of weekdays.entries()) {
    const header = document.createElement("span");
    header.className = "day";
    header.textContent = name;
    grid.append(header);
    calendar.append(header.cloneNode(true));
    header.innerHTML = name + "<br>" + (weekStart + i);
  }
  habits.forEach((h, i) => {
    const name = document.createElement("div");
    name.className = "habit";
    name.style.setProperty("--color", h.color);
    name.innerHTML = `<svg aria-hidden="true"><use href="#${h.icon}"/></svg>${h.name}`;
    grid.append(name);
    for (let d = weekStart; d <= today; d++) {
      const button = document.createElement("button");
      button.style.setProperty("--light", h.light);
      button.style.setProperty("--color", h.color);
      button.onclick = () => {
        counter = h.goal > 1 ? i : null;
        update(i, d, h.goal === 1 ? 1 - values[i][d - 1] : values[i][d - 1]);
        if (counter !== null) plus.focus({ preventScroll: true });
      };
      cells.push({ button, i, d });
      grid.append(button);
    }
  });
  for (let day = 1; day <= 30; day++) {
    const button = document.createElement("button");
    button.textContent = day;
    button.disabled = day > today;
    button.onclick = () => {
      detail = day;
      renderMonth();
    };
    calendar.append(button);
    month.push(button);
  }
}
function renderMonth() {
  month.forEach((button, index) => {
    if (button.disabled) return;
    const ratio =
      habits.reduce(
        (sum, h, i) => sum + Math.min(1, values[i][index] / h.goal),
        0,
      ) / habits.length;
    button.className = "l" + Math.ceil(ratio * 4);
    button.setAttribute(
      "aria-label",
      `${index + 1} июня, выполнено ${Math.round(ratio * 100)}%`,
    );
    button.setAttribute("aria-pressed", index + 1 === detail);
  });
  const results = habits.map(
    (h, i) => h.name + " " + values[i][detail - 1] + "/" + h.goal,
  );
  $("detail").textContent = detail + " июня · " + results.join(" · ");
}
function render() {
  const done = habits.filter(
    (h, i) => values[i][selected - 1] >= h.goal,
  ).length;
  $("date").textContent = label(selected);
  $("score").textContent = `Выполнено ${done} из ${habits.length}`;
  $("progress").value = done;
  grid
    .querySelectorAll(".day")
    .forEach((el, i) =>
      el.classList.toggle("selected", selected === i + weekStart),
    );
  for (const { button, i, d } of cells) {
    const h = habits[i],
      count = values[i][d - 1],
      checked = count >= h.goal;
    button.className =
      "cell" +
      (checked ? " checked" : count ? " partial" : "") +
      (d === selected ? " selected" : "");
    if (checked)
      button.innerHTML = '<svg aria-hidden="true"><use href="#tick"/></svg>';
    else button.textContent = count || "–";
    button.setAttribute(
      "aria-label",
      `${h.name}, ${d} июня, ${count} из ${h.goal}`,
    );
    if (h.goal === 1) button.setAttribute("aria-pressed", checked);
    else button.setAttribute("aria-expanded", counter === i && selected === d);
  }
  adjust.hidden = counter === null;
  $("reset").parentElement.hidden = !adjust.hidden;
  if (counter !== null) {
    const h = habits[counter],
      n = values[counter][selected - 1];
    adjust.querySelector("strong").textContent =
      `${h.name} · ${n} из ${h.goal}`;
    minus.disabled = n === 0;
  }
  const read = Boolean(values[2][today - 1]);
  $("reading").setAttribute("aria-pressed", read);
  $("read-label").textContent = read ? "Прочитано" : "Чтение";
  const water = values[0][today - 1];
  glasses.forEach((glass, i) => glass.classList.toggle("filled", i < water));
  $("water").textContent = `Вода — ${water} из 8 стаканов`;
  $("message").textContent = water >= 8 ? "Цель достигнута" : "Напоминание";
  document.querySelector('[data-water="-1"]').disabled = water === 0;
  renderMonth();
}
minus.onclick = () =>
  update(counter, selected, values[counter][selected - 1] - 1);
plus.onclick = () =>
  update(counter, selected, values[counter][selected - 1] + 1);
finish.onclick = () => {
  const active = cells.find((c) => c.i === counter && c.d === selected);
  counter = null;
  render();
  active.button.focus({ preventScroll: true });
};
adjust.onkeydown = (e) => {
  if (e.key === "Escape") finish.click();
};
$("reset").onclick = reset;
for (const button of document.querySelectorAll("[data-water]")) {
  button.onclick = () => {
    const action = button.dataset.water,
      n = values[0][today - 1];
    counter = null;
    update(0, today, action === "goal" ? Math.max(8, n) : n + Number(action));
  };
}
const row = document.querySelector(".glasses");
row.innerHTML =
  '<svg viewBox="0 0 24 28"><path d="M4 4h16l-2 20H6Z"/><path d="M5 10h14"/></svg>'.repeat(
    habits[0].goal,
  );
const glasses = Array.from(row.children);
$("reading").onclick = () => {
  counter = null;
  update(2, today, 1 - values[2][today - 1]);
};
const tabs = document.querySelector(".tabs");
function showExample(id) {
  for (const button of tabs.children) {
    const active = button.dataset.page === id;
    button.setAttribute("aria-pressed", active);
    $(button.dataset.page).hidden = !active;
  }
}
for (const button of tabs.children) {
  button.onclick = () => {
    showExample(button.dataset.page);
    history.replaceState(null, "", "#" + button.dataset.page);
  };
}
// Keep the previous landing page's public section links usable.
function route() {
  const id = location.hash.slice(1);
  if (!["start", "reminders", "week", "stats"].includes(id)) return;
  showExample(id === "start" ? "reminders" : id);
  $("start").scrollIntoView();
}
for (const link of document.querySelectorAll("nav a:not([href='#faq'])")) {
  link.onclick = (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    route();
    $("start").focus({ preventScroll: true });
  };
}
window.addEventListener("hashchange", route);
build();
reset();
tabs.hidden = $("reading").hidden = false;
showExample("reminders");
route();
