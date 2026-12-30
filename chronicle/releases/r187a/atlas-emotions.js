// Original character paintings. These are presentation-only reflections, never
// stored in a campaign or used to decide orders, rewards, or a unit's mood.
export const ATLAS_EMOTION_ART=Object.freeze({
 relief:Object.freeze({file:'atlas-emotion-relief-v183.webp',alt:'Atlas smiles over a cup in a quiet campfire.'}),
 weariness:Object.freeze({file:'atlas-emotion-weariness-v183.webp',alt:'Atlas sits under a stone arch, tired and deep in thought, as rain falls outside.'}),
 wonder:Object.freeze({file:'atlas-emotion-wonder-v183.webp',alt:'Atlas studies an ancient astronomical instrument with wonder.'}),
 'fierce-tears':Object.freeze({file:'atlas-emotion-fierce-tears-clean-v184.webp',alt:'Atlas looks toward the ruined city, grief and resolve on her face.'}),
 'scared-resilient':Object.freeze({file:'atlas-emotion-scared-resilient-clean-v184.webp',alt:'Atlas looks apprehensively toward a doorway in a dark, stormy ruin.'}),
 'playful-stoic':Object.freeze({file:'atlas-emotion-playful-stoic-v184.webp',alt:'Atlas looks wryly at a cat beside her papers in a candlelit archive.'})
});
export const emotionArt=kind=>ATLAS_EMOTION_ART[kind]?.file;
export const emotionPortrait=file=>Object.values(ATLAS_EMOTION_ART).find(p=>p.file===file)||null;
