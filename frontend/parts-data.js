// Switches, keycaps and accessories.
// Everything shown in the Switches, Keycaps and Accessories sections comes from this file:
// the name, price, photo, short description and the specifications table.
//
// To change a price, edit the number next to "price". To add an item, copy one of the blocks and
// change it - the page, the details popup and the shop tiles update by themselves. Photos live in
// frontend/images/switches, keycaps and accessories, and are written like "images/keycaps/my-set.jpg".
// Prices are in US dollars.
//
//   id          a short unique code (used by the cart)
//   kind        what the filter buttons group by (switches: linear/tactile, accessories: mat/mouse)
//   badge       the small label on the photo
//   subtitle    the one line under the name
//   specs       one "Label: value" per line, shown as a table in the details popup

export const SWITCHES = [
  {
    "id": "sw1",
    "name": "Akko Bittersweet",
    "price": 16,
    "image": "images/switches/akko-bittersweet.jpg",
    "kind": "tactile",
    "badge": "Tactile",
    "subtitle": "48 gf · 5-pin · Pack of 45",
    "description": "A tactile switch with a muted, thocky sound. It arrives factory lubed, so it feels smooth from the first keypress.",
    "specs": "Type: Tactile\nActuation force: 48 gf\nPins: 5-pin\nLubing: Factory lubed\nSound: Muted, thocky\nFits: MX-style sockets\nPack size: 45 switches"
  },
  {
    "id": "sw2",
    "name": "Akko Creamy Yellow U1",
    "price": 22,
    "image": "images/switches/akko-creamy-yellow-u1.jpg",
    "kind": "linear",
    "badge": "Linear",
    "subtitle": "45 gf · 5-pin · Pack of 100",
    "description": "A smooth, creamy linear switch that is factory lubed and works in hot-swappable boards. Sold in a big pack of 100.",
    "specs": "Type: Linear\nActuation force: 45 ±8 gf\nBottom-out force: 52 gf\nTravel: 2.0 mm to actuate, 3.6 mm total\nPins: 5-pin\nLubing: Factory lubed\nFits: MX-style sockets\nPack size: 100 switches"
  },
  {
    "id": "sw3",
    "name": "Akko Rosewood",
    "price": 17,
    "image": "images/switches/akko-rosewood.jpg",
    "kind": "linear",
    "badge": "Linear",
    "subtitle": "40 gf · 5-pin · Pack of 45",
    "description": "A light linear switch with a deep, low-pitched sound. Factory lubed and ready to use.",
    "specs": "Type: Linear\nActuation force: 40 gf\nPins: 5-pin\nLubing: Factory lubed\nSound: Deep, low-pitched\nFits: MX-style sockets\nPack size: 45 switches"
  },
  {
    "id": "sw4",
    "name": "Akko V3 Pro Lavender Purple",
    "price": 13,
    "image": "images/switches/akko-v3-pro-lavender-purple.jpg",
    "kind": "tactile",
    "badge": "Tactile",
    "subtitle": "40 gf · 5-pin · Pack of 45",
    "description": "A light tactile switch with a dustproof stem for a steadier feel. The 5-pin design fits hot-swap sockets.",
    "specs": "Type: Tactile\nActuation force: 40 ±5 gf\nTravel: 1.9 mm to actuate, 3.8 mm total\nPins: 5-pin\nStem: Dustproof\nLubing: Lubed rails\nFits: MX-style sockets\nPack size: 45 switches"
  }
];

