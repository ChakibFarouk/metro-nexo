const $ = (id) => document.getElementById(id);
const stops = [
  ["Puerto", 70, 285],
  ["Faro", 180, 285],
  ["Prado", 300, 285],
  ["Central", 410, 285],
  ["Mercado", 530, 285],
  ["Museo", 640, 285],
  ["Sol", 730, 195],
  ["Norte", 300, 58],
  ["Teatro", 300, 168],
  ["Jardín", 300, 398],
  ["Sur", 300, 490],
  ["Aeropuerto", 85, 58],
  ["Lago", 185, 168],
  ["Ópera", 410, 168],
  ["Pinar", 640, 398],
  ["Estadio", 730, 490],
  ["Dunas", 90, 490],
  ["Campus", 180, 398],
  ["Plaza", 530, 168],
  ["Alameda", 640, 58],
  ["Bahía", 640, 490],
  ["Centro", 410, 398],
];
const lines = [
  ["Costa", "#1662d6", [0, 1, 2, 3, 4, 5, 6], [3, 3, 2, 3, 2, 4]],
  ["Parque", "#008660", [7, 8, 2, 9, 10], [3, 3, 3, 3]],
  ["Diagonal", "#dd422c", [11, 12, 8, 13, 4, 14, 15], [4, 3, 3, 4, 4, 3]],
  [
    "Universidad",
    "#8f46c1",
    [16, 17, 9, 21, 3, 13, 18, 19],
    [4, 3, 2, 3, 2, 3, 3],
  ],
  [
    "Ribera",
    "#b96700",
    [0, 17, 9, 10, 20, 14, 5, 6, 19],
    [3, 5, 4, 8, 4, 4, 6, 4],
  ],
];
const edges = stops.map(() => []);
lines.forEach(([, color, path, times], l) =>
  path.slice(1).forEach((v, i) => {
    const u = path[i];
    edges[u].push({ v, l, t: times[i] });
    edges[v].push({ v: u, l, t: times[i] });
  }),
);
// Dijkstra sobre pares (estación, línea). Cambiar de línea cuesta cuatro minutos.
function route(start, end, few) {
  const pending = [{ v: start, l: -1, time: 0, changes: 0, path: [] }],
    done = new Set();
  while (pending.length) {
    pending.sort(
      (a, b) =>
        (few ? a.changes - b.changes : 0) ||
        a.time - b.time ||
        a.changes - b.changes,
    );
    const p = pending.shift(),
      key = p.v + ":" + p.l;
    if (done.has(key)) continue;
    if (p.v === end) return p;
    done.add(key);
    for (const e of edges[p.v]) {
      const change = Number(p.l !== -1 && p.l !== e.l);
      pending.push({
        v: e.v,
        l: e.l,
        time: p.time + e.t + 4 * change,
        changes: p.changes + change,
        path: [...p.path, { ...e, u: p.v }],
      });
    }
  }
}
let picking = "from",
  overview = false;
const nameOf = (i) => stops[i][0],
  svg = document.querySelector("svg");
