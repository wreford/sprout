// Ordinary local production excludes strategic, exclusive and site-specific commitments.
export const ordinaryBuilding=p=>p?.type==='building'&&!p.worldWonder&&!p.nation&&!p.single&&!p.group&&!p.mountainPass;
