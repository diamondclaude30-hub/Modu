# Shadow Realm – Teleport Helper
# Usage: /function shadow_realm:shadow_realm_tp

# Tell player they are entering the Shadow Realm
tellraw @s {"text":"[ Shadow Realm ]","color":"dark_purple","bold":true}
tellraw @s {"text":"  You have entered the Shadow Realm...","color":"purple"}

# Apply darkness effect on arrival
effect @s darkness 10 1 true

# Summon the Shadow Keeper boss near the player (offset +50 Y if in overworld)
execute as @s at @s run summon shadow_realm:shadow_keeper ~ ~50 ~

# Play a sound (using built-in sounds)
playsound minecraft:mob.creeper.primed @s ~ ~ ~ 1 0.5

# Give the player a compass-like item so they can return
give @s minecraft:compass 1
