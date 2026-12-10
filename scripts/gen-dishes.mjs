// Generates top-down SVG illustrations for each demo dish
import { writeFileSync } from "fs";

const W = 800, H = 600;

// Color palette
const C = {
  container: "#e8e0d0", containerStroke: "#c4baa6", containerShadow: "#d4cbb8",
  rice: "#f5f0e0", riceGrain: "#ebe5d0", brownRice: "#c4a86a", brownRiceGrain: "#b89a58",
  chicken: "#d4a050", chickenDark: "#b8863c", chickenHighlight: "#e0b870",
  beef: "#8b4a2a", beefDark: "#6d3820", beefHighlight: "#a05830",
  fish: "#e8d8c0", fishDark: "#d0c0a8", fishHighlight: "#f0e8d8",
  pork: "#c08050", porkDark: "#a06838", porkHighlight: "#d89868",
  polenta: "#e8c840", polentaDark: "#d0b030", polentaHighlight: "#f0d858",
  broccoli: "#2d7a1e", broccoliDark: "#1e5a12", broccoliLight: "#4a9a38",
  greenBean: "#4a8a28", greenBeanDark: "#3a7020",
  pumpkin: "#e8a020", pumpkinDark: "#d08818",
  potato: "#e8dcc0", potatoDark: "#d0c4a0",
  cabbage: "#6a2868", cabbageDark: "#521e50", cabbageLight: "#8a4888",
  zucchini: "#5a9a38", zucchiniDark: "#488828", zucchiniSkin: "#3a7820",
  spinach: "#1e6830", spinachDark: "#145020",
  chayote: "#88b868", chayoteDark: "#70a050",
  cauliflower: "#f0ead8", cauliflowerDark: "#ddd6c0",
  plantain: "#d8b050", plantainDark: "#c09838",
  pineapple: "#e8c830", pineappleDark: "#d0b018",
  sauce: "#a03020", sauceDark: "#882018", sauceLight: "#c04838",
  onionSauce: "#8a5028", onionSauceDark: "#704018",
  bolognese: "#983020", bologneseDark: "#782018",
  cabbageLeaf: "#4a8a28", cabbageLeafDark: "#3a7020",
  bg: "#fbfaef",
};