export const KEYCAPS = [
  {
    "id": "kc1",
    "name": "Sorasaki Hina Keycap Set",
    "price": 29,
    "image": "images/keycaps/hina-blue.jpg",
    "kind": "set",
    "badge": "122 keys",
    "subtitle": "PBT · Dye-sublimation",
    "description": "A blue 122-key keycap set with Sorasaki Hina artwork. The art is printed into the PBT plastic by dye-sublimation.",
    "specs": "Keys: 122\nMaterial: PBT\nPrinting: Dye-sublimation\nColorway: Blue\nTheme: Sorasaki Hina"
  },
  {
    "id": "kc2",
    "name": "Rainy Froggy Day Keycap Set",
    "price": 39,
    "image": "images/keycaps/rainy-froggy-day.jpg",
    "kind": "set",
    "badge": "144 keys",
    "subtitle": "PBT · MOA profile",
    "description": "A calm green set by KiiBoom x Cosydiaries with a big 144-key kit, so it covers almost any layout.",
    "specs": "Keys: 144\nMaterial: PBT\nProfile: MOA\nLayouts: 60%, 65%, 75%, TKL, Full-size\nStandards: ANSI and ISO\nDesigner: KiiBoom x Cosydiaries"
  },
  {
    "id": "kc3",
    "name": "Blue Wave Keycap Set",
    "price": 29,
    "image": "images/keycaps/blue-wave.jpg",
    "kind": "set",
    "badge": "Keycap set",
    "subtitle": "Japanese wave design",
    "description": "A keyboard theme inspired by the great Japanese wave, in deep blue and white.",
    "specs": "Theme: Japanese wave\nColorway: Blue and white"
  },
  {
    "id": "kc4",
    "name": "Furina Keycap Set",
    "price": 27,
    "image": "images/keycaps/furina.jpg",
    "kind": "set",
    "badge": "122 keys",
    "subtitle": "PBT · Thermal sublimation",
    "description": "A light blue 122-key set with Furina de Fontaine artwork from Genshin Impact, printed by thermal sublimation.",
    "specs": "Keys: 122\nMaterial: PBT\nPrinting: Thermal sublimation\nColorway: Light blue\nTheme: Furina de Fontaine (Genshin Impact)"
  },
  {
    "id": "kc5",
    "name": "Golden Palm Language Keycap Set",
    "price": 36,
    "image": "images/keycaps/iso-language-set.jpg",
    "kind": "set",
    "badge": "143 keys",
    "subtitle": "PBT · Cherry profile",
    "description": "A big 143-key Cherry profile set with a 7U spacebar and an ISO Enter key, made in many languages.",
    "specs": "Keys: 143\nMaterial: PBT, dye-sublimated\nProfile: Cherry\nSpacebar: 7U\nEnter key: ISO\nLanguages: Arabic, German, Spanish, French, Korean, Japanese, Russian, English, more"
  },
  {
    "id": "kc6",
    "name": "Shorekeeper Keycap Set",
    "price": 29,
    "image": "images/keycaps/shorekeeper.jpg",
    "kind": "set",
    "badge": "122 keys",
    "subtitle": "PBT · 5-sided dye-sub",
    "description": "A blue 122-key set with Shorekeeper artwork from Wuthering Waves. All five sides of each key are printed, so the art wraps around the edges.",
    "specs": "Keys: 122\nMaterial: PBT\nPrinting: 5-sided dye-sublimation\nColorway: Blue\nTheme: Shorekeeper (Wuthering Waves)"
  },
  {
    "id": "kc7",
    "name": "Labrynth Keycap Set",
    "price": 31,
    "image": "images/keycaps/labrynth.jpg",
    "kind": "set",
    "badge": "122 keys",
    "subtitle": "PBT · Cherry profile",
    "description": "A 122-key Cherry profile set with Yu-Gi-Oh! Labrynth artwork and side-transparent keycaps. It also fits Made68 boards.",
    "specs": "Keys: 122\nMaterial: PBT\nProfile: Cherry\nSide legends: Side-transparent\nFits: Made68 / Mad68 keyboards\nTheme: Labrynth (Yu-Gi-Oh!)"
  }
];

