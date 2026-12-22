const homebrewCompendiumId = "fvtt-trazzm-homebrew-5e.trazzm-spells-2024";
const pack = game.packs.get(homebrewCompendiumId);
const itemId = "1GSuNMZuoOctQlrx";

if (pack.locked) {
    await pack.configure({ locked: false });
}

const item = await pack.getDocument(itemId);

if (item) {
    //await item.unsetFlag("boss-loot-assets-premium", );
    item.update({'flags.-=boss-loot-assets-premium':null})
}
else {
    ui.notifications.error(`Unable to find the item: ${itemId}`);
}
