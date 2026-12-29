// How the discoveries and works of era-content.js look on screen. Pictures only: no rules
// read this file. A work borrows the picture of a building it resembles until it has its own,
// and a discovery has a small line drawing of its own, 24 by 24.
export const WORK_LOOKS=Object.freeze({stockyard:'granary',weavers:'mint',lanterns:'gardens',fairtown:'market',collegetown:'academy',watchtown:'monument',lenshouse:'observatory',cannery:'storehouse',telegraphhouse:'broadcast',landingfield:'railway',coldstore:'waterworks',partsexchange:'steelworks',weatherstation:'lighthouse',tidalworks:'harbor'});
export const ERA_GLYPHS=Object.freeze({
 herding:'<path d="M4 5c0 3 2 4 4 4m12-4c0 3-2 4-4 4M8 8h8v6a4 4 0 0 1-8 0zM10.5 14.5h.01M13.5 14.5h.01"/>',
 weaving:'<path d="M5 3v18M19 3v18M5 7h14M5 17h14M9 7v10M12 7v10M15 7v10M5 12h14"/>',
 specialties:'<path d="M12 3v18M12 5h6l2 2-2 2h-6M12 11H6l-2 2 2 2h6"/>',
 lenses:'<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5 20 20M7.5 9.5A2.6 2.6 0 0 1 10 7"/>',
 canning:'<ellipse cx="12" cy="6" rx="6" ry="2.4"/><path d="M6 6v12c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4V6M6 11c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4"/>',
 telegraph:'<path d="M12 3v18M6 7h12M8 11h8M2 10c2-.5 3.5-1.5 4-3M22 10c-2-.5-3.5-1.5-4-3"/>',
 parts:'<path d="m12 3 7.8 4.5v9L12 21l-7.8-4.5v-9z"/><circle cx="12" cy="12" r="3.6"/>',
 airmail:'<path d="M3 8h18v11H3zM3 8l9 7 9-7M7 4.5h10"/>',
 coldstores:'<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
 weather:'<path d="M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.4 1.5A3.3 3.3 0 0 1 17 15zM9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"/>',
 tides:'<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0"/>'
});

export const EXPANDED_WORK_ART=Object.freeze(['orchardnursery','claykiln','caravanserai','surveyoffice','watermill','schoolhouse','seedexchange','toolworks','tramdepot','substation','researchinstitute','naturepreserve']);
export const EXPANDED_TECH_ART=Object.freeze(['orchards','ceramic-firing','caravan-routes','surveying','water-mills','public-education','crop-rotation','machine-tools','urban-transit','power-distribution','computing','conservation']);
export function expandedWorkPicture(index){return index<0?'':'background-image:url(art/works-expansion-v135.webp);background-size:400% 300%;background-position:'+100*(index%4)/3+'% '+50*Math.floor(index/4)+'%'}
