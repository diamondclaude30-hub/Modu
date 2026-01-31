/**
 * Shadow Realm Mod – Entry Point
 *
 * Bootstraps all mod subsystems on world load.
 * Requires: @minecraft/server  (Bedrock Scripting API, 1.21+)
 *
 * Mod features:
 *   1. Portal System   – place obsidian on 3×3 dark oak to open a portal
 *   2. Shadow Realm    – vertical layer at +200 Y with the boss
 *   3. Crystal Boss    – Shadow Keeper: AoE pulse, enrage at 30 HP
 *   4. Crystal Pickup  – absorb crystals/gems for buffs
 *   5. Particle Effects – dust-particle rings, bursts, auras
 */

const { world } = require("@minecraft/server");
const { initPortalSystem, initReturnPortal } = require("./shadowRealm");
const { initBossSystem } = require("./crystalBoss");
const { initCrystalPickup } = require("./crystalPickup");

// ── Register all systems ──────────────────────────────────────────
initPortalSystem();   // block-place listener for portal detection
initReturnPortal();   // item-use listener for golden-apple return
initBossSystem();     // entity-die + periodic pulse/enrage
initCrystalPickup();  // inventory-change listener for crystals

// ── Log ───────────────────────────────────────────────────────────
world.sendMessage("§d[Shadow Realm] Mod loaded successfully.");
