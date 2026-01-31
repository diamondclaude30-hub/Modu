# Shadow Realm Mod — Minecraft Bedrock 1.21+

A behaviour + resource addon that adds a **dark alternate dimension**, a **boss fight**, and **power-crystal collectibles** to Minecraft Bedrock Edition.

---

## Features

| Feature | Description |
|---|---|
| **Shadow Portals** | Place an obsidian block on top of a 3×3 dark oak plank square to open a portal |
| **Shadow Realm** | A vertical layer at +200 Y simulates a separate dimension with perpetual darkness |
| **Shadow Keeper Boss** | 120 HP custom boss with AoE "Shadow Pulse" (every 4 s, 6 dmg + knockback). Enrages at 30 HP — attack jumps to 28 |
| **Loot Table** | Boss drops Shadow Crystals, Dark Gems, diamonds, elytra, totem of undying |
| **Crystal Buffs** | Shadow Crystal → Strength II + Speed I; Dark Gem → Regeneration II + Resistance I |
| **Particle Effects** | Rotating dust-particle rings on portals, auras on boss, burst effects on events |
| **Return Portal** | Eat a **Golden Apple** while in the Shadow Realm (Y > 190) to teleport back |

---

## How to Play

1. **Install** the behavior pack and resource pack (see below).
2. In-game, place a **3×3 grid of Dark Oak Planks** on flat ground.
3. Place an **Obsidian block** on top of the center plank.
4. The portal activates — you'll be teleported after 3 seconds.
5. **Defeat the Shadow Keeper** to earn loot and crystals.
6. **Eat a Golden Apple** to return to the Overworld.

---

## File Structure

```
Modu/
├── behavior_pack/
│   ├── manifest.json               ← Behavior pack metadata (Bedrock 1.21+)
│   ├── pack.json
│   ├── scripts/
│   │   ├── index.js                ← Entry point – boots all systems
│   │   ├── shadowRealm.js          ← Portal detection & teleport logic
│   │   ├── crystalBoss.js          ← Shadow Keeper AI (pulse, enrage, death)
│   │   ├── crystalPickup.js        ← Crystal/gem consumption & buff logic
│   │   └── particleManager.js      ← Shared particle-effect utilities
│   ├── entities/
│   │   └── shadow_keeper.json      ← Boss entity definition
│   ├── functions/
│   │   └── shadow_realm_tp.mcfunction  ← Manual /function teleport helper
│   └── loot_tables/
│       └── shadow_keeper_loot.json ← Boss loot pools
└── resource_pack/
    ├── manifest.json               ← Resource pack metadata
    └── pack.json
```

---

## Packaging as .mcpack / .mcaddon

Bedrock addons are just **ZIP files** with a renamed extension:

```bash
# Behavior pack
cd behavior_pack
zip -r ../shadow_realm_behavior.mcpack .

# Resource pack
cd ../resource_pack
zip -r ../shadow_realm_resource.mcpack .

# Combined addon (both packs in one zip)
cd ..
zip -r shadow_realm.mcaddon shadow_realm_behavior.mcpack shadow_realm_resource.mcpack
```

> **Note:** The `.mcaddon` format bundles both `.mcpack` files so a single install adds everything.

---

## Compatibility

- **Bedrock Edition 1.21+** (Windows 10/11, Xbox, PlayStation, Nintendo Switch, Pocket Edition / Mobile)
- Uses `@minecraft/server` Scripting API (no experimental flags required on 1.21+)
- No external dependencies

---

## License

MIT – use, modify, distribute freely.