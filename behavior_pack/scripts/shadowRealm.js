/**
 * Shadow Realm – Portal System
 *
 * When a player places an OBSIDIAN block adjacent to a 3×3 of DARK_OAK_PLANKS
 * on the ground, the mod auto-detects the portal frame and activates it.
 *
 * Activation:
 *   1. Player places obsidian on top of a 3×3 dark oak square.
 *   2. Script detects the pattern.
 *   3. Particle ring starts.
 *   4. Player is teleported +200 Y (simulated Shadow Realm layer).
 *   5. A Shadow Keeper boss is summoned near them.
 *
 * Return:
 *   Eating a Golden Apple while in the "shadow layer" (Y > 190) teleports back.
 */

const { world, system } = require("@minecraft/server");
const { spawnPortalRing, spawnBurst } = require("./particleManager");

const PORTAL_Y_OFFSET = 200; // vertical offset for "Shadow Realm"
const DARK_OAK = "minecraft:dark_oak_planks";
const OBSIDIAN = "minecraft:obsidian";
const RETURN_ITEM = "minecraft:golden_apple";
const COOLDOWN_MS = 5000; // 5 s cooldown per portal activation

// Track which players are in cooldown (prevent spam-teleport)
const cooldowns = new Map();

/**
 * Checks whether the 3×3 area beneath pos (exclusive of pos itself) is
 * all dark_oak_planks.
 */
function isPortalBase(dimension, pos) {
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      const block = dimension.getBlock({ x: pos.x + dx, y: pos.y - 1, z: pos.z + dz });
      if (!block || block.getType().identifier !== DARK_OAK) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Main listener – fires on every block placement.
 */
function initPortalSystem() {
  world.afterEvents.blockPlace.subscribe((event) => {
    const { player, block } = event;

    // Only trigger on obsidian placement
    if (block.getType().identifier !== OBSIDIAN) return;

    const pos = block.location;
    const dim = player.dimension;

    if (!isPortalBase(dim, pos)) return;

    // Cooldown check
    const now = Date.now();
    const lastActivation = cooldowns.get(player.name) || 0;
    if (now - lastActivation < COOLDOWN_MS) return;
    cooldowns.set(player.name, now);

    // ─── Portal activated! ───
    activatePortal(player, dim, pos);
  });
}

async function activatePortal(player, dimension, portalPos) {
  // Visual burst on activation
  spawnBurst(dimension, { x: portalPos.x, y: portalPos.y + 1, z: portalPos.z });

  // Start particle ring (auto-stops after 60 ticks = 3 seconds)
  spawnPortalRing(dimension, { x: portalPos.x, y: portalPos.y + 0.5, z: portalPos.z }, 2.5, 12, 60);

  // Message
  player.sendMessage("§d§l[ Shadow Realm Portal Activated ]");
  player.sendMessage("§7You will be transported in 3 seconds...");

  // Wait 3 seconds then teleport
  await new Promise((resolve) => system.schedule(resolve, 60)); // 60 ticks = 3 s

  // Safety: player may have died or disconnected
  if (!player.isAlive) return;

  const targetY = portalPos.y + PORTAL_Y_OFFSET;
  player.teleport({ x: portalPos.x, y: targetY, z: portalPos.z });

  // Apply darkness for atmosphere
  dimension.runCommand(
    `effect @s darkness 8 1 true`
  );

  player.sendMessage("§8§oYou stand in the Shadow Realm...");
  player.sendMessage("§7Find and defeat the Shadow Keeper!");
  player.sendMessage("§6§lTip:§r§6 Eat a §fGolden Apple§6 to return.");

  // Summon boss near player after a short delay
  await new Promise((resolve) => system.schedule(resolve, 30)); // 1.5 s
  const bossPos = player.getPosition();
  dimension.runCommand(
    `summon shadow_realm:shadow_keeper ${Math.round(bossPos.x + 10)} ${Math.round(bossPos.y)} ${Math.round(bossPos.z + 10)}`
  );

  player.sendMessage("§c⚠ A Shadow Keeper has appeared!");
}

/**
 * Return portal – eating golden apple while Y > 190
 */
function initReturnPortal() {
  world.afterEvents.itemUse.subscribe((event) => {
    const { player, item } = event;
    if (item.typeId !== RETURN_ITEM) return;

    const pos = player.getPosition();
    if (pos.y < 190) return; // not in shadow layer

    // Teleport back down
    player.teleport({ x: pos.x, y: pos.y - PORTAL_Y_OFFSET, z: pos.z });

    spawnBurst(player.dimension, pos, "0.8 0.6 0.2", 30);
    player.sendMessage("§a§l[ Returned to the Overworld ]");
    player.sendMessage("§7You escaped the Shadow Realm.");
  });
}

module.exports = { initPortalSystem, initReturnPortal };
