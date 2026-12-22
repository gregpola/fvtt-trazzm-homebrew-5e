const condition_list = new Set(["charmed", "cursed", "petrified"]);

for (let targetToken of canvas.tokens.controlled) {
    let actorEffects = Array.from(targetToken.actor.allApplicableEffects());

    const currentExhaustion = targetToken.actor.system.attributes.exhaustion ?? 0;
    const eligibleStatuses = condition_list.intersection(targetToken.actor.statuses);
    //let cursedEffects = actorEffects.filter(s => s.statuses.has("cursed"));

    const hpMaxReductionEffects = actorEffects.filter(eff => eff.changes.find(change => change.key === 'system.attributes.hp.tempmax'
        && Number.isInteger(change.value) && ((change.mode === CONST.ACTIVE_EFFECT_MODES.ADD && change.value < 0) || (change.type === 'subtract' && change.value > 0))));

    const conReductions = actorEffects.filter(eff => eff.changes.find(change => change.key === 'system.abilities.con.value'
        && Number.isInteger(change.value) && ((change.mode === CONST.ACTIVE_EFFECT_MODES.ADD && change.value < 0) || (change.type === 'subtract' && change.value > 0))));

    let target_list = [...eligibleStatuses].reduce((list, target) => list += `<option value="${target}">${target}</option>`, ``);
    console.log(target_list);
}