function render() {
  const start = +$("from").value,
    end = +$("to").value,
    res = route(start, end, $("pref").selectedIndex);
  let groups = [];
  for (let e of res.path) {
    const g = groups.at(-1);
    if (g && g.l === e.l) {
      g.v = e.v;
      g.t += e.t;
      g.count++;
    } else groups.push({ ...e, count: 1 });
  }
  document.querySelector("article").innerHTML =
    start === end
      ? "Ya estás en tu destino."
      : "<b>" +
        res.time +
        " min</b><p>" +
        res.path.length +
        " paradas · " +
        res.changes +
        " transbordo" +
        (res.changes === 1 ? "" : "s") +
        "</p>" +
        groups
          .map(
            (g, i) =>
              (i ? "<small>Transbordo · 4 min</small>" : "") +
              '<div style="border-color:' +
              lines[g.l][1] +
              '">L' +
              (g.l + 1) +
              " · " +
              nameOf(g.u) +
              " → " +
              nameOf(g.v) +
              "<small>" +
              g.count +
              " parada" +
              (g.count === 1 ? "" : "s") +
              " · " +
              g.t +
              " min</small></div>",
          )
          .join("");
  let html =
    '<path d="M-10 368 Q170 300 320 342 T810 340" stroke="#c9e1ef" stroke-width="34" fill="none"/>';
  const tracks = [];
  lines.forEach(([, col, path], l) =>
    path.slice(1).forEach((v, i) => {
      const u = path[i],
        on = res.path.some(
          (e) =>
            e.l === l && ((e.u === u && e.v === v) || (e.u === v && e.v === u)),
        );
      const [, x, y] = stops[u],
        [, a, b] = stops[v];
      const d = l === 4 && [1, 2, 6].includes(i) ? 8 : 0;
      tracks.push({
        on,
        shape:
          '<line x1="' +
          (x + d) +
          '" y1="' +
          (y + d) +
          '" x2="' +
          (a + d) +
          '" y2="' +
          (b + d) +
          '" stroke="' +
          col +
          '" stroke-linecap="round" stroke-width="' +
          (on ? 11 : 8) +
          '" opacity="' +
          (overview || on || start === end ? 1 : 0.36) +
          '"/>',
      });
    }),
  );
  html += tracks
    .sort((a, b) => a.on - b.on)
    .map((t) => t.shape)
    .join("");
  stops.forEach(([name, x, y], i) => {
    const selected = i === start || i === end,
      side = [2, 3, 7, 8, 9, 10, 13].includes(i),
      below = [1, 3, 5, 12, 15, 16, 17, 18, 20, 21].includes(i);
    const right = [4, 14, 17].includes(i);
    html +=
      '<g data-i="' +
      i +
      '"><circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      (selected ? 14 : edges[i].length > 2 ? 9 : 6) +
      '" fill="' +
      (selected ? "#ffcd44" : "white") +
      '" stroke="#17243b" stroke-width="3"/><text x="' +
      (x + (side ? -18 : right ? 18 : 0)) +
      '" y="' +
      (y + (below ? 32 : -22)) +
      '" text-anchor="' +
      (side ? "end" : right ? "start" : "middle") +
      '">' +
      name +
      "</text></g>";
  });
  svg.innerHTML = html;
  $("hint").textContent =
    "Toca una estación para elegir " +
    (picking === "from" ? "el origen." : "el destino.");
  $("all").textContent = overview ? "Resaltar ruta" : "Ver toda la red";
}
for (let id of ["from", "to"]) {
  stops
    .map(([n], i) => [n, i])
    .sort((a, b) => a[0].localeCompare(b[0], "es"))
    .forEach(([n, i]) => $(id).add(new Option(n, i)));
  $(id).onchange = () => {
    picking = id === "from" ? "to" : "from";
    overview = false;
    render();
  };
}
$("from").value = 11;
$("to").value = 5;
svg.onclick = (e) => {
  let g = e.target.closest("g");
  if (!g) return;
  $(picking).value = g.dataset.i;
  $(picking).onchange();
};
$("pref").onchange = render;
$("swap").onclick = () => {
  let a = $("from").value;
  $("from").value = $("to").value;
  $("to").value = a;
  render();
};
document.querySelector("nav").innerHTML =
  lines
    .map(
      ([name, col], i) =>
        '<span style="border-color:' +
        col +
        '">L' +
        (i + 1) +
        " " +
        name +
        "</span>",
    )
    .join("") + '<button id="all"></button>';
$("all").onclick = () => {
  overview = !overview;
  render();
};
$("zoom").onclick = () => {
  const larger = $("zoom").ariaPressed !== "true";
  $("zoom").ariaPressed = larger;
  $("zoom").textContent = larger ? "Ajustar plano" : "Ampliar plano";
  const box = svg.parentElement;
  box.style.overflow = "auto";
  box.style.maxHeight = larger ? "65vh" : "none";
  svg.style.width = larger ? "max(170%, 680px)" : "100%";
  box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
  box.scrollTop = (box.scrollHeight - box.clientHeight) / 2;
};
render();
