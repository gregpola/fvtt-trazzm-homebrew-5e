/**
 *  A beam of crackling energy lances toward a creature within range, forming a sustained arc of lightning between you
 *  and the target. Make a ranged spell attack against it. On a hit, the target takes 2d12 Lightning damage.
 *
 *  On each of your subsequent turns, you can take a Bonus Action to deal 1d12 Lightning damage to the target
 *  automatically, even if the first attack missed.
 *
 *  The spell ends if the target is ever outside the spell’s range or if it has &Reference[totalcover] from you.
 */
const optionName = "Witch Bolt";
const version = "14.5.0";

try {
    if (args[0].macroPass === "preItemRoll") {
        // check for existing target
        let spellEffects = null;
        const spellTargets = new Set();
        const spellRange = rolledActivity.range.value;
        let attacker = token instanceof TokenDocument ? token.object : token;

        let existingConcentration = MidiQOL.getConcentrationEffect(actor, macroItem);
        if (existingConcentration) {
            spellEffects = existingConcentration.getDependents();
        }

        if (spellEffects) {
            spellEffects.forEach((effect) => {
                if (effect.target.isToken) {
                    let targetToken = effect.target.token;
                    let target = targetToken instanceof TokenDocument ? targetToken.object : targetToken;

                    // check cover
                    var okCover = true;
                    const sc = game.modules.get("simplecover5e")?.api;
                    if (sc) {
                        let coverOptions = {
                            attacker,
                            target,
                            scene: attacker.scene,
                            losCheck: false
                        };
                        if (macroActivity) coverOptions.activity = macroActivity;

                        let result = sc.getCover(coverOptions);
                        if (result && result.cover === "total") {
                            ui.notifications.error(`${optionName}: the target ${effect.target.name} has full cover from you`);
                            okCover = false;
                        }
                    }

                    // check range
                    var inRange = true;
                    var tokenDistance = MidiQOL.computeDistance(token, targetToken);
                    if (tokenDistance > spellRange) {
                        ui.notifications.error(`${optionName}: the target ${effect.target.name} is out of range`);
                        inRange = false;
                    }

                    if (okCover && inRange) {
                        spellTargets.add(targetToken);
                    }
                }
            });
        }

        if (spellTargets.size < 1) {
            ui.notifications.error(`${optionName}: ${version} - no active targets found. Removing Concentration.`);
            // drop concentration
            await MidiQOL.socket().executeAsGM('removeEffects', {
                'actorUuid': actor.uuid,
                'effects': [existingConcentration.id]
            });
            return false;
        }

        // update activity targets
        workflow.targets.clear();
        spellTargets.forEach(val => workflow.targets.add(val));
        await HomebrewHelpers.updateTargets(spellTargets);
        return true;
    }

} catch (err) {
    console.error(`${optionName}: ${version}`, err);
}
