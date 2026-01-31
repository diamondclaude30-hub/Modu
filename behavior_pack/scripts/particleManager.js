/**
 * Shadow Realm – Particle Manager
 * Spawns visual particle effects around portals and bosses
 * using the Bedrock Scripting API (@minecraft/server).
 */

const { system, world } = require("@minecraft/server");

/**
 * Spawns a ring of dust particles around a given location every tick.
 * Call once – registers its own recurring subscription.
 *
 * @param {import("@minecraft/server").Dimension} dimension
 * @param {import("@minecraft/server").Vector3} center
 * @param {number} radius    – ring radius in blocks
 * @param {number} count     – particles per frame
 * @param {number} lifeTicks – how many ticks to keep emitting (0 = forever)
 * @returns {{ stop: () => void }}
 */
function spawnPortalRing(dimension, center, radius = 2.5, count = 12, lifeTicks = 0) {
  let ticksElapsed = 0;
  const sub = system.runInterval(() => {
    ticksElapsed++;
    if (lifeTicks > 0 && ticksElapsed > lifeTicks) {
      sub.dispose();
      return;
    }

    const angle = (ticksElapsed * 0.25) % (2 * Math.PI); // slow rotation

    for (let i = 0; i < count; i++) {
      const offset = (2 * Math.PI * i) / count + angle;
      const x = center.x + radius * Math.cos(offset);
      const z = center.z + radius * Math.sin(offset);
      // Slight y-wave
      const y = center.y + 0.6 * Math.sin(ticksElapsed * 0.15 + i);

      // Use /particle command – works universally on Bedrock 1.21+
      dimension.runCommand(
        `particle minecraft:dust ${x} ${y} ${z} 0.3 0.0 0.7 1.2`
      );
    }
  }, 1); // every tick

  return { stop: () => sub.dispose() };
}

/**
 * Continuous purple-glow aura around an entity (boss aura).
 */
function spawnBossAura(entity) {
  const sub = system.runInterval(() => {
    if (!entity.isAlive) {
      sub.dispose();
      return;
    }
    const loc = entity.getPosition();
    const dim = entity.dimension;

    for (let i = 0; i < 8; i++) {
      const angle = (Date.now() * 0.005 + i) % (2 * Math.PI);
      const x = loc.x + 1.0 * Math.cos(angle);
      const z = loc.z + 1.0 * Math.sin(angle);
      const y = loc.y + 1.0 + 0.4 * Math.sin(Date.now() * 0.01 + i);

      dim.runCommand(
        `particle minecraft:dust ${x} ${y} ${z} 0.6 0.0 0.9 1.5`
      );
    }
  }, 1);

  return { stop: () => sub.dispose() };
}

/**
 * Brief explosion-style burst (used when portal is activated or boss dies).
 */
function spawnBurst(dimension, pos, color = "0.4 0.0 0.8", count = 40) {
  system.run(() => {
    for (let i = 0; i < count; i++) {
      const rx = (Math.random() - 0.5) * 5;
      const ry = Math.random() * 3;
      const rz = (Math.random() - 0.5) * 5;
      dimension.runCommand(
        `particle minecraft:dust ${pos.x + rx} ${pos.y + ry} ${pos.z + rz} ${color} 2.0`
      );
    }
  });
}

module.exports = { spawnPortalRing, spawnBossAura, spawnBurst };
