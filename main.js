import L from "leaflet";
import {
  createIcons,
  Map,
  Info,
  Search,
  Bookmark,
  Compass,
  CalendarDays,
  CirclePlus,
  X,
  Briefcase,
  Landmark,
  Coffee,
  Trees,
  ChevronRight,
} from "lucide";
import places from "./places.json";

const $ = (id) => document.getElementById(id);
const dialog = document.querySelector("dialog");
const categories = {
  Work: "briefcase",
  Culture: "landmark",
  Food: "coffee",
  Outdoors: "trees",
};
function icons() {
  createIcons({
    icons: {
      Map,
      Info,
      Search,
      Bookmark,
      Compass,
      CalendarDays,
      CirclePlus,
      X,
      Briefcase,
      Landmark,
      Coffee,
      Trees,
      ChevronRight,
    },
  });
}
function node(tag, text = "", className = "") {
  const e = document.createElement(tag);
  e.textContent = text;
  e.className = className;
  return e;
}
function button(text, action, style = "") {
  const b = node("button", text, style);
  b.type = "button";
  b.onclick = action;
  return b;
}
function link(text, url) {
  const a = node("a", text);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}
function icon(name) {
  const i = node("i");
  i.dataset.lucide = name;
  return i;
}
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Almaty",
  hour: "2-digit",
  minute: "2-digit",
});
function tick() {
  $("clock").textContent = clock.format(new Date()) + " local";
}
tick();
setInterval(tick, 30000);
const saved = new Set();
let category = "All",
  onlySaved = false;
