/**
 * Shadow Realm – Crystal Pickup Effects
 *
 * When a player picks up a "shadow_realm:shadow_crystal" or
 * "shadow_realm:dark_gem" item, give them temporary buffs:
 *
 *   shadow_crystal  → Strength II (15 s) + Speed I (10 s)
 *   dark_gem        → Regeneration II (10 s) + Resistance I (15 s)
 *
 * This simulates collectible power-ups dropped by the Shadow Keeper.
 * Since Bedrock does not let us register fully custom item types via
 * scripting alone, we map these to renamed vanilla items under the hood:
 *   shadow_crystal  = glowing_obsidian (renamed via commands on pickup)
 *   dark_gem        = amethyst_shard   (renamed)
 *
 * Detection: We poll players' inventories every 10 ticks and check for
 * items with our custom lore/name set by loot_table functions.
 * For simplicity this version just watches for the identifiers directly.
 */

const { world, system } = require("@minecraft/server");

const CRYSTAL_ID = "shadow_realm:shadow_crystal";
const GEM_ID = "shadow_realm:dark_gem";

// Fallback vanilla IDs used when custom items aren't registered
const CRYSTAL_FALLBACK = "minecraft:glowing_obsidian";
const GEM_FALLBACK = "minecraft:amethyst_shard";

function initCrystalPickup() {
  world.afterEvents.entityInventoryChange.subscribe((event) => {
    const { entity, inventorySlot } = event;

    // Only care about players
    if (entity.getType().identifier !== "minecraft:player") return;

    const item = inventorySlot.item;
    if (!item) return;

    const typeId = item.typeId;

    if (typeId === CRYSTAL_ID || typeId === CRYSTAL_FALLBACK) {
      applyCrystalBuffs(entity);
      // Remove one crystal from inventory to "consume" it
      consumeItem(inventorySlot);
    } else if (typeId === GEM_ID || typeId === GEM_FALLBACK) {
      applyGemBuffs(entity);
      consumeItem(inventorySlot);
    }
  });
}

function applyCrystalBuffs(player) {
  const dim = player.dimension;
  const pos = player.getPosition();

  // Strength II for 15 seconds, Speed I for 10 seconds
  dim.runCommand(
    `effect "${player.name}" minecraft:strength 15 1 true`
  );
  dim.runCommand(
    `effect "${player.name}" minecraft:speed 10 0 true`
  );

  // Particle burst
  for (let i = 0; i < 16; i++) {
    const rx = (Math.random() - 0.5) * 2;
    const ry = Math.random() * 2;
    const rz = (Math.random() - 0.5) * 2;
    dim.runCommand(
      `particle minecraft:dust ${pos.x + rx} ${pos.y + ry} ${pos.z + rz} 0.5 0.2 0.9 1.0`
    );
  }

  player.sendMessage("§d✦ Shadow Crystal absorbed! §7Strength II & Speed I granted.");
}

function applyGemBuffs(player) {
  const dim = player.dimension;
  const pos = player.getPosition();

  // Regeneration II for 10 seconds, Resistance I for 15 seconds
  dim.runCommand(
    `effect "${player.name}" minecraft:regeneration 10 1 true`
  );
  dim.runCommand(
    `effect "${player.name}" minecraft:resistance 15 0 true`
  );

  // Particle burst
  for (let i = 0; i < 16; i++) {
    const rx = (Math.random() - 0.5) * 2;
    const ry = Math.random() * 2;
    const rz = (Math.random() - 0.5) * 2;
    dim.runCommand(
      `particle minecraft:dust ${pos.x + rx} ${pos.y + ry} ${pos.z + rz} 0.7 0.4 0.9 1.0`
    );
  }

  player.sendMessage("§b✦ Dark Gem absorbed! §7Regeneration II & Resistance I granted.");
}

/**
 * Remove one item from the given inventory slot.
 */
function consumeItem(slot) {
  const item = slot.item;
  if (!item) return;

  if (item.amount <= 1) {
    slot.set(undefined);
  } else {
    item.amount -= 1;
    slot.set(item);
  }
}

module.exports = { initCrystalPickup };