function svg(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
<defs>
  <filter id="shadow" x="-5%" y="-5%" width="115%" height="115%">
    <feDropShadow dx="2" dy="4" stdDeviation="6" flood-color="#00000020"/>
  </filter>
</defs>
<rect width="${W}" height="${H}" fill="${C.bg}" rx="8"/>
${inner}
</svg>`;
}

// Container (rounded rect, top-down marmita)
function container() {
  return `<g filter="url(#shadow)">
  <rect x="120" y="60" width="560" height="480" rx="24" fill="${C.containerShadow}"/>
  <rect x="120" y="55" width="560" height="480" rx="24" fill="${C.container}" stroke="${C.containerStroke}" stroke-width="2"/>
  <line x1="400" y1="55" x2="400" y2="535" stroke="${C.containerStroke}" stroke-width="1.5" stroke-dasharray="4"/>
</g>`;
}

// Protein section (left side, 120-400 x, 55-535 y)
// Side section (right side, 400-680 x, 55-535 y)

function chickenThigh() {
  return `<g>
    <ellipse cx="260" cy="260" rx="100" ry="70" fill="${C.chicken}" transform="rotate(-15,260,260)"/>
    <ellipse cx="250" cy="255" rx="80" ry="55" fill="${C.chickenHighlight}" transform="rotate(-15,250,255)"/>
    <ellipse cx="270" cy="270" rx="30" ry="20" fill="${C.chickenDark}" opacity="0.3" transform="rotate(10,270,270)"/>
    <path d="M220 320 Q200 350 190 380 Q185 395 195 390 Q220 370 240 340 Z" fill="${C.chickenDark}" opacity="0.4"/>
  </g>`;
}

function beefSlices() {
  return `<g>
    ${[0,1,2,3].map(i => `
      <ellipse cx="${230+i*20}" cy="${210+i*55}" rx="80" ry="22" fill="${C.beef}" transform="rotate(${-5+i*3},${230+i*20},${210+i*55})"/>
      <ellipse cx="${228+i*20}" cy="${208+i*55}" rx="70" ry="16" fill="${C.beefHighlight}" transform="rotate(${-5+i*3},${228+i*20},${208+i*55})"/>
    `).join("")}
  </g>`;
}

function fishFillet() {
  return `<g>
    <ellipse cx="260" cy="280" rx="110" ry="65" fill="${C.fish}" transform="rotate(-10,260,280)"/>
    <ellipse cx="255" cy="275" rx="95" ry="52" fill="${C.fishHighlight}" transform="rotate(-10,255,275)"/>
    ${[0,1,2,3,4].map(i => `<line x1="${180+i*35}" y1="${240+i*5}" x2="${200+i*35}" y2="${320-i*5}" stroke="${C.fishDark}" stroke-width="1" opacity="0.4"/>`).join("")}
  </g>`;
}

function shreddedPork() {
  return `<g>
    ${Array.from({length: 20}).map((_, i) => {
      const x = 180 + Math.sin(i*1.3)*60 + (i%5)*20;
      const y = 160 + (i%5)*65 + Math.cos(i*0.9)*20;
      const w = 30 + (i%3)*15;
      const r = -30 + (i%7)*10;
      return `<rect x="${x}" y="${y}" width="${w}" height="8" rx="4" fill="${i%3?C.pork:C.porkHighlight}" transform="rotate(${r},${x+w/2},${y+4})"/>`;
    }).join("\n    ")}
  </g>`;
}

function sweetSourChicken() {
  return `<g>
    ${[0,1,2,3,4,5].map(i => {
      const x = 200 + (i%3)*50 + (i>2?25:0);
      const y = 180 + Math.floor(i/3)*90;
      return `<rect x="${x}" y="${y}" width="40" height="35" rx="6" fill="${C.chicken}" transform="rotate(${(i*15)-20},${x+20},${y+17})"/>
        <rect x="${x+3}" y="${y+3}" width="34" height="29" rx="4" fill="${C.chickenHighlight}" transform="rotate(${(i*15)-20},${x+20},${y+17})"/>`;
    }).join("\n    ")}
    ${[0,1,2].map(i => {
      const x = 210 + i*55;
      const y = 310 + (i%2)*30;
      return `<path d="M${x} ${y} Q${x+15} ${y-20} ${x+30} ${y} Q${x+15} ${y+15} ${x} ${y}" fill="${C.pineapple}" stroke="${C.pineappleDark}" stroke-width="1"/>`;
    }).join("\n    ")}
    <ellipse cx="260" cy="380" rx="80" ry="30" fill="${C.sauce}" opacity="0.35"/>
  </g>`;
}

function polentaBolognese() {
  return `<g>
    <ellipse cx="260" cy="290" rx="120" ry="140" fill="${C.polenta}"/>
    <ellipse cx="258" cy="285" rx="110" ry="130" fill="${C.polentaHighlight}"/>
    <ellipse cx="260" cy="260" rx="70" ry="60" fill="${C.bolognese}" opacity="0.85"/>
    <ellipse cx="258" cy="257" rx="60" ry="50" fill="${C.bologneseDark}" opacity="0.5"/>
    ${[0,1,2,3,4].map(i => {
      const x = 230 + (i%3)*20;
      const y = 240 + Math.floor(i/3)*25;
      return `<circle cx="${x}" cy="${y}" r="4" fill="${C.beefHighlight}" opacity="0.6"/>`;
    }).join("")}
  </g>`;
}

function cabbageRolls() {
  return `<g>
    ${[0,1,2].map(i => {
      const x = 200 + (i%2)*60;
      const y = 160 + i*100;
      return `<ellipse cx="${x+40}" cy="${y+25}" rx="55" ry="28" fill="${C.cabbageLeafDark}" transform="rotate(${i*10-5},${x+40},${y+25})"/>
        <ellipse cx="${x+38}" cy="${y+22}" rx="52" ry="25" fill="${C.cabbageLeaf}" transform="rotate(${i*10-5},${x+38},${y+22})"/>
        <line x1="${x}" y1="${y+22}" x2="${x+80}" y2="${y+22}" stroke="${C.cabbageLeafDark}" stroke-width="1" opacity="0.5"/>`;
    }).join("\n    ")}
  </g>`;
}

// Side dishes
function pumpkinPuree() {
  return `<ellipse cx="540" cy="200" rx="110" ry="80" fill="${C.pumpkin}"/>
    <ellipse cx="538" cy="196" rx="95" ry="65" fill="${C.pumpkinDark}" opacity="0.3"/>`;
}

function greenBeans() {
  return `<g>
    ${Array.from({length: 10}).map((_, i) => {
      const x = 450 + (i%4)*50;
      const y = 310 + Math.floor(i/4)*35 + (i%3)*10;
      const r = -40 + (i%5)*20;
      return `<rect x="${x}" y="${y}" width="45" height="7" rx="3.5" fill="${i%2?C.greenBean:C.greenBeanDark}" transform="rotate(${r},${x+22},${y+3})"/>`;
    }).join("\n    ")}
  </g>`;
}

function mashedPotato() {
  return `<ellipse cx="540" cy="200" rx="110" ry="80" fill="${C.potato}"/>
    <ellipse cx="538" cy="196" rx="95" ry="65" fill="${C.potatoDark}" opacity="0.2"/>`;
}

function purpleCabbage() {
  return `<g>
    ${Array.from({length: 12}).map((_, i) => {
      const x = 460 + (i%4)*45;
      const y = 310 + Math.floor(i/4)*35;
      const r = (i*25) % 60 - 30;
      return `<rect x="${x}" y="${y}" width="30" height="10" rx="3" fill="${i%3?C.cabbage:C.cabbageLight}" transform="rotate(${r},${x+15},${y+5})"/>`;
    }).join("\n    ")}
  </g>`;
}

function brownRiceBroccoli() {
  return `<g>
    <ellipse cx="540" cy="180" rx="100" ry="60" fill="${C.brownRice}"/>
    ${Array.from({length: 15}).map((_, i) => {
      const x = 480 + (i%5)*25;
      const y = 158 + Math.floor(i/5)*22;
      return `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="${C.brownRiceGrain}" transform="rotate(${i*20},${x},${y})"/>`;
    }).join("")}
    ${[0,1,2,3,4].map(i => {
      const x = 480 + (i%3)*50;
      const y = 310 + Math.floor(i/3)*50;
      return `<circle cx="${x}" cy="${y}" r="18" fill="${C.broccoli}"/>
        <circle cx="${x-5}" cy="${y-5}" r="10" fill="${C.broccoliLight}" opacity="0.5"/>`;
    }).join("\n    ")}
  </g>`;
}

function carrot() {
  return `<g>
    ${[0,1,2,3].map(i => {
      const x = 490 + i*30;
      const y = 400 + (i%2)*15;
      return `<ellipse cx="${x}" cy="${y}" rx="12" ry="12" fill="#e8842a" opacity="0.9"/>`;
    }).join("")}
  </g>`;
}

function plantainPuree() {
  return `<ellipse cx="540" cy="200" rx="110" ry="80" fill="${C.plantain}"/>
    <ellipse cx="538" cy="196" rx="95" ry="65" fill="${C.plantainDark}" opacity="0.2"/>`;
}

function broccoliSide() {
  return `<g>
    ${[0,1,2,3,4,5].map(i => {
      const x = 470 + (i%3)*50;
      const y = 310 + Math.floor(i/3)*55;
      return `<circle cx="${x}" cy="${y}" r="20" fill="${C.broccoli}"/>
        <circle cx="${x-5}" cy="${y-5}" r="12" fill="${C.broccoliLight}" opacity="0.5"/>`;
    }).join("\n    ")}
  </g>`;
}

function zucchiniSlices() {
  return `<g>
    ${[0,1,2,3,4,5].map(i => {
      const x = 470 + (i%3)*50;
      const y = 160 + Math.floor(i/3)*60 + (i%2)*15;
      return `<circle cx="${x}" cy="${y}" r="16" fill="${C.zucchini}" stroke="${C.zucchiniSkin}" stroke-width="2"/>
        <circle cx="${x}" cy="${y}" r="8" fill="${C.zucchiniDark}" opacity="0.3"/>`;
    }).join("\n    ")}
  </g>`;
}

function chayoteSlices() {
  return `<g>
    ${[0,1,2,3,4].map(i => {
      const x = 470 + (i%3)*50;
      const y = 150 + Math.floor(i/3)*60;
      return `<ellipse cx="${x}" cy="${y}" rx="18" ry="14" fill="${C.chayote}" stroke="${C.chayoteDark}" stroke-width="1.5"/>
        <line x1="${x-8}" y1="${y}" x2="${x+8}" y2="${y}" stroke="${C.chayoteDark}" stroke-width="0.8" opacity="0.4"/>`;
    }).join("\n    ")}
  </g>`;
}

function cauliflowerPuree() {
  return `<ellipse cx="540" cy="200" rx="110" ry="80" fill="${C.cauliflower}"/>
    <ellipse cx="538" cy="196" rx="95" ry="65" fill="${C.cauliflowerDark}" opacity="0.2"/>`;
}

function greenBeansSide() {
  return `<g>
    ${Array.from({length: 8}).map((_, i) => {
      const x = 460 + (i%3)*50;
      const y = 310 + Math.floor(i/3)*30 + (i%2)*10;
      const r = -30 + (i%5)*15;
      return `<rect x="${x}" y="${y}" width="45" height="7" rx="3.5" fill="${i%2?C.greenBean:C.greenBeanDark}" transform="rotate(${r},${x+22},${y+3})"/>`;
    }).join("\n    ")}
  </g>`;
}

function broccoliZucchini() {
  return `<g>
    ${[0,1,2].map(i => {
      const x = 470 + i*55;
      const y = 160 + (i%2)*25;
      return `<circle cx="${x}" cy="${y}" r="20" fill="${C.broccoli}"/>
        <circle cx="${x-5}" cy="${y-5}" r="12" fill="${C.broccoliLight}" opacity="0.5"/>`;
    }).join("\n    ")}
    ${[0,1,2,3].map(i => {
      const x = 470 + (i%2)*60;
      const y = 310 + Math.floor(i/2)*50;
      return `<circle cx="${x}" cy="${y}" r="16" fill="${C.zucchini}" stroke="${C.zucchiniSkin}" stroke-width="2"/>
        <circle cx="${x}" cy="${y}" r="8" fill="${C.zucchiniDark}" opacity="0.3"/>`;
    }).join("\n    ")}
  </g>`;
}

// Spinach sauce overlay (for tilapia)
function spinachSauce() {
  return `<ellipse cx="260" cy="280" rx="80" ry="45" fill="${C.spinach}" opacity="0.5"/>
    <ellipse cx="255" cy="275" rx="60" ry="30" fill="${C.spinachDark}" opacity="0.3"/>`;
}

function onionSauceOverlay() {
  return `<g>
    ${[0,1,2].map(i => {
      const x = 210 + i*35;
      const y = 200 + i*20;
      return `<ellipse cx="${x}" cy="${y}" rx="25" ry="8" fill="${C.onionSauce}" opacity="0.5" transform="rotate(${-10+i*10},${x},${y})"/>`;
    }).join("")}
  </g>`;
}

// Garnish dots (spring decoration)
function springGarnish() {
  return `<g>
    ${[0,1,2,3].map(i => {
      const x = 180 + i*30 + (i%2)*10;
      const y = 370 + (i%2)*20;
      return `<circle cx="${x}" cy="${y}" r="4" fill="${C.broccoliLight}"/>`;
    }).join("")}
  </g>`;
}

// Dish definitions
const dishes = [
  { n: 1, name: "sobrecoxa-primavera-fitness",
    build: () => container() + chickenThigh() + springGarnish() + pumpkinPuree() + greenBeans() },
  { n: 2, name: "lagarto-cebola-fitness",
    build: () => container() + beefSlices() + onionSauceOverlay() + mashedPotato() + purpleCabbage() },
  { n: 3, name: "tilapia-espinafre-fitness",
    build: () => container() + fishFillet() + spinachSauce() + brownRiceBroccoli() + carrot() },
  { n: 4, name: "pernil-acebolado-fitness",
    build: () => container() + shreddedPork() + onionSauceOverlay() + plantainPuree() + broccoliSide() },
  { n: 5, name: "frango-agridoce-fitness",
    build: () => container() + sweetSourChicken() + brownRiceBroccoli() },
  { n: 6, name: "polenta-bolonhesa-fitness",
    build: () => container() + polentaBolognese() },
  { n: 7, name: "sobrecoxa-primavera-lowcarb",
    build: () => container() + chickenThigh() + springGarnish() + zucchiniSlices() + purpleCabbage() },
  { n: 8, name: "lagarto-cebola-lowcarb",
    build: () => container() + beefSlices() + onionSauceOverlay() + chayoteSlices() + greenBeansSide() },
  { n: 9, name: "tilapia-espinafre-lowcarb",
    build: () => container() + fishFillet() + spinachSauce() + broccoliZucchini() },
  { n: 10, name: "pernil-acebolado-lowcarb",
    build: () => container() + shreddedPork() + onionSauceOverlay() + cauliflowerPuree() + purpleCabbage() },
  { n: 11, name: "charuto-repolho-lowcarb",
    build: () => container() + cabbageRolls() + `
      <ellipse cx="540" cy="250" rx="90" ry="100" fill="${C.sauce}" opacity="0.3"/>
      <ellipse cx="540" cy="380" rx="80" ry="50" fill="${C.brownRice}"/>
      ${Array.from({length: 8}).map((_, i) => `<ellipse cx="${500+i%4*25}" cy="${368+Math.floor(i/4)*18}" rx="5" ry="3" fill="${C.brownRiceGrain}"/>`).join("")}
    ` },
];

for (const d of dishes) {
  const path = `/home/claude/marmitas/public/dishes/${d.name}.svg`;
  writeFileSync(path, svg(d.build()));
  console.log(`  ${d.name}.svg`);
}
console.log(`\n${dishes.length} SVGs generated.`);