const contributions = [
  {
    place: "hani-brunch",
    time: "09:30",
    text: "Coffee for newcomers",
    sample: true,
  },
  { place: "expo-park", time: "13:00", text: "Lunchtime walk", sample: true },
  {
    place: "astana-hub",
    time: "17:30",
    text: "Show a project in five minutes",
    sample: true,
  },
];
const map = L.map("map", { scrollWheelZoom: false, attributionControl: false });
const markers = L.layerGroup().addTo(map);
function point(p) {
  return [p.lat, p.lng];
}
map.fitBounds(places.map(point), { padding: [20, 20] });
$("loadmap").onclick = () => {
  $("loadmap").hidden = true;
  $("notice").hidden = true;
  L.control.attribution({ prefix: false }).addTo(map);
  const layer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
  });
  layer.once("tileerror", () => {
    $("notice").textContent = "Some tiles unavailable · Use the list";
    $("notice").hidden = false;
  });
  layer.addTo(map);
};
function render() {
  const q = $("query").value.toLowerCase().trim();
  const list = places.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      (!onlySaved || saved.has(p.id)) &&
      [
        p.name,
        p.description,
        p.category,
        ...contributions.filter((c) => c.place === p.id).map((c) => c.text),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
  );
  $("count").textContent =
    list.length + (list.length === 1 ? " place" : " places");
  $("favorites").setAttribute("aria-pressed", String(onlySaved));
  $("places").replaceChildren();
  markers.clearLayers();
  if (list.length && !$("explore").hidden)
    map.fitBounds(list.map(point), { padding: [30, 30], maxZoom: 16 });
  if (!list.length)
    $("places").append(
      node(
        "p",
        onlySaved
          ? "No saved places match. Open a place to save it."
          : "Try another category or search.",
      ),
    );
  for (const p of list) {
    const n = places.indexOf(p) + 1;
    const marker = L.marker(point(p), {
      title: p.name,
      icon: L.divIcon({
        className: "pin",
        html: String(n),
        iconSize: [30, 30],
      }),
    });
    marker.on("click", () => detail(p)).addTo(markers);
    const b = button("", () => detail(p), "card");
    const symbol = node("div", "", "symbol " + p.category);
    symbol.append(icon(categories[p.category]));
    const label = node("span");
    label.append(node("strong", n + " · " + p.name), node("em", p.category));
    b.append(
      symbol,
      label,
      icon(saved.has(p.id) ? "bookmark" : "chevron-right"),
    );
    $("places").append(b);
  }
  icons();
}
for (const label of ["All", ...Object.keys(categories)]) {
  const tab = button(label, () => {
    category = label;
    for (const b of $("filters").children)
      b.setAttribute("aria-pressed", String(b === tab));
    render();
  });
  tab.setAttribute("aria-pressed", String(label === category));
  $("filters").append(tab);
}
$("query").oninput = render;
$("favorites").onclick = () => {
  onlySaved = !onlySaved;
  render();
};
$("close").onclick = () => dialog.close();
function show(label, ...children) {
  $("label").textContent = label;
  $("content").replaceChildren(...children);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function detail(p) {
  const save = button(saved.has(p.id) ? "Unsave" : "Save in this tab", () => {
    if (saved.has(p.id)) saved.delete(p.id);
    else saved.add(p.id);
    render();
    detail(p);
  });
  const add = button(
    "Add tip or meetup",
    () => {
      dialog.close();
      $("venue").value = p.id;
      go("contribute");
    },
    "primary",
  );
  show(
    p.category,
    node("h2", p.name),
    node("p", p.description),
    link("Place source ↗", p.source),
    node("hr"),
    add,
    save,
  );
  const address = location.href.split("#")[0] + "#" + p.id;
  const copy = button("Copy place link", async () => {
    try {
      await navigator.clipboard.writeText(address);
      copy.textContent = "Link copied";
    } catch {
      copy.replaceWith(node("p", address));
    }
  });
  $("content").append(copy);
  for (const c of contributions.filter((c) => c.place === p.id))
    $("content").append(entry(c));
}
function entry(c) {
  const box = node("article");
  const place = places.find((p) => p.id === c.place);
  box.append(
    node(
      "small",
      (c.sample ? "SAMPLE" : "ONLY IN THIS TAB") + " · " + (c.time || "TIP"),
    ),
    node("h2", c.text),
    button(place.name, () => detail(place)),
  );
  if (c.sample) {
    const join = button(c.joined ? "Leave sample" : "Join sample", () => {
      c.joined = !c.joined;
      renderToday();
      if (dialog.open) detail(place);
    });
    box.append(join);
  } else
    box.append(
      button("Remove", () => {
        contributions.splice(contributions.indexOf(c), 1);
        renderToday();
        render();
        if (dialog.open) detail(place);
      }),
    );
  return box;
}
function renderToday() {
  $("events").replaceChildren(
    ...contributions
      .slice()
      .sort((a, b) => a.time.localeCompare(b.time))
      .map(entry),
  );
}
function go(id) {
  for (const b of document.querySelectorAll("[data-tab]")) {
    const current = b.dataset.tab === id;
    $(b.dataset.tab).hidden = !current;
    if (current) {
      b.setAttribute("aria-current", "page");
      $("heading").textContent = b.textContent;
    } else b.removeAttribute("aria-current");
  }
  if (id === "explore") {
    map.invalidateSize();
    render();
  }
  if (id === "today") renderToday();
  scrollTo(0, 0);
}
for (const b of document.querySelectorAll("[data-tab]"))
  b.onclick = () => go(b.dataset.tab);
for (const p of places) $("venue").append(new Option(p.name, p.id));
$("kind").onchange = () => {
  $("when").hidden = $("kind").value === "Tip";
  $("time").required = !$("when").hidden;
};
$("editor").onsubmit = (e) => {
  e.preventDefault();
  const text = $("details").value.trim();
  if (!text) return $("details").focus();
  contributions.push({
    text,
    place: $("venue").value,
    time: $("when").hidden ? "" : $("time").value,
  });
  $("editor").reset();
  $("kind").onchange();
  go("today");
};
$("privacy").onclick = $("info").onclick = () =>
  show(
    "INDEPENDENT DEMO",
    node("h2", "Try the Astana guide"),
    node(
      "p",
      "Real places, fictional meetups. No affiliation with Network School. Your tips, joins and bookmarks exist only in this tab until refresh. No GPS, wallet or login required.",
    ),
    node(
      "p",
      "GitHub Pages serves this site. Loading street maps sends your IP, site origin and viewed map area to OpenStreetMap. External links open other sites. Only public place links can be copied here.",
    ),
    link(
      "Help us test this with your community ↗",
      "https://github.com/vireo2/farsquare/issues",
    ),
  );
render();
function openHash() {
  const p = places.find((p) => p.id === location.hash.slice(1));
  if (p) detail(p);
}
openHash();
window.onhashchange = openHash;
