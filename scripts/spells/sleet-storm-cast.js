/**
 *  Until the spell ends, sleet falls in a 40-foot-tall, 20-foot-radius Cylinder centered on a point you choose within
 *  range. The area is &Reference[heavilyobscured], and exposed flames in the area are doused.
 *
 *  Ground in the Cylinder is &Reference[difficultterrain]. When a creature enters the Cylinder for the first time on a
 *  turn or starts its turn there, it must succeed on a Dexterity saving throw or have the &Reference[prone] condition
 *  and lose &Reference[concentration].
 */
const optionName = "Sleet Storm";
const version = "14.5.0";

try {
    if (args[0].macroPass === "postActiveEffects") {
        // add the Heavily Obscured behavior to the region
        const theRegion = workflow.template;
        if (theRegion) {
            await game.trazzm.socket.executeAsGM("addHeavilyObscuredToRegion", theRegion, 20, '#b4a2a2', 'smokepatch');
        }
    }

} catch (err) {
    console.error(`${optionName}: ${version}`, err);
}
