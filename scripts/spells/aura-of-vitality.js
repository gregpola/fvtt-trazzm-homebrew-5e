/**
 *  An aura radiates from you in a 30-foot Emanation for the duration. When you create the aura and at the start of each
 *  of your turns while it persists, you can restore 2d6 Hit Points to one creature in it.
 */
const optionName = "Aura of Vitality";
const version = "14.5.0";
const inAuraEffectName = "In Aura of Vitality";
const healActivityName = "Start of Turn Heal";

try {
    if (args[0] === "on" || (args[0] === "each" && lastArgValue.turn === 'startTurn')) {
        // get all possible heal targets
        const potentialTargets = [];
        for (const token of canvas.tokens.placeables) {
            var auraEffect = await HomebrewEffects.findEffectBySourceActor(token.actor, inAuraEffectName, actor);
            if (auraEffect) {
                var currentHP = token.actor.system.attributes.hp.value;
                var maxHP = token.actor.system.attributes.hp.max;

                if (currentHP < maxHP) {
                    potentialTargets.push(token);
                }
            }
        }
        console.log(potentialTargets);

        const activity = macroItem.system.activities.getName(healActivityName);
        if ((potentialTargets.length > 0) && activity) {
            const healTarget = await HomebrewHelpers.pickTarget(potentialTargets, `${optionName} - select the target to heal:`)
            if (healTarget) {
                const targetUuids = [healTarget.document.uuid];
                await MidiQOL.completeActivityUse(activity, { midiOptions: { targetUuids } });
            }
        }
    }

} catch (err) {
    console.error(`${optionName}: ${version}`, err);
}
