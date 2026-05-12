function analyzePerformance(components) {
  const result = {
    overallScore: 0,
    gamingScore: 0,
    productivityScore: 0,
    streamingScore: 0,
    totalPowerDraw: 0,
    bottlenecks: [],
    recommendations: [],
    estimatedFps: {},
  };

  const cpu = components.cpu;
  const gpu = components.gpu;
  const ram = components.ram;
  const storage = components.storage;
  const psu = components.psu;

  if (!cpu || !gpu) {
    return { ...result, bottlenecks: [{ component: 'system', severity: 'critical', message: 'CPU and GPU are required for performance analysis' }] };
  }

  const cpuScore = cpu.performance_score || 0;
  const gpuScore = gpu.performance_score || 0;
  const ramScore = ram ? ram.performance_score : 50;
  const storageScore = storage ? storage.performance_score : 50;

  result.gamingScore = Math.round(gpuScore * 0.6 + cpuScore * 0.25 + ramScore * 0.1 + storageScore * 0.05);
  result.productivityScore = Math.round(cpuScore * 0.45 + ramScore * 0.25 + gpuScore * 0.15 + storageScore * 0.15);
  result.streamingScore = Math.round(cpuScore * 0.40 + gpuScore * 0.30 + ramScore * 0.20 + storageScore * 0.10);
  result.overallScore = Math.round((result.gamingScore + result.productivityScore + result.streamingScore) / 3);

  let totalPower = 0;
  for (const comp of Object.values(components)) {
    if (comp && comp.power_draw) totalPower += comp.power_draw;
  }
  result.totalPowerDraw = totalPower;

  // CPU-GPU bottleneck analysis
  const cpuGpuDelta = Math.abs(cpuScore - gpuScore);
  if (cpuGpuDelta > 25) {
    if (cpuScore < gpuScore) {
      result.bottlenecks.push({
        component: 'cpu',
        severity: cpuGpuDelta > 40 ? 'high' : 'medium',
        message: `CPU is significantly weaker than GPU (${cpuGpuDelta} point gap). The CPU will limit GPU performance in CPU-bound scenarios.`,
        suggestion: 'Consider upgrading to a higher-tier CPU to match your GPU.',
      });
    } else {
      result.bottlenecks.push({
        component: 'gpu',
        severity: cpuGpuDelta > 40 ? 'high' : 'medium',
        message: `GPU is significantly weaker than CPU (${cpuGpuDelta} point gap). The GPU will limit performance in gaming and rendering tasks.`,
        suggestion: 'Consider upgrading to a higher-tier GPU to match your CPU.',
      });
    }
  }

  // RAM bottleneck
  if (ram) {
    const ramSpecs = ram.specs || {};
    if (ramSpecs.type === 'DDR4' && cpu.specs && cpu.specs.socket === 'AM5') {
      result.bottlenecks.push({
        component: 'ram',
        severity: 'high',
        message: 'DDR4 RAM is incompatible with AM5 socket CPUs which require DDR5.',
        suggestion: 'Switch to DDR5 memory.',
      });
    }
    if (ramSpecs.type === 'DDR5' && cpu.specs && cpu.specs.socket === 'AM4') {
      result.bottlenecks.push({
        component: 'ram',
        severity: 'high',
        message: 'DDR5 RAM is incompatible with AM4 socket CPUs which use DDR4.',
        suggestion: 'Switch to DDR4 memory.',
      });
    }
    const capacityNum = parseInt(String(ramSpecs.capacity));
    if (capacityNum && capacityNum < 16) {
      result.bottlenecks.push({
        component: 'ram',
        severity: 'medium',
        message: 'Less than 16GB of RAM may limit multitasking and modern game performance.',
        suggestion: 'Upgrade to at least 16GB of RAM.',
      });
    }
  }

  // PSU bottleneck
  if (psu) {
    const psuWattage = psu.specs ? psu.specs.wattage : 0;
    const recommendedPsu = totalPower * 1.25;
    if (psuWattage < totalPower) {
      result.bottlenecks.push({
        component: 'psu',
        severity: 'critical',
        message: `PSU wattage (${psuWattage}W) is below total system power draw (${totalPower}W). System may shut down under load.`,
        suggestion: `Upgrade to at least a ${Math.ceil(recommendedPsu / 50) * 50}W power supply.`,
      });
    } else if (psuWattage < recommendedPsu) {
      result.bottlenecks.push({
        component: 'psu',
        severity: 'low',
        message: `PSU wattage (${psuWattage}W) provides limited headroom above system draw (${totalPower}W). Recommended: ${Math.ceil(recommendedPsu / 50) * 50}W.`,
        suggestion: 'Consider a higher wattage PSU for stability and future upgrades.',
      });
    }
  }

  // Storage performance note
  if (storage && storage.specs) {
    if (storage.specs.type === 'HDD') {
      result.bottlenecks.push({
        component: 'storage',
        severity: 'medium',
        message: 'HDD as primary storage will cause slow boot times and application loading.',
        suggestion: 'Add an NVMe or SATA SSD as your primary drive.',
      });
    }
  }

  // Motherboard socket compatibility
  const motherboard = components.motherboard;
  if (motherboard && cpu) {
    const mbSocket = motherboard.specs ? motherboard.specs.socket : null;
    const cpuSocket = cpu.specs ? cpu.specs.socket : null;
    if (mbSocket && cpuSocket && mbSocket !== cpuSocket) {
      result.bottlenecks.push({
        component: 'motherboard',
        severity: 'critical',
        message: `CPU socket (${cpuSocket}) is incompatible with motherboard socket (${mbSocket}).`,
        suggestion: 'Select a motherboard with a matching CPU socket.',
      });
    }

    if (motherboard.specs && ram && ram.specs) {
      if (motherboard.specs.memory_type !== ram.specs.type) {
        result.bottlenecks.push({
          component: 'motherboard',
          severity: 'critical',
          message: `Motherboard supports ${motherboard.specs.memory_type} but selected RAM is ${ram.specs.type}.`,
          suggestion: `Select ${motherboard.specs.memory_type} memory.`,
        });
      }
    }
  }

  // Estimated FPS at 1080p, 1440p, 4K (rough estimates based on scores)
  const baseFps1080 = 30 + gpuScore * 1.8 + cpuScore * 0.4;
  const baseFps1440 = 20 + gpuScore * 1.4 + cpuScore * 0.2;
  const baseFps4k = 10 + gpuScore * 0.95 + cpuScore * 0.1;

  result.estimatedFps = {
    '1080p': {
      'Competitive (e.g. CS2, Valorant)': Math.round(baseFps1080 * 1.6),
      'AAA Medium (e.g. Cyberpunk, Hogwarts)': Math.round(baseFps1080 * 0.85),
      'AAA Ultra': Math.round(baseFps1080 * 0.55),
    },
    '1440p': {
      'Competitive (e.g. CS2, Valorant)': Math.round(baseFps1440 * 1.6),
      'AAA Medium (e.g. Cyberpunk, Hogwarts)': Math.round(baseFps1440 * 0.85),
      'AAA Ultra': Math.round(baseFps1440 * 0.55),
    },
    '4K': {
      'Competitive (e.g. CS2, Valorant)': Math.round(baseFps4k * 1.6),
      'AAA Medium (e.g. Cyberpunk, Hogwarts)': Math.round(baseFps4k * 0.85),
      'AAA Ultra': Math.round(baseFps4k * 0.55),
    },
  };

  // Recommendations
  if (result.bottlenecks.length === 0) {
    result.recommendations.push('This is a well-balanced build with no significant bottlenecks.');
  }
  if (result.gamingScore >= 85) {
    result.recommendations.push('Excellent gaming performance — this build can handle 4K gaming and ray tracing.');
  } else if (result.gamingScore >= 70) {
    result.recommendations.push('Great for 1440p gaming. 4K gaming is possible at reduced settings.');
  } else if (result.gamingScore >= 55) {
    result.recommendations.push('Suitable for 1080p gaming at high settings.');
  } else {
    result.recommendations.push('Entry-level build. Best suited for 1080p gaming at medium settings.');
  }

  return result;
}

module.exports = { analyzePerformance };
