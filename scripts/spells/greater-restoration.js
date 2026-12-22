/*
	You touch a creature and magically remove one of the following effects from it:

	* 1 Exhaustion level
	* The &Reference[Charmed] or &Reference[Petrified] condition
	* A curse, including the target’s Attunement to a cursed magic item
	* Any reduction to one of the target’s ability scores
	* Any reduction to the target’s Hit Point maximum
*/
const version = "14.6.0";
const optionName = "Greater Restoration";
const condition_list = new Set(["charmed", "petrified"]);

try {
	if (args[0].macroPass === "postActiveEffects") {
		for (let targetToken of workflow.targets) {
			let actorEffects = Array.from(targetToken.actor.allApplicableEffects());

			// check exhaustion
			const currentExhaustion = targetToken.actor.system.attributes.exhaustion ?? 0;

			// look for statuses that can be removed
			const eligibleStatuses = condition_list.intersection(targetToken.actor.statuses);

			// look for any cursed items
			// TODO look for attunement to a cursed item -- no good support in the system yet
			// item.system.attuned // boolean
			//let cursedEffects = actorEffects.filter(s => s.statuses.has("cursed"));

			// max HP reduction
			const hpMaxReductionEffects = actorEffects.filter(eff => eff.changes.find(change => change.key === 'system.attributes.hp.tempmax'
				&& Number.isInteger(change.value) && ((change.mode === CONST.ACTIVE_EFFECT_MODES.ADD && change.value < 0) || (change.type === 'subtract' && change.value > 0))));

			// Look for ability score reductions
			const strReductions = actorEffects.filter(eff => eff.changes.find(change => change.key === 'system.abilities.str.value'
				&& Number.isInteger(change.value) && ((change.mode === CONST.ACTIVE_EFFECT_MODES.ADD && change.value < 0) || (change.type === 'subtract' && change.value > 0))));
			const dexReductions = actorEffects.filter(eff => eff.changes.find(change => change.key === 'system.abilities.dex.value'
				&& Number.isInteger(change.value) && ((change.mode === CONST.ACTIVE_EFFECT_MODES.ADD && change.value < 0) || (change.type === 'subtract' && change.value > 0))));
			const conReductions = actorEffects.filter(eff => eff.changes.find(change => change.key === 'system.abilities.con.value'
				&& Number.isInteger(change.value) && ((change.mode === CONST.ACTIVE_EFFECT_MODES.ADD && change.value < 0) || (change.type === 'subtract' && change.value > 0))));
			const intReductions = actorEffects.filter(eff => eff.changes.find(change => change.key === 'system.abilities.int.value'
				&& Number.isInteger(change.value) && ((change.mode === CONST.ACTIVE_EFFECT_MODES.ADD && change.value < 0) || (change.type === 'subtract' && change.value > 0))));
			const wisReductions = actorEffects.filter(eff => eff.changes.find(change => change.key === 'system.abilities.wis.value'
				&& Number.isInteger(change.value) && ((change.mode === CONST.ACTIVE_EFFECT_MODES.ADD && change.value < 0) || (change.type === 'subtract' && change.value > 0))));
			const chaReductions = actorEffects.filter(eff => eff.changes.find(change => change.key === 'system.abilities.cha.value'
				&& Number.isInteger(change.value) && ((change.mode === CONST.ACTIVE_EFFECT_MODES.ADD && change.value < 0) || (change.type === 'subtract' && change.value > 0))));

			// Build the available options
			let target_list = [...eligibleStatuses].reduce((list, target) => list += `<option value="${target}">${target}</option>`, ``);

			if (currentExhaustion > 0) {
				target_list += `<option value="exhaustion">Reduce Exhaustion by 1 (currently: ${currentExhaustion})</option>`;
			}

			if (hpMaxReductionEffects.length > 0) {
				target_list += `<option value="maxhp">Remove maximum hit point reductions</option>`;
			}

			if (strReductions.length > 0) {
				target_list += `<option value="strength">Remove Strength reductions</option>`;
			}

			if (dexReductions.length > 0) {
				target_list += `<option value="dexterity">Remove Dexterity reductions</option>`;
			}

			if (conReductions.length > 0) {
				target_list += `<option value="constitution">Remove Constitution reductions</option>`;
			}

			if (intReductions.length > 0) {
				target_list += `<option value="intelligence">Remove Intelligence reductions</option>`;
			}

			if (wisReductions.length > 0) {
				target_list += `<option value="wisdom">Remove Wisdom reductions</option>`;
			}

			if (chaReductions.length > 0) {
				target_list += `<option value="charisma">Remove Charisma reductions</option>`;
			}

			target_list += `<option value="cursedItem">Remove Attunement to a cursed item (not automated)</option>`;


			let removedCondition = await foundry.applications.api.DialogV2.prompt({
				content: `<p>Which condition do you want to remove?</p><form><div class="form-group"><select id="condition">${target_list}</select></div></form>`,
				rejectClose: false,
				ok: {
					callback: (event, button, dialog) => {
						return button.form.elements.condition.value;
					}
				},
				window: {
					title: `${optionName}`
				},
				position: {
					width: 400
				}
			});

			if (removedCondition) {
				let removedEffects;

				if (removedCondition === "exhaustion") {
					await game.trazzm.socket.executeAsGM("updateDocument", targetToken.actor, {"system.attributes.exhaustion": currentExhaustion - 1});
				}
				else if (removedCondition === "maxhp") {
					removedEffects = hpMaxReductionEffects;
				}
				else if (removedCondition === "strength") {
					removedEffects = strReductions;
				}
				else if (removedCondition === "dexterity") {
					removedEffects = dexReductions;
				}
				else if (removedCondition === "constitution") {
					removedEffects = conReductions;
				}
				else if (removedCondition === "intelligence") {
					removedEffects = intReductions;
				}
				else if (removedCondition === "wisdom") {
					removedEffects = wisReductions;
				}
				else if (removedCondition === "charisma") {
					removedEffects = chaReductions;
				}
				else {
					removedEffects = actorEffects.filter(s => s.statuses.has(removedCondition));
				}

				// remove the effects that contribute the removed condition
				if (removedEffects) {
					const effectIdList = removedEffects.map(obj => obj.id);
					await MidiQOL.socket().executeAsGM("removeEffects", {actorUuid: targetToken.actor.uuid, effects: effectIdList});
				}

				let chatContent = `<div class="midi-qol-nobox"><div class="midi-qol-flex-container"><div>Cures ${removedCondition} from: </div><div class="midi-qol-target-npc midi-qol-target-name" id="${targetToken.id}"> ${targetToken.actor.name}</div><div><img src="${targetToken.document.texture.src}" width="30" height="30" style="border:0px" /></div></div></div>`;
				ChatMessage.create({
					content: chatContent,
					speaker: ChatMessage.getSpeaker({actor: actor})
				});
			}
		}
	}
	
} catch (err) {
    console.error(`${optionName}: ${version}`, err);
}
