// Built-in keyboards.
// The page shows these (with their photos from the images folder) whenever it can't reach the KeyCraft
// server - for example when you open index.html with WebStorm's "Open in Browser" button - so the
// store is never empty. When the server IS running, its database is used instead.
//
// This is the same list as backend/data/products.json and backend/schema.sql. To change a built-in
// keyboard's price, layout, switch, photo or details, edit it here (and in those two files if you
// use the server). Photos go in frontend/images/ and are written as "images/your-file.jpg".

export const DEFAULT_PRODUCTS = [
  {
    "id": 1,
    "name": "Rainy75",
    "layout": "75%",
    "switchType": "linear",
    "switchLabel": "Linear — Coconut Latte",
    "price": 100,
    "image": "images/rainy75.jpg",
    "description": "A compact 75% board in a CNC aluminum case. Gasket mount and layers of foam give it a soft, rain-like typing sound, and it connects by cable, 2.4 GHz or Bluetooth.",
    "specs": "Layout: 75% (81 keys)\nCase: CNC aluminum\nMount: Gasket\nSwitches: Linear — Coconut Latte\nKeycaps: Double-shot PBT\nConnection: USB-C, 2.4 GHz, Bluetooth 5.0\nHot-swappable: Yes\nSoftware: QMK / VIA"
  },
  {
    "id": 2,
    "name": "Ajazz AK820 Pro",
    "layout": "75%",
    "switchType": "linear",
    "switchLabel": "Linear — Gift Switch",
    "price": 59,
    "image": "images/ajazz-ak820-pro.jpg",
    "description": "A budget 75% board with a small color screen and a rotary knob. Tri-mode wireless, gasket mount and pre-lubed linear switches give you a lot of keyboard for the price.",
    "specs": "Layout: 75% (81 keys + knob)\nScreen: 0.85\" color display\nMount: Gasket\nSwitches: Linear — Gift Switch\nKeycaps: Double-shot PBT\nConnection: USB-C, 2.4 GHz, Bluetooth 5.1\nBattery: 4000 mAh\nHot-swappable: Yes"
  },
  {
    "id": 3,
    "name": "AULA F75",
    "layout": "75%",
    "switchType": "linear",
    "switchLabel": "Linear — Reaper (pre-lubed)",
    "price": 69,
    "image": "images/aula-f75.jpg",
    "description": "A friendly all-round 75% board. Gasket mount, pre-lubed linear switches and three ways to connect make it easy to type on at home, at work or on the go.",
    "specs": "Layout: 75% (about 80 keys)\nMount: Gasket\nSwitches: Linear — Reaper (pre-lubed)\nKeycaps: Double-shot PBT, Cherry profile\nConnection: USB-C, 2.4 GHz, Bluetooth 5.0\nBattery: 4000 mAh\nHot-swappable: Yes (3 and 5-pin)\nLighting: RGB"
  },
  {
    "id": 4,
    "name": "Cool68",
    "layout": "65%",
    "switchType": "linear",
    "switchLabel": "Linear — Magnetic (Hall Effect)",
    "price": 69,
    "image": "images/cool68.jpg",
    "description": "A compact 65% gaming keyboard with magnetic Hall effect switches. Rapid Trigger and an 8000 Hz polling rate keep it fast, and the switches can be swapped without soldering.",
    "specs": "Layout: 65% (68 keys)\nSwitches: Linear — Magnetic (Hall Effect)\nPolling rate: 8000 Hz\nRapid Trigger: Yes, adjustable actuation\nMount: Gasket\nConnection: USB-C wired\nHot-swappable: Yes\nLighting: Per-key RGB"
  },
  {
    "id": 5,
    "name": "GMK87",
    "layout": "TKL",
    "switchType": "tactile",
    "switchLabel": "Tactile — Brown",
    "price": 75,
    "image": "images/gmk87.jpg",
    "description": "A tenkeyless (80%) board with a small screen and a rotary knob. Gasket mount, tri-mode connection and VIA support make it easy to customize.",
    "specs": "Layout: 80% TKL (85 keys + knob)\nScreen: Small customizable display\nMount: Gasket\nSwitches: Tactile — Brown\nConnection: USB-C, 2.4 GHz, Bluetooth\nBattery: 3000 mAh\nHot-swappable: Yes (3 and 5-pin)\nSoftware: VIA"
  },
  {
    "id": 6,
    "name": "Nut65",
    "layout": "65%",
    "switchType": "linear",
    "switchLabel": "Linear — Red",
    "price": 89,
    "image": "images/nut65.jpg",
    "description": "A 65% aluminum board that is easy to take apart and customize. Gasket mount, five layers of foam and tri-mode wireless give it a deep, clean sound.",
    "specs": "Layout: 65%\nCase: CNC aluminum\nMount: Gasket\nSwitches: Linear — Red\nConnection: USB-C, 2.4 GHz, Bluetooth 5.0\nHot-swappable: Yes\nLighting: RGB with a bottom light bar\nWeight: about 1.1 kg"
  },
  {
    "id": 7,
    "name": "TH108",
    "layout": "Full",
    "switchType": "linear",
    "switchLabel": "Linear — Creamy Jade",
    "price": 89,
    "image": "images/th108.jpg",
    "description": "A full-size board with a number pad, built for long typing sessions. Five layers of foam and a gasket mount give a soft, creamy sound, and the big battery lasts a long time.",
    "specs": "Layout: Full-size (108 keys)\nMount: Gasket, 5 layers of foam\nSwitches: Linear — Creamy Jade (pre-lubed)\nKeycaps: Double-shot PBT, Cherry profile\nConnection: USB-C, 2.4 GHz, Bluetooth\nBattery: 8000 mAh\nHot-swappable: Yes\nLighting: Per-key RGB"
  },
  {
    "id": 8,
    "name": "Wooting 80HE",
    "layout": "TKL",
    "switchType": "linear",
    "switchLabel": "Linear — Lekker (Hall Effect)",
    "price": 199,
    "image": "images/wooting-80he.jpg",
    "description": "A fast, tenkeyless gaming board with analog Hall effect switches. Rapid Trigger, adjustable actuation and 8000 Hz polling give you very precise control.",
    "specs": "Layout: 80% TKL\nSwitches: Linear — Lekker (Hall Effect)\nActuation: 0.1–4.0 mm, adjustable\nRapid Trigger: Yes\nPolling rate: 8000 Hz\nConnection: USB-C wired\nKeycaps: PBT\nLighting: Per-key RGB"
  },
  {
    "id": 9,
    "name": "80% Classic",
    "layout": "TKL",
    "switchType": "tactile",
    "switchLabel": "Tactile — Brown",
    "price": 99,
    "image": "images/classic-80.jpg",
    "description": "A tenkeyless (80%) board in a calm cream-and-brown colorway with two brown accent keys. A simple, quiet-looking board for the desk.",
    "specs": "Layout: 80% TKL (no number pad)\nCase: Cream\nKeycaps: Cream and brown colorway\nSwitches: Tactile — Brown"
  }
];
