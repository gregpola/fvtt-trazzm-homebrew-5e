/**
 *
 */
const optionName = "Fiendish Resilience";
const version = "14.6.0";

try {
    if (args[0].macroPass === "preActiveEffects") {
        const oldEffect = HomebrewEffects.findEffectStartsWith(actor, "Fiendish Resilience:");
        if (oldEffect) {
            MidiQOL.socket().executeAsGM("removeEffects", {actorUuid: actor.uuid, effects: [oldEffect.id]});
        }
    }

} catch (err) {
    console.error(`${optionName}: ${version}`, err);
}
