/**
 *  Your thoughts can’t be read by telepathy or other means unless you allow it. You also have Resistance to Psychic
 *  damage, and whenever a creature deals Psychic damage to you, that creature takes the same amount of damage that you take.
 */
const optionName = "Thought Shield";
const version = "14.5.0";

try {
    if (args[0].tag === "TargetOnUse" && args[0].macroPass === "isDamaged") {
        if (workflow.damageDetail.filter(i=>i.type === 'psychic').length) {
            const damageTotal = workflow.damageItem.totalDamage;
            if (damageTotal > 0) {
                const sourceActor = rolledActivity.actor;
                if (sourceActor) {
                    const sourceToken = await MidiQOL.tokenForActor(sourceActor);
                    await MidiQOL.applyTokenDamage(
                        [{ damage: damageTotal, type: 'psychic' }],
                        'psychic',
                        new Set([sourceToken]),
                        macroItem,
                        new Set(),
                        {flavor: optionName}
                    );
                }
            }
        }
    }

} catch (err) {
    console.error(`${optionName}: ${version}`, err);
}
