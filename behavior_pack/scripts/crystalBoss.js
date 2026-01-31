/**
 * Shadow Realm – Crystal Boss (Shadow Keeper)
 *
 * Behaviours:
 *   • On death → drop loot via loot table, burst particles, message all nearby players.
 *   • Periodically (every 4 s) the boss casts "Shadow Pulse":
 *       – damages all players within 8 blocks for 6 damage.
 *       – pushes them back 3 blocks.
 *       – spawns shadow-dust particles.
 *   • When the boss reaches 30 HP or below it enters "enraged" mode:
 *       – attack damage increases (handled via /attribute).
 *       – red particle aura starts.
 *
 * Entity identifier: shadow_realm:shadow_keeper
 */

const { world, system } = require("@minecraft/server");
const { spawnBossAura, spawnBurst } = require("./particleManager");

const BOSS_ID = "shadow_realm:shadow_keeper";
const PULSE_RADIUS = 8;
const PULSE_DAMAGE = 6;
const ENRAGE_HP = 30;
const PULSE_INTERVAL_TICKS = 80; // 4 seconds

// Track enraged status per boss (by entity unique ID) to avoid re-applying
const enragedSet = new Set();

function initBossSystem() {
  // ─── On death ───
  world.afterEvents.entityDie.subscribe((event) => {
    const { entity } = event;
    if (entity.typeId !== BOSS_ID) return;

    const pos = entity.getPosition();
    const dim = entity.dimension;

    spawnBurst(dim, pos, "0.5 0.0 1.0", 60);

    // Notify nearby players
    const players = dim.getPlayers({ location: pos, maxDistance: 64 });
    players.forEach((p) => {
      p.sendMessage("§d§l[ Shadow Keeper Defeated! ]");
      p.sendMessage("§7The Shadow Realm trembles... Loot has dropped.");
    });

    // Clean up tracking
    enragedSet.delete(entity.id);
  });

  // ─── Periodic pulse + enrage check ───
  system.runInterval(() => {
    for (const dim of world.getDimensions()) {
      const bosses = dim.getEntities({ type: BOSS_ID });

      for (const boss of bosses) {
        if (!boss.isAlive) continue;

        shadowPulse(boss);
        checkEnrage(boss);
      }
    }
  }, PULSE_INTERVAL_TICKS);
}

/**
 * Shadow Pulse – AoE damage + knockback around the boss.
 */
function shadowPulse(boss) {
  const dim = boss.dimension;
  const pos = boss.getPosition();

  // Visual effect
  spawnBurst(dim, pos, "0.2 0.0 0.5", 20);

  // Damage nearby players
  const players = dim.getPlayers({ location: pos, maxDistance: PULSE_RADIUS });
  for (const player of players) {
    // Deal damage
    player.applyDamage(PULSE_DAMAGE);

    // Knockback: push player away from boss
    const pPos = player.getPosition();
    const dx = pPos.x - pos.x;
    const dz = pPos.z - pos.z;
    const dist = Math.sqrt(dx * dx + dz * dz) || 1;
    const pushX = (dx / dist) * 3;
    const pushZ = (dz / dist) * 3;

    player.teleport({
      x: pPos.x + pushX,
      y: pPos.y + 0.5,
      z: pPos.z + pushZ
    });

    player.sendMessage("§c§l⚡ Shadow Pulse hit you!");
  }
}

/**
 * If boss HP ≤ ENRAGE_HP and not yet enraged, enter enraged state.
 */
function checkEnrage(boss) {
  if (enragedSet.has(boss.id)) return;

  const health = boss.getComponent("minecraft:health");
  if (!health) return;

  if (health.currentValue <= ENRAGE_HP) {
    enragedSet.add(boss.id);

    // Boost attack via command (attribute override)
    const pos = boss.getPosition();
    boss.dimension.runCommand(
      `attribute @e[type=shadow_realm:shadow_keeper,x=${Math.round(pos.x)},y=${Math.round(pos.y)},z=${Math.round(pos.z)},dx=1,dy=1,dz=1] minecraft:attack.damage set 28`
    );

    // Start red aura
    spawnBossAura(boss); // purple-red aura

    // Notify
    const players = boss.dimension.getPlayers({ location: pos, maxDistance: 64 });
    players.forEach((p) => {
      p.sendMessage("§c§l⚠ The Shadow Keeper is ENRAGED! §r§c(HP ≤ ${ENRAGE_HP})");
      p.sendMessage("§8Its power has grown beyond measure...");
    });
  }
}

module.exports = { initBossSystem };
