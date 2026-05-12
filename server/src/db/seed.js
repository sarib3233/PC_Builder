const pool = require('./pool');
const fs = require('fs');
const path = require('path');

const components = [
  // CPUs
  { category: 'cpu', name: 'AMD Ryzen 9 7950X', brand: 'AMD', model: 'Ryzen 9 7950X', price: 549.99, performance_score: 95, power_draw: 170, specs: { cores: 16, threads: 32, base_clock: 4.5, boost_clock: 5.7, socket: 'AM5', tdp: 170, cache: '80MB' } },
  { category: 'cpu', name: 'AMD Ryzen 7 7700X', brand: 'AMD', model: 'Ryzen 7 7700X', price: 299.99, performance_score: 82, power_draw: 105, specs: { cores: 8, threads: 16, base_clock: 4.5, boost_clock: 5.4, socket: 'AM5', tdp: 105, cache: '40MB' } },
  { category: 'cpu', name: 'AMD Ryzen 5 7600X', brand: 'AMD', model: 'Ryzen 5 7600X', price: 199.99, performance_score: 72, power_draw: 105, specs: { cores: 6, threads: 12, base_clock: 4.7, boost_clock: 5.3, socket: 'AM5', tdp: 105, cache: '38MB' } },
  { category: 'cpu', name: 'Intel Core i9-14900K', brand: 'Intel', model: 'Core i9-14900K', price: 579.99, performance_score: 97, power_draw: 253, specs: { cores: 24, threads: 32, base_clock: 3.2, boost_clock: 6.0, socket: 'LGA1700', tdp: 253, cache: '36MB' } },
  { category: 'cpu', name: 'Intel Core i7-14700K', brand: 'Intel', model: 'Core i7-14700K', price: 399.99, performance_score: 88, power_draw: 253, specs: { cores: 20, threads: 28, base_clock: 3.4, boost_clock: 5.6, socket: 'LGA1700', tdp: 253, cache: '33MB' } },
  { category: 'cpu', name: 'Intel Core i5-14600K', brand: 'Intel', model: 'Core i5-14600K', price: 289.99, performance_score: 76, power_draw: 181, specs: { cores: 14, threads: 20, base_clock: 3.5, boost_clock: 5.3, socket: 'LGA1700', tdp: 181, cache: '24MB' } },
  { category: 'cpu', name: 'AMD Ryzen 5 5600X', brand: 'AMD', model: 'Ryzen 5 5600X', price: 149.99, performance_score: 62, power_draw: 65, specs: { cores: 6, threads: 12, base_clock: 3.7, boost_clock: 4.6, socket: 'AM4', tdp: 65, cache: '35MB' } },
  { category: 'cpu', name: 'Intel Core i3-13100F', brand: 'Intel', model: 'Core i3-13100F', price: 109.99, performance_score: 45, power_draw: 89, specs: { cores: 4, threads: 8, base_clock: 3.4, boost_clock: 4.5, socket: 'LGA1700', tdp: 89, cache: '12MB' } },

  // GPUs
  { category: 'gpu', name: 'NVIDIA RTX 4090', brand: 'NVIDIA', model: 'GeForce RTX 4090', price: 1599.99, performance_score: 99, power_draw: 450, specs: { vram: '24GB GDDR6X', cuda_cores: 16384, boost_clock: 2520, bus_width: '384-bit', ray_tracing: true, dlss: '3.0' } },
  { category: 'gpu', name: 'NVIDIA RTX 4080 Super', brand: 'NVIDIA', model: 'GeForce RTX 4080 Super', price: 999.99, performance_score: 90, power_draw: 320, specs: { vram: '16GB GDDR6X', cuda_cores: 10240, boost_clock: 2550, bus_width: '256-bit', ray_tracing: true, dlss: '3.0' } },
  { category: 'gpu', name: 'NVIDIA RTX 4070 Ti Super', brand: 'NVIDIA', model: 'GeForce RTX 4070 Ti Super', price: 799.99, performance_score: 84, power_draw: 285, specs: { vram: '16GB GDDR6X', cuda_cores: 8448, boost_clock: 2610, bus_width: '256-bit', ray_tracing: true, dlss: '3.0' } },
  { category: 'gpu', name: 'NVIDIA RTX 4070 Super', brand: 'NVIDIA', model: 'GeForce RTX 4070 Super', price: 599.99, performance_score: 78, power_draw: 220, specs: { vram: '12GB GDDR6X', cuda_cores: 7168, boost_clock: 2475, bus_width: '192-bit', ray_tracing: true, dlss: '3.0' } },
  { category: 'gpu', name: 'NVIDIA RTX 4060 Ti', brand: 'NVIDIA', model: 'GeForce RTX 4060 Ti', price: 399.99, performance_score: 65, power_draw: 160, specs: { vram: '8GB GDDR6', cuda_cores: 4352, boost_clock: 2535, bus_width: '128-bit', ray_tracing: true, dlss: '3.0' } },
  { category: 'gpu', name: 'NVIDIA RTX 4060', brand: 'NVIDIA', model: 'GeForce RTX 4060', price: 299.99, performance_score: 55, power_draw: 115, specs: { vram: '8GB GDDR6', cuda_cores: 3072, boost_clock: 2460, bus_width: '128-bit', ray_tracing: true, dlss: '3.0' } },
  { category: 'gpu', name: 'AMD RX 7900 XTX', brand: 'AMD', model: 'Radeon RX 7900 XTX', price: 949.99, performance_score: 88, power_draw: 355, specs: { vram: '24GB GDDR6', stream_processors: 6144, boost_clock: 2500, bus_width: '384-bit', ray_tracing: true } },
  { category: 'gpu', name: 'AMD RX 7800 XT', brand: 'AMD', model: 'Radeon RX 7800 XT', price: 499.99, performance_score: 72, power_draw: 263, specs: { vram: '16GB GDDR6', stream_processors: 3840, boost_clock: 2430, bus_width: '256-bit', ray_tracing: true } },

  // RAM
  { category: 'ram', name: 'Corsair Vengeance DDR5-6000 32GB', brand: 'Corsair', model: 'Vengeance DDR5-6000', price: 109.99, performance_score: 85, power_draw: 10, specs: { capacity: '32GB (2x16GB)', type: 'DDR5', speed: 6000, cas_latency: 30, voltage: 1.35 } },
  { category: 'ram', name: 'G.Skill Trident Z5 DDR5-6400 32GB', brand: 'G.Skill', model: 'Trident Z5 DDR5-6400', price: 134.99, performance_score: 90, power_draw: 10, specs: { capacity: '32GB (2x16GB)', type: 'DDR5', speed: 6400, cas_latency: 32, voltage: 1.40 } },
  { category: 'ram', name: 'Kingston Fury Beast DDR5-5600 32GB', brand: 'Kingston', model: 'Fury Beast DDR5-5600', price: 89.99, performance_score: 78, power_draw: 8, specs: { capacity: '32GB (2x16GB)', type: 'DDR5', speed: 5600, cas_latency: 36, voltage: 1.25 } },
  { category: 'ram', name: 'Corsair Vengeance DDR5-6000 64GB', brand: 'Corsair', model: 'Vengeance DDR5-6000 64GB', price: 209.99, performance_score: 88, power_draw: 15, specs: { capacity: '64GB (2x32GB)', type: 'DDR5', speed: 6000, cas_latency: 30, voltage: 1.35 } },
  { category: 'ram', name: 'Corsair Vengeance LPX DDR4-3200 16GB', brand: 'Corsair', model: 'Vengeance LPX DDR4-3200', price: 42.99, performance_score: 55, power_draw: 6, specs: { capacity: '16GB (2x8GB)', type: 'DDR4', speed: 3200, cas_latency: 16, voltage: 1.35 } },
  { category: 'ram', name: 'Corsair Vengeance LPX DDR4-3600 32GB', brand: 'Corsair', model: 'Vengeance LPX DDR4-3600', price: 72.99, performance_score: 65, power_draw: 8, specs: { capacity: '32GB (2x16GB)', type: 'DDR4', speed: 3600, cas_latency: 18, voltage: 1.35 } },

  // Storage
  { category: 'storage', name: 'Samsung 990 Pro 2TB', brand: 'Samsung', model: '990 Pro 2TB', price: 169.99, performance_score: 95, power_draw: 8, specs: { capacity: '2TB', type: 'NVMe SSD', interface: 'PCIe 4.0 x4', read_speed: 7450, write_speed: 6900, form_factor: 'M.2 2280' } },
  { category: 'storage', name: 'Samsung 990 Pro 1TB', brand: 'Samsung', model: '990 Pro 1TB', price: 109.99, performance_score: 95, power_draw: 8, specs: { capacity: '1TB', type: 'NVMe SSD', interface: 'PCIe 4.0 x4', read_speed: 7450, write_speed: 6900, form_factor: 'M.2 2280' } },
  { category: 'storage', name: 'WD Black SN850X 2TB', brand: 'Western Digital', model: 'Black SN850X 2TB', price: 149.99, performance_score: 92, power_draw: 7, specs: { capacity: '2TB', type: 'NVMe SSD', interface: 'PCIe 4.0 x4', read_speed: 7300, write_speed: 6600, form_factor: 'M.2 2280' } },
  { category: 'storage', name: 'WD Black SN850X 1TB', brand: 'Western Digital', model: 'Black SN850X 1TB', price: 79.99, performance_score: 92, power_draw: 7, specs: { capacity: '1TB', type: 'NVMe SSD', interface: 'PCIe 4.0 x4', read_speed: 7300, write_speed: 6600, form_factor: 'M.2 2280' } },
  { category: 'storage', name: 'Samsung 870 EVO 1TB', brand: 'Samsung', model: '870 EVO 1TB', price: 59.99, performance_score: 60, power_draw: 4, specs: { capacity: '1TB', type: 'SATA SSD', interface: 'SATA III', read_speed: 560, write_speed: 530, form_factor: '2.5"' } },
  { category: 'storage', name: 'Seagate Barracuda 2TB HDD', brand: 'Seagate', model: 'Barracuda 2TB', price: 49.99, performance_score: 25, power_draw: 8, specs: { capacity: '2TB', type: 'HDD', interface: 'SATA III', rpm: 7200, cache: '256MB', form_factor: '3.5"' } },

  // Motherboards
  { category: 'motherboard', name: 'ASUS ROG Strix X670E-E', brand: 'ASUS', model: 'ROG Strix X670E-E', price: 379.99, performance_score: 90, power_draw: 0, specs: { socket: 'AM5', chipset: 'X670E', form_factor: 'ATX', memory_type: 'DDR5', memory_slots: 4, max_memory: '128GB', m2_slots: 4, pcie_version: '5.0', wifi: true } },
  { category: 'motherboard', name: 'MSI MAG B650 Tomahawk WiFi', brand: 'MSI', model: 'MAG B650 Tomahawk WiFi', price: 219.99, performance_score: 78, power_draw: 0, specs: { socket: 'AM5', chipset: 'B650', form_factor: 'ATX', memory_type: 'DDR5', memory_slots: 4, max_memory: '128GB', m2_slots: 2, pcie_version: '4.0', wifi: true } },
  { category: 'motherboard', name: 'ASUS ROG Maximus Z790 Hero', brand: 'ASUS', model: 'ROG Maximus Z790 Hero', price: 599.99, performance_score: 95, power_draw: 0, specs: { socket: 'LGA1700', chipset: 'Z790', form_factor: 'ATX', memory_type: 'DDR5', memory_slots: 4, max_memory: '128GB', m2_slots: 5, pcie_version: '5.0', wifi: true } },
  { category: 'motherboard', name: 'MSI PRO Z790-A WiFi', brand: 'MSI', model: 'PRO Z790-A WiFi', price: 219.99, performance_score: 80, power_draw: 0, specs: { socket: 'LGA1700', chipset: 'Z790', form_factor: 'ATX', memory_type: 'DDR5', memory_slots: 4, max_memory: '128GB', m2_slots: 4, pcie_version: '5.0', wifi: true } },
  { category: 'motherboard', name: 'Gigabyte B650M DS3H', brand: 'Gigabyte', model: 'B650M DS3H', price: 119.99, performance_score: 60, power_draw: 0, specs: { socket: 'AM5', chipset: 'B650', form_factor: 'mATX', memory_type: 'DDR5', memory_slots: 2, max_memory: '64GB', m2_slots: 1, pcie_version: '4.0', wifi: false } },
  { category: 'motherboard', name: 'ASUS ROG Strix B550-F', brand: 'ASUS', model: 'ROG Strix B550-F', price: 159.99, performance_score: 70, power_draw: 0, specs: { socket: 'AM4', chipset: 'B550', form_factor: 'ATX', memory_type: 'DDR4', memory_slots: 4, max_memory: '128GB', m2_slots: 2, pcie_version: '4.0', wifi: true } },

  // PSUs
  { category: 'psu', name: 'Corsair RM1000x', brand: 'Corsair', model: 'RM1000x', price: 189.99, performance_score: 92, power_draw: 0, specs: { wattage: 1000, efficiency: '80+ Gold', modular: 'Full', fan_size: '135mm' } },
  { category: 'psu', name: 'Corsair RM850x', brand: 'Corsair', model: 'RM850x', price: 149.99, performance_score: 88, power_draw: 0, specs: { wattage: 850, efficiency: '80+ Gold', modular: 'Full', fan_size: '135mm' } },
  { category: 'psu', name: 'EVGA SuperNOVA 750 G7', brand: 'EVGA', model: 'SuperNOVA 750 G7', price: 109.99, performance_score: 82, power_draw: 0, specs: { wattage: 750, efficiency: '80+ Gold', modular: 'Full', fan_size: '135mm' } },
  { category: 'psu', name: 'Corsair RM650x', brand: 'Corsair', model: 'RM650x', price: 99.99, performance_score: 75, power_draw: 0, specs: { wattage: 650, efficiency: '80+ Gold', modular: 'Full', fan_size: '135mm' } },
  { category: 'psu', name: 'be quiet! Straight Power 12 1000W', brand: 'be quiet!', model: 'Straight Power 12 1000W', price: 209.99, performance_score: 95, power_draw: 0, specs: { wattage: 1000, efficiency: '80+ Platinum', modular: 'Full', fan_size: '135mm' } },
  { category: 'psu', name: 'Thermaltake Toughpower GF3 850W', brand: 'Thermaltake', model: 'Toughpower GF3 850W', price: 129.99, performance_score: 84, power_draw: 0, specs: { wattage: 850, efficiency: '80+ Gold', modular: 'Full', fan_size: '140mm' } },

  // Cases
  { category: 'case', name: 'Lian Li O11 Dynamic EVO', brand: 'Lian Li', model: 'O11 Dynamic EVO', price: 169.99, performance_score: 90, power_draw: 0, specs: { form_factor: 'Mid Tower', motherboard_support: 'E-ATX/ATX/mATX/ITX', drive_bays_3_5: 3, drive_bays_2_5: 6, fan_slots: 10, radiator_support: '360mm top/side/bottom', gpu_clearance: '420mm' } },
  { category: 'case', name: 'NZXT H7 Flow', brand: 'NZXT', model: 'H7 Flow', price: 129.99, performance_score: 85, power_draw: 0, specs: { form_factor: 'Mid Tower', motherboard_support: 'ATX/mATX/ITX', drive_bays_3_5: 2, drive_bays_2_5: 4, fan_slots: 10, radiator_support: '360mm top/front', gpu_clearance: '400mm' } },
  { category: 'case', name: 'Corsair 4000D Airflow', brand: 'Corsair', model: '4000D Airflow', price: 94.99, performance_score: 80, power_draw: 0, specs: { form_factor: 'Mid Tower', motherboard_support: 'ATX/mATX/ITX', drive_bays_3_5: 2, drive_bays_2_5: 2, fan_slots: 6, radiator_support: '360mm front', gpu_clearance: '360mm' } },
  { category: 'case', name: 'Fractal Design Torrent', brand: 'Fractal Design', model: 'Torrent', price: 189.99, performance_score: 92, power_draw: 0, specs: { form_factor: 'Mid Tower', motherboard_support: 'E-ATX/ATX/mATX/ITX', drive_bays_3_5: 4, drive_bays_2_5: 3, fan_slots: 9, radiator_support: '360mm bottom', gpu_clearance: '461mm' } },
  { category: 'case', name: 'Phanteks Eclipse G360A', brand: 'Phanteks', model: 'Eclipse G360A', price: 89.99, performance_score: 75, power_draw: 0, specs: { form_factor: 'Mid Tower', motherboard_support: 'ATX/mATX/ITX', drive_bays_3_5: 2, drive_bays_2_5: 3, fan_slots: 8, radiator_support: '360mm front', gpu_clearance: '380mm' } },

  // CPU Coolers
  { category: 'cooler', name: 'Noctua NH-D15', brand: 'Noctua', model: 'NH-D15', price: 109.99, performance_score: 90, power_draw: 5, specs: { type: 'Air', fan_size: '2x 140mm', height: '165mm', tdp_rating: 250, noise_level: '24.6 dBA' } },
  { category: 'cooler', name: 'Corsair iCUE H150i Elite LCD XT', brand: 'Corsair', model: 'iCUE H150i Elite LCD XT', price: 289.99, performance_score: 95, power_draw: 10, specs: { type: 'AIO Liquid 360mm', radiator_size: '360mm', fan_size: '3x 120mm', tdp_rating: 350, noise_level: '20-36 dBA', lcd_display: true } },
  { category: 'cooler', name: 'NZXT Kraken X63', brand: 'NZXT', model: 'Kraken X63', price: 149.99, performance_score: 88, power_draw: 8, specs: { type: 'AIO Liquid 280mm', radiator_size: '280mm', fan_size: '2x 140mm', tdp_rating: 300, noise_level: '21-36 dBA' } },
  { category: 'cooler', name: 'be quiet! Dark Rock Pro 4', brand: 'be quiet!', model: 'Dark Rock Pro 4', price: 89.99, performance_score: 87, power_draw: 5, specs: { type: 'Air', fan_size: '1x 135mm + 1x 120mm', height: '162.8mm', tdp_rating: 250, noise_level: '24.3 dBA' } },
  { category: 'cooler', name: 'Thermalright Peerless Assassin 120 SE', brand: 'Thermalright', model: 'Peerless Assassin 120 SE', price: 35.99, performance_score: 78, power_draw: 4, specs: { type: 'Air', fan_size: '2x 120mm', height: '155mm', tdp_rating: 200, noise_level: '25.6 dBA' } },
  { category: 'cooler', name: 'Arctic Liquid Freezer II 240', brand: 'Arctic', model: 'Liquid Freezer II 240', price: 84.99, performance_score: 85, power_draw: 7, specs: { type: 'AIO Liquid 240mm', radiator_size: '240mm', fan_size: '2x 120mm', tdp_rating: 280, noise_level: '22.5 dBA' } },
];

async function seed() {
  const client = await pool.connect();
  try {
    const schemaSQL = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await client.query(schemaSQL);
    console.log('Schema created.');

    const existing = await client.query('SELECT COUNT(*) FROM components');
    if (parseInt(existing.rows[0].count) > 0) {
      console.log('Components already seeded. Skipping.');
      return;
    }

    for (const comp of components) {
      await client.query(
        `INSERT INTO components (category, name, brand, model, specs, price, performance_score, power_draw)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [comp.category, comp.name, comp.brand, comp.model, JSON.stringify(comp.specs), comp.price, comp.performance_score, comp.power_draw]
      );
    }
    console.log(`Seeded ${components.length} components.`);
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
