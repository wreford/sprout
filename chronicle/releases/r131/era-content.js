// Era content: discoveries and the works they open. Data only, no rules and no imports.
// A work's `gives` lists what it adds to a city: [yield, base, each, count, most], which
// `works-yield` in game.sp turns into a number. The counts are read in era-works.js.
//   nation  once per civilization, and every city gets what it gives
//   group   a city can hold only one work of that group
//   single  once per civilization, for the city that holds it
//   people  the city must have grown this far first
//   once    what finishing it does, one time
// A discovery may need a second one (`also`). `spark` is what inspires it, and how many.
export const ERA_TECHS=Object.freeze([
 {id:'herding',era:'foundations',name:'Herding',desc:'Stockyards make open land beside a city worth keeping',tier:2,req:'irrigation',icon:'♉',category:'growth',spark:['open',4,'Hold four stretches of open land beside a city','Open land for the herds was found']},
 {id:'weaving',era:'foundations',name:'Weaving',desc:'Unlock weavers’ halls and the Night of Lanterns',tier:2,req:'pottery',icon:'▦',category:'commerce',spark:['lands',3,'Hold a city where three kinds of land meet','A city where three kinds of land meet was founded']},
 {id:'specialties',era:'classical',name:'Town callings',desc:'A grown city can choose what it is known for: a fair, a college or a watch',tier:3,req:'currency',also:'writing',icon:'§',category:'commerce',spark:['cities',3,'Found a third city','A third city was founded']},
 {id:'lenses',era:'renaissance',name:'Lens grinding',desc:'High places look further: unlock the lens house',tier:5,req:'mathematics',also:'metallurgy',icon:'◎',category:'science',spark:['heights',3,'Hold a city beside three hills or mountains','A city beside three heights was founded']},
 {id:'canning',era:'industrial',name:'Canning',desc:'Grain and fish keep all year: unlock canneries',tier:8,req:'steam',also:'medicine',icon:'▥',category:'growth',spark:['larder',2,'Hold a city beside two deposits of grain or fish','A city beside two deposits of food was founded']},
 {id:'telegraph',era:'industrial',name:'Telegraph lines',desc:'Linked cities learn together: unlock telegraph houses',tier:9,req:'electricity',also:'printing',icon:'⌁',category:'science',spark:['links',2,'Link one city to two others by road or sea','One city was linked to two others']},
 {id:'parts',era:'industrial',name:'Standard parts',desc:'Every bolt fits every machine: unlock the parts exchange',tier:18,req:'machinery',also:'steel',icon:'⚙',category:'industry',spark:['shops',3,'Build workshops in three cities','Workshops stood in three cities']},
 {id:'airmail',era:'modern',name:'Air mail',desc:'Mail reaches cities that no road does: unlock landing fields',tier:12,req:'radio',also:'steel',icon:'✉',category:'science',spark:['treaties',3,'Hold three treaties at once','Three treaties were in force']},
 {id:'coldstores',era:'modern',name:'Cold storage',desc:'Large cities eat well: unlock cold stores',tier:13,req:'canning',also:'electricity',icon:'❄',category:'growth',spark:['people',9,'Grow a city to population 9','A city reached population 9']},
 {id:'weather',era:'modern',name:'Weather science',desc:'Farmers hear of the storm first: unlock weather stations',tier:34,req:'radio',also:'astronomy',icon:'☂',category:'commerce',spark:['farms',4,'Hold a city beside four farms','Four farms stood beside one city']},
 {id:'tides',era:'modern',name:'Tidal power',desc:'The sea turns the wheels: unlock tidal works',tier:46,req:'electricity',also:'navigation',icon:'≋',category:'industry',spark:['shore',3,'Hold a city beside three stretches of water','A city beside three stretches of water was founded']}
].map(Object.freeze));
export const ERA_WORKS=Object.freeze(Object.fromEntries(Object.entries({
 stockyard:{name:'Stockyard',cost:20,type:'building',icon:'♉',req:'herding',category:'growth',desc:'+1 food for each stretch of dry land beside the city left unimproved, up to +3',gives:[['food',0,1,'open',3]]},
 weavers:{name:'Weavers’ Hall',cost:26,type:'building',icon:'▦',req:'weaving',category:'commerce',desc:'+1 gold for each kind of land beside the city, up to +4',gives:[['gold',0,1,'lands',4]]},
 lanterns:{name:'Night of Lanterns',cost:44,type:'building',nation:true,icon:'✺',req:'weaving',category:'commerce',desc:'A festival, held once in your nation. +12 cohesion when it opens, and +1 gold in every city while you are at peace',gives:[['gold',0,1,'peace',1]],once:{cohesion:12}},
 fairtown:{name:'Fair Town',cost:40,type:'building',group:'specialty',people:4,icon:'◉',req:'specialties',buildingReq:'market',category:'commerce',desc:'One calling per city, from population 4. +2 gold for each active treaty, up to +8',gives:[['gold',0,2,'treaties',4]]},
 collegetown:{name:'College Town',cost:40,type:'building',group:'specialty',people:4,icon:'△',req:'specialties',buildingReq:'library',category:'science',desc:'One calling per city, from population 4. +1 science for each library, academy, printing house or lens house here, and +1 for each other world visited, up to +4',gives:[['science',0,1,'learning',4],['science',0,1,'worlds',4]]},
 watchtown:{name:'Watch Town',cost:40,type:'building',group:'specialty',people:4,icon:'▲',req:'specialties',buildingReq:'workshop',category:'industry',desc:'One calling per city, from population 4. +4 production while one of your soldiers stands in the city',gives:[['prod',0,4,'guard',1]]},
 lenshouse:{name:'Lens House',cost:46,type:'building',icon:'◎',req:'lenses',category:'science',desc:'+1 science, and +1 more for each hill or mountain beside the city, up to +4',gives:[['science',1,1,'heights',4]]},
 cannery:{name:'Cannery',cost:58,type:'building',icon:'▥',req:'canning',category:'growth',desc:'+2 food and +1 gold for each deposit of grain or fish beside the city, up to three',gives:[['food',0,2,'larder',3],['gold',0,1,'larder',3]]},
 telegraphhouse:{name:'Telegraph House',cost:70,type:'building',icon:'⌁',req:'telegraph',category:'science',desc:'+1 science for each city linked to this one by road or sea, up to +5',gives:[['science',0,1,'links',5]]},
 landingfield:{name:'Landing Field',cost:88,type:'building',icon:'✉',req:'airmail',category:'science',desc:'+5 science and +5 gold in a city that no road or sea route links to another',gives:[['science',0,5,'remote',1],['gold',0,5,'remote',1]]},
 coldstore:{name:'Cold Store',cost:92,type:'building',icon:'❄',req:'coldstores',category:'growth',desc:'+1 food and +1 production for every three people in the city, up to +4',gives:[['food',0,1,'tables',4],['prod',0,1,'tables',4]]},
 partsexchange:{name:'Parts Exchange',cost:78,type:'building',icon:'⚙',req:'parts',category:'industry',single:true,desc:'One in your nation. +2 production in its city for each city linked to it by road or sea, up to +10',gives:[['prod',0,2,'links',5]]},
 weatherstation:{name:'Weather Station',cost:104,type:'building',icon:'☂',req:'weather',category:'commerce',desc:'+2 gold for each farm beside the city, up to +8',gives:[['gold',0,2,'farms',4]]},
 tidalworks:{name:'Tidal Works',cost:114,type:'building',icon:'≋',req:'tides',category:'industry',desc:'+2 production for each stretch of water beside the city, up to +8',gives:[['prod',0,2,'shore',4]]}
}).map(([k,v])=>[k,Object.freeze(v)])));