export const ACCESSORIES = [
  {
    "id": "ac1",
    "name": "Sakura Cloud Desk Mat",
    "price": 14,
    "image": "images/accessories/sakura-cloud-deskmat.jpg",
    "kind": "mat",
    "badge": "Desk mat",
    "subtitle": "Large · White · Non-slip",
    "description": "A large white desk mat with cherry blossom ink art. It absorbs water, dries quickly and stays put on the desk.",
    "specs": "Type: Desk mat / mouse pad\nSize: Large\nColor: White\nSurface: Water absorbent, quick-dry\nBase: Non-slip"
  },
  {
    "id": "ac2",
    "name": "ATK Dragonfly A9 Air",
    "price": 79,
    "image": "images/accessories/atk-a9-air.jpg",
    "kind": "mouse",
    "badge": "Mouse",
    "subtitle": "47 g · Dual 8K · Wireless",
    "description": "An ultra-light wireless gaming mouse with dual 8K polling, made for fast and precise aiming.",
    "specs": "Weight: 47 ±3 g\nSensor: PAW3950 Ultra\nPolling rate: 8000 Hz, wired and wireless\nClick latency: 0.181 ms\nConnection: 2.4 GHz wireless or USB-C wired\nBattery: Up to 300 hours\nButtons: 5 programmable\nDPI: Up to 30,000"
  },
  {
    "id": "ac3",
    "name": "ATK Reverie Mouse Pad",
    "price": 19,
    "image": "images/accessories/atk-reverie-mousepad.jpg",
    "kind": "mat",
    "badge": "Mouse pad",
    "subtitle": "Soft · Poron base",
    "description": "A soft gaming mouse pad with black-and-white anime art and a non-slip Poron base.",
    "specs": "Type: Mouse pad\nSurface: Soft\nBase: Non-slip Poron\nDesign: Anime line art (Reverie)"
  },
  {
    "id": "ac4",
    "name": "ATK Phantom Ultimate",
    "price": 100,
    "image": "images/accessories/atk-phantom-ultimate.jpg",
    "kind": "mouse",
    "badge": "Mouse",
    "subtitle": "44 g · Carbon fiber · Dual 8K",
    "description": "A wireless gaming mouse with a hollow carbon fiber shell that weighs just 44 grams, with dual 8K polling.",
    "specs": "Weight: 44 ±3 g\nShell: Hollow carbon fiber composite\nSensor: PAW3955 Master\nPolling rate: 8000 Hz, wired and wireless\nClick latency: 0.174 ms\nConnection: 2.4 GHz wireless or USB-C wired\nSize: 119.7 x 62.5 x 37.3 mm\nBattery: 300 mAh (about 200 hours)"
  },
  {
    "id": "ac5",
    "name": "Hollow Knight Desk Mat",
    "price": 15,
    "image": "images/accessories/hollow-knight-deskmat.jpg",
    "kind": "mat",
    "badge": "Desk mat",
    "subtitle": "Large · Black and white",
    "description": "A large black-and-white Hollow Knight desk mat with a rubber base. It fits a keyboard and a mouse side by side.",
    "specs": "Type: Desk mat / mouse pad\nSize: Large\nColor: Black and white\nBase: Rubber\nTheme: Hollow Knight"
  },
  {
    "id": "ac6",
    "name": "GravaStar Mercury M1",
    "price": 89,
    "image": "images/accessories/gravastar-mercury-m1.jpg",
    "kind": "mouse",
    "badge": "Mouse",
    "subtitle": "Lavender Purple · Magnesium alloy",
    "description": "A lightweight wireless gaming mouse with a skeleton magnesium alloy frame, in the Lavender Purple special edition.",
    "specs": "Color: Lavender Purple special edition\nFrame: Magnesium alloy\nSensor: PAW3395\nDPI: Up to 26,000\nTracking speed: 650 IPS\nConnection: Wireless, 3 modes"
  },
  {
    "id": "ac7",
    "name": "Hollow Knight: Silksong Desk Mat",
    "price": 15,
    "image": "images/accessories/silksong-deskmat.jpg",
    "kind": "mat",
    "badge": "Desk mat",
    "subtitle": "Big · HD print",
    "description": "A big desk mat with a sharp HD print of Hornet from Hollow Knight: Silksong.",
    "specs": "Type: Desk mat / mouse pad\nSize: Big\nPrint: HD\nTheme: Hollow Knight: Silksong"
  },
  {
    "id": "ac8",
    "name": "Snorlax Desk Mat",
    "price": 13,
    "image": "images/accessories/snorlax-deskmat.jpg",
    "kind": "mat",
    "badge": "Desk mat",
    "subtitle": "Large · Blue water scene",
    "description": "A large desk mat with a sleepy Snorlax floating in a blue lake. Big enough for a keyboard and a mouse.",
    "specs": "Type: Desk mat / mouse pad\nSize: Large\nColor: Blue\nTheme: Snorlax (Pokemon)"
  }
];
