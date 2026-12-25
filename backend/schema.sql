-- KeyCraft database: creates the database, the products table and the starter keyboards.
-- Safe to run more than once: running it again resets the 9 starter keyboards (ids 1-9) to their
-- original details and photos. Keyboards you added yourself (id 10 and up) are left alone.
--
-- WebStorm:   open this file, pick your MySQL data source in the toolbar at the top of the
--             editor (or right-click > Run), and run the whole file.
-- phpMyAdmin: Import tab > choose this file > Go.
--
-- Then set DB_DRIVER=mysql (and your MySQL user/password) in backend/.env - see .env.example.

CREATE DATABASE IF NOT EXISTS keycraft CHARACTER SET utf8mb4;
USE keycraft;
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  layout VARCHAR(10) NOT NULL,
  switch_type VARCHAR(10) NOT NULL,
  switch_label VARCHAR(60) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  image VARCHAR(255) NOT NULL DEFAULT '',
  description VARCHAR(300) NOT NULL DEFAULT '',
  specs TEXT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- If your table was created by an older version of this file, add the two new columns.
-- (Written so it works on both MySQL and MariaDB/XAMPP, and does nothing if they already exist.)
SET @has_description := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'products' AND column_name = 'description');
SET @sql := IF(@has_description = 0, 'ALTER TABLE products ADD COLUMN description VARCHAR(300) NOT NULL DEFAULT ''''', 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @has_specs := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'products' AND column_name = 'specs');
SET @sql := IF(@has_specs = 0, 'ALTER TABLE products ADD COLUMN specs TEXT NULL', 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Starter products: their photos are in frontend/images/. Prices are in US dollars.
INSERT INTO products (id, name, layout, switch_type, switch_label, price, image, description, specs) VALUES
  (1, 'Rainy75', '75%', 'linear', 'Linear — Coconut Latte', 100, 'images/rainy75.jpg', 'A compact 75% board in a CNC aluminum case. Gasket mount and layers of foam give it a soft, rain-like typing sound, and it connects by cable, 2.4 GHz or Bluetooth.', 'Layout: 75% (81 keys)\nCase: CNC aluminum\nMount: Gasket\nSwitches: Linear — Coconut Latte\nKeycaps: Double-shot PBT\nConnection: USB-C, 2.4 GHz, Bluetooth 5.0\nHot-swappable: Yes\nSoftware: QMK / VIA'),
  (2, 'Ajazz AK820 Pro', '75%', 'linear', 'Linear — Gift Switch', 59, 'images/ajazz-ak820-pro.jpg', 'A budget 75% board with a small color screen and a rotary knob. Tri-mode wireless, gasket mount and pre-lubed linear switches give you a lot of keyboard for the price.', 'Layout: 75% (81 keys + knob)\nScreen: 0.85" color display\nMount: Gasket\nSwitches: Linear — Gift Switch\nKeycaps: Double-shot PBT\nConnection: USB-C, 2.4 GHz, Bluetooth 5.1\nBattery: 4000 mAh\nHot-swappable: Yes'),
  (3, 'AULA F75', '75%', 'linear', 'Linear — Reaper (pre-lubed)', 69, 'images/aula-f75.jpg', 'A friendly all-round 75% board. Gasket mount, pre-lubed linear switches and three ways to connect make it easy to type on at home, at work or on the go.', 'Layout: 75% (about 80 keys)\nMount: Gasket\nSwitches: Linear — Reaper (pre-lubed)\nKeycaps: Double-shot PBT, Cherry profile\nConnection: USB-C, 2.4 GHz, Bluetooth 5.0\nBattery: 4000 mAh\nHot-swappable: Yes (3 and 5-pin)\nLighting: RGB'),
  (4, 'Cool68', '65%', 'linear', 'Linear — Magnetic (Hall Effect)', 69, 'images/cool68.jpg', 'A compact 65% gaming keyboard with magnetic Hall effect switches. Rapid Trigger and an 8000 Hz polling rate keep it fast, and the switches can be swapped without soldering.', 'Layout: 65% (68 keys)\nSwitches: Linear — Magnetic (Hall Effect)\nPolling rate: 8000 Hz\nRapid Trigger: Yes, adjustable actuation\nMount: Gasket\nConnection: USB-C wired\nHot-swappable: Yes\nLighting: Per-key RGB'),
  (5, 'GMK87', 'TKL', 'tactile', 'Tactile — Brown', 75, 'images/gmk87.jpg', 'A tenkeyless (80%) board with a small screen and a rotary knob. Gasket mount, tri-mode connection and VIA support make it easy to customize.', 'Layout: 80% TKL (85 keys + knob)\nScreen: Small customizable display\nMount: Gasket\nSwitches: Tactile — Brown\nConnection: USB-C, 2.4 GHz, Bluetooth\nBattery: 3000 mAh\nHot-swappable: Yes (3 and 5-pin)\nSoftware: VIA'),
  (6, 'Nut65', '65%', 'linear', 'Linear — Red', 89, 'images/nut65.jpg', 'A 65% aluminum board that is easy to take apart and customize. Gasket mount, five layers of foam and tri-mode wireless give it a deep, clean sound.', 'Layout: 65%\nCase: CNC aluminum\nMount: Gasket\nSwitches: Linear — Red\nConnection: USB-C, 2.4 GHz, Bluetooth 5.0\nHot-swappable: Yes\nLighting: RGB with a bottom light bar\nWeight: about 1.1 kg'),
  (7, 'TH108', 'Full', 'linear', 'Linear — Creamy Jade', 89, 'images/th108.jpg', 'A full-size board with a number pad, built for long typing sessions. Five layers of foam and a gasket mount give a soft, creamy sound, and the big battery lasts a long time.', 'Layout: Full-size (108 keys)\nMount: Gasket, 5 layers of foam\nSwitches: Linear — Creamy Jade (pre-lubed)\nKeycaps: Double-shot PBT, Cherry profile\nConnection: USB-C, 2.4 GHz, Bluetooth\nBattery: 8000 mAh\nHot-swappable: Yes\nLighting: Per-key RGB'),
  (8, 'Wooting 80HE', 'TKL', 'linear', 'Linear — Lekker (Hall Effect)', 199, 'images/wooting-80he.jpg', 'A fast, tenkeyless gaming board with analog Hall effect switches. Rapid Trigger, adjustable actuation and 8000 Hz polling give you very precise control.', 'Layout: 80% TKL\nSwitches: Linear — Lekker (Hall Effect)\nActuation: 0.1–4.0 mm, adjustable\nRapid Trigger: Yes\nPolling rate: 8000 Hz\nConnection: USB-C wired\nKeycaps: PBT\nLighting: Per-key RGB'),
  (9, '80% Classic', 'TKL', 'tactile', 'Tactile — Brown', 99, 'images/classic-80.jpg', 'A tenkeyless (80%) board in a calm cream-and-brown colorway with two brown accent keys. A simple, quiet-looking board for the desk.', 'Layout: 80% TKL (no number pad)\nCase: Cream\nKeycaps: Cream and brown colorway\nSwitches: Tactile — Brown')
ON DUPLICATE KEY UPDATE
  name = VALUES(name), layout = VALUES(layout), switch_type = VALUES(switch_type),
  switch_label = VALUES(switch_label), price = VALUES(price), image = VALUES(image),
  description = VALUES(description), specs = VALUES(specs);
