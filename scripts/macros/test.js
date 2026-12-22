const optionName = "Search Compendium";
const version = "14.6.0";
const homebrewCompendiumId = "fvtt-trazzm-homebrew-5e.trazzm-spells-2024";

try {
    let homebrewSpellsPack = game.packs.get(homebrewCompendiumId);
    if (!homebrewSpellsPack) {
        return ui.notifications.error(`${optionName}: ${version} - unable to load the homebrew compendium ${homebrewCompendiumId}`);
    }

    // find all documents that reference jb2a
    const findResults = homebrewSpellsPack.filter(i =>  i.id === homebrewSpellsPackIndex);

} catch (err) {
    console.error(`${optionName}: ${version}`, err);
}
