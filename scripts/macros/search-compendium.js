const optionName = "Search Compendium";
const version = "14.6.0";
const homebrewCompendiumId = "fvtt-trazzm-homebrew-5e.trazzm-spells-2024";
const homebrewEquipment = "fvtt-trazzm-homebrew-5e.trazzm-items-2024";
const homebrewAutoActors = "fvtt-trazzm-homebrew-5e.trazzm-automation-actors-2024";
const homebrewAutoItems = "fvtt-trazzm-homebrew-5e.trazzm-automation-items-2024";
const homebrewBackgrounds = "fvtt-trazzm-homebrew-5e.trazzm-backgrounds-2024";
const homebrewClasses = "fvtt-trazzm-homebrew-5e.trazzm-classes-2024";
const homebrewFeats = "fvtt-trazzm-homebrew-5e.trazzm-feats-2024";
const homebrewMacros = "fvtt-trazzm-homebrew-5e.homebrew-macros";
const homebrewSpells = "fvtt-trazzm-homebrew-5e.trazzm-spells-2024";
const homebrewMonsters = "fvtt-trazzm-homebrew-5e.trazzm-monsters-2024";
const homebrewMonsterFeatures = "fvtt-trazzm-homebrew-5e.trazzm-monster-features-2024";
const homebrewRaces = "fvtt-trazzm-homebrew-5e.trazzm-races-2024";
const homebrewSubclasses = "fvtt-trazzm-homebrew-5e.trazzm-subclasses-2024";


try {
    //const searchPromise = await findJB2ADocuments(homebrewSpells);
    const searchPromise = await findOvertimeDocuments(homebrewSpells);
    const totalMatches = await Promise.all(searchPromise).then(counts => {
        return counts.reduce((acc, count) => acc + count, 0);
    });
    console.log(totalMatches);

} catch (err) {
    console.error(`${optionName}: ${version}`, err);
}

async function preloadCompendium(packKey) {
    const compendium = game.packs.get(packKey);
    if (!compendium) {
        ui.notifications.error(`Compendium pack not found: ${path}`);
        console.error(`Compendium pack not found: ${path}`);
        return;
    }

    // 1. Check if the documents are already fully loaded (size of contents vs size of index)
    if (compendium.contents.size === compendium.index.size) {
        return;
    }

    // 2. Iterate through the index and load each document
    let loadedCount = 0;
    await Promise.all(
        compendium.index.map(async (entry) => {
            const document = await compendium.getDocument(entry._id);
            if (document) { loadedCount++; }
        })
    );

    // 3. Confirm all documents are now in the 'contents' Map
    if (loadedCount !== compendium.index.size) {
        ui.notifications.error(`Preload incomplete. Loaded ${loadedCount} entries, expected ${compendium.index.size}.`);
    }

    return compendium;
}

async function findJB2ADocuments(packKey) {
    console.log(`Scanning for JB2A matches in ${packKey}`);
    const pack = await preloadCompendium(packKey);

    if (!pack) {
        ui.notifications.error(`Compendium pack not found: ${packKey}`);
        return [];
    }

    // 2. Filter for documents with a reference to JB2A
    const matches = pack.contents.filter(doc => {
        let content = JSON.stringify(doc.toJSON())
        return content.indexOf('jb2a') > -1;
    });

    // 3. Report results
    if (matches.length > 0) console.warn(`JB2A matches found in ${packKey}:`, matches);
    return matches.length;
}

async function findOvertimeDocuments(packKey) {
    console.log(`Scanning for MIDI overtime matches in ${packKey}`);
    const pack = await preloadCompendium(packKey);

    if (!pack) {
        ui.notifications.error(`Compendium pack not found: ${packKey}`);
        return [];
    }

    // 2. Filter for documents with a reference to MIDI overtime effects
    const matches = pack.contents.filter(doc => {
        let content = JSON.stringify(doc.toJSON()).toLowerCase();
        return content.indexOf('flags.midi-qol.overtime') > -1;
    });

    // 3. Report results
    if (matches.length > 0) console.warn(`Overtime matches found in ${packKey}:`, matches);
    return matches.length;
}
