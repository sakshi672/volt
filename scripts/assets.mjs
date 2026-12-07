import { mkdir, writeFile, copyFile } from "node:fs/promises";
await mkdir("public/assets", { recursive: true });
const word =
  '<path d="M2 3h10l13 25L38 3h10L28 38h-7Zm62 0h20l10 10v15L84 38H64L54 28V13Zm4 8-5 5v9l5 5h12l5-5v-9l-5-5Zm37-8h9v27h26v8h-35Zm31 0h43v8h-17v27h-9V11h-17Z" fill="currentColor"/>';
const svg = (content, w = 800, h = 1000, bg = "#f5f4ef") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="${bg}"/>${content}</svg>`;
for (const [name, color, bg] of [
  ["wordmark", "#181b1c", "#f5f4ef"],
  ["wordmark-inverted", "#f5f4ef", "#181b1c"],
  ["wordmark-mono", "#000", "#fff"],
])
  await writeFile(
    `public/assets/${name}.svg`,
    svg(
      `<g color="${color}" transform="translate(20 20)">${word}</g>`,
      220,
      80,
      bg,
    ),
  );
await writeFile(
  "public/assets/symbol.svg",
  svg(
    '<path d="M20 20 60 80 100 20M45 20 85 80 125 20" fill="none" stroke="#181b1c" stroke-width="10"/>',
    145,
    100,
  ),
);
await writeFile(
  "public/assets/monogram.svg",
  svg(
    '<path d="M15 15 50 80 85 15M105 15v65" fill="none" stroke="#181b1c" stroke-width="10"/>',
    125,
    100,
  ),
);
await writeFile(
  "public/assets/v1-mark.svg",
  svg(
    '<path d="M15 15 50 80 85 15M105 15v65" fill="none" stroke="#f5f4ef" stroke-width="10"/>',
    125,
    100,
    "#181b1c",
  ),
);
const top = (title, index, color = "#181b1c") =>
  `<g color="${color}" transform="translate(55 55) scale(1.15)">${word}</g><text x="55" y="150" fill="${color}" font-family="monospace" font-size="14" letter-spacing="3">THE POWER TO MOVE. / ${index}</text><text x="55" y="890" fill="${color}" font-family="Arial,sans-serif" font-size="45" letter-spacing="-2">${title}</text><text x="55" y="940" fill="${color}" font-family="monospace" font-size="12">V1 / INDEPENDENT ELECTRIC MOBILITY CONCEPT</text>`;
const car =
  '<path d="M80 600 125 551 260 526 358 444 486 450 578 534 670 564 705 621 660 658H125Z" fill="#95a38e"/><path d="m285 527 80-66 111 6 74 66Z" fill="#293930"/><circle cx="218" cy="642" r="51" fill="#202822"/><circle cx="596" cy="642" r="51" fill="#202822"/><circle cx="218" cy="642" r="29" fill="#9fa899"/><circle cx="596" cy="642" r="29" fill="#9fa899"/><path d="M100 583h65" stroke="#f5f4ef" stroke-width="7"/>';
await writeFile(
  "public/assets/energy-engineered.svg",
  svg(
    top("Energy, engineered.", "01") +
      '<text x="25" y="540" fill="#dbe0d2" font-family="Arial,sans-serif" font-size="390" font-weight="bold" letter-spacing="-45">V1</text>' +
      car,
  ),
);
let modules = "";
for (let i = 0; i < 8; i++)
  modules += `<rect x="${165 + (i % 2) * 235}" y="${355 + Math.floor(i / 2) * 75}" width="210" height="55" fill="${i === 3 ? "#c7f432" : "#839574"}" stroke="#d4dfca"/>`;
await writeFile(
  "public/assets/beneath-surface.svg",
  svg(
    top("Beneath the surface.", "02", "#f5f4ef") +
      '<path d="m140 305 520 0 45 340H95Z" fill="none" stroke="#a0b08d" stroke-width="2"/><path d="M95 690h610" stroke="#527dff" stroke-width="12"/>' +
      modules +
      '<path d="M130 270h540M130 715h540" stroke="#718365"/><text x="165" y="255" fill="#c7f432" font-family="monospace" font-size="17">PROTECTIVE HOUSING</text><text x="165" y="755" fill="#becbb1" font-family="monospace" font-size="17">MODULES / COOLING / CONTROL</text>',
    800,
    1000,
    "#222c23",
  ),
);
let cells = "";
for (let i = 0; i < 15; i++)
  cells += `<rect x="${100 + (i % 5) * 125}" y="${310 + Math.floor(i / 5) * 140}" width="75" height="110" rx="32" fill="${i % 3 ? "#8c9d7a" : "#c7f432"}"/><ellipse cx="${137.5 + (i % 5) * 125}" cy="${325 + Math.floor(i / 5) * 140}" rx="25" ry="10" fill="#e6eddd"/>`;
await writeFile(
  "public/assets/cell-to-motion.svg",
  svg(
    top("From cell to motion.", "03") +
      cells +
      '<path d="M100 775H690" stroke="#181b1c" stroke-width="3"/><text x="100" y="810" font-family="monospace" font-size="14">CHEMICAL → ELECTRICAL → MECHANICAL</text>',
  ),
);
let waves = "";
for (let j = 0; j < 30; j++) {
  let d = "";
  for (let i = 0; i <= 80; i++) {
    const x = 55 + i * 8.5,
      y = 450 + Math.sin((i / 80) * Math.PI * 3 + j * 0.11) * 140 + j * 6;
    d += `${i ? "L" : "M"}${x} ${y}`;
  }
  waves += `<path d="${d}" fill="none" stroke="${j % 4 ? "#889b70" : "#c7f432"}" stroke-width="2"/>`;
}
await writeFile(
  "public/assets/intelligence-motion.svg",
  svg(
    top("Intelligence in motion.", "04", "#f5f4ef") + waves,
    800,
    1000,
    "#222c23",
  ),
);
await writeFile(
  "public/assets/architecture.svg",
  svg(
    '<g color="#181b1c" transform="translate(50 45)">' +
      word +
      '</g><text x="50" y="130" font-family="Arial,sans-serif" font-size="35">V1 / Conceptual energy architecture</text>' +
      [
        "CHARGER / AC → DC",
        "BATTERY / STORAGE",
        "INVERTER / DC ⇄ AC",
        "MOTOR / ROTATION",
        "GEARING / WHEELS",
      ]
        .map(
          (s, i) =>
            `<rect x="100" y="${190 + i * 125}" width="600" height="75" fill="${i === 1 ? "#c7f432" : "#dde4d3"}" stroke="#849178"/><text x="130" y="${235 + i * 125}" font-family="monospace" font-size="22">${s}</text>${i < 4 ? `<path d="M400 ${270 + i * 125}v35m-8-8 8 8 8-8" fill="none" stroke="#181b1c" stroke-width="2"/>` : ""}`,
        )
        .join("") +
      '<text x="50" y="885" font-family="monospace" font-size="13">Regeneration reverses wheel-to-battery energy transfer.</text><text x="50" y="915" font-family="monospace" font-size="12">Fictional concept. No validated engineering design or specifications.</text>',
  ),
);
for (const name of [
  "TECHNICAL_REFERENCES.md",
  "ASSET_LICENSES.md",
  "DESIGN_SYSTEM.md",
])
  await copyFile(name, "public/" + name);
console.log(
  "Created original editable SVG identity, diagram, four campaign posters and public documentation.",
);
