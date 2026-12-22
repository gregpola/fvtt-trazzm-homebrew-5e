try {
    const sceneActorIds = new Set(canvas.tokens.placeables.map(t => t.actorId));

} catch (err) {
    console.error(`Delete Unused Actors`, err);
}



// Delete all actors not in a folder (back up first!)
const deleteIds = game.actors.filter(a => !a.folder).map(a => a.id);
await Actor.deleteDocuments(deleteIds);
ui.notifications.info("Actors deleted.");

// Delete all actors whose ID does NOT appear on the active scene
const sceneActorIds = new Set(canvas.tokens.placeables.map(t => t.actorId));
const deleteIds = game.actors.filter(a => !sceneActorIds.has(a.id)).map(a => a.id);
await Actor.deleteDocuments(deleteIds);
ui.notifications.info(`Deleted ${deleteIds.length} actors not on the active scene.`);