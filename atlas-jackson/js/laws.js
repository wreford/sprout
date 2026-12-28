// Atlas Jackson data, part 4: agendas, laws, beliefs, stewards, vows, promotions and reasons for war.
// All of them speak the language of js/ways.js: what a city has around it, what a nation has seen, and what just happened.
(function (AJ) {
  'use strict';
  const D = AJ.D, f = AJ.fx;
  const each = (y, n, c, cap) => ({ k: 'ny', y, n, c, cap }), on = (e, y, n, o) => Object.assign({ k: 'on', e, y, n }, o), cy = (y, n, o) => f.cy(y, n, o), per = (y, n, p) => f.cy(y, n, { per: p }), is = (y, n, i) => f.cy(y, n, { if: i }), cb = (n, o) => f.cb(n, o);

  // ---- agendas ---- what a leader watches in others. The second one is picked at random and hidden at first
  D.agenda = {
    camps: { n: 'Clean Shores', t: 'Likes nations that clear raider camps. Dislikes those who leave it to others.' },
    roads: { n: 'A Road Is a Promise', t: 'Likes nations with many roads. Dislikes nations nobody can reach.' },
    open: { n: 'Let It Run', t: 'Likes nations that leave land unworked. Dislikes nations that build on every tile.' },
    mend: { n: 'Fix It', t: 'Likes nations that keep things in repair. Dislikes ruins and wrecked fields.' },
    modest: { n: 'Keep It Small', t: 'Likes nations of small cities. Dislikes nations of giant ones.' },
    finish: { n: 'Finish It', t: 'Likes cities with every district they can hold. Dislikes half built ones.' },
    lamps: { n: 'Many Lamps', t: 'Likes cities where several religions live. Dislikes nations with only one.' },
    working: { n: 'Show Your Working', t: 'Likes nations that find many sparks. Dislikes nations that find few.' },
    quietb: { n: 'Quiet Borders', t: 'Likes nations with no troops near its land. Dislikes camps at the fence.' },
    walls: { n: 'Something on the Wall', t: 'Likes nations with many masterworks. Dislikes bare rooms.' },
    room: { n: 'Room to Breathe', t: 'Likes cities with rooms to spare. Dislikes crowded ones.' },
    scars: { n: 'Scars', t: 'Likes armies that have seen service. Dislikes green ones.' },
    h_steady: { n: 'Steady Hand', t: 'Likes nations that keep the same laws for a long time.', h: 1 },
    h_grudge: { n: 'Hears Everything', t: 'Dislikes nations that others blame for something.', h: 1 },
    h_been: { n: 'Been There', t: 'Likes nations that have found many landmarks.', h: 1 },
    h_home: { n: 'Spend It', t: 'Likes nations that keep little gold in store. Dislikes hoarders.', h: 1 },
    h_cat: { n: 'Cat Person', t: 'Likes whichever nation the cat lives in.', h: 1 },
    h_finders: { n: 'Finders Keepers', t: 'Dislikes nations that opened more survey caches.', h: 1 },
    h_far: { n: 'Long Table', t: 'Likes nations that have met many others.', h: 1 }
  };
  Object.entries({ orrin: 'camps', kharsa: 'roads', veldmark: 'open', auldern: 'mend', merrowen: 'modest', tzarun: 'finish', sethari: 'lamps', halcyra: 'working', tarnhold: 'quietb', bellcourt: 'walls', vorga: 'scars' }).forEach(([n, a]) => { if (D.nation[n]) D.nation[n].agenda = a; }); for (const n in D.nation) if (!D.agenda[D.nation[n].agenda]) D.nation[n].agenda = 'room';

  // ---- laws ----  id, name, whose law, the idea that allows it, the idea that ends it, effects, words where the effects cannot say it
  const P = D.policy = {}; const pol = (id, n, s, civic, ob, fxs, t) => { P[id] = { id, n, s, civic, ob, fx: fxs, t }; };
  // the group that asks for the law comes third. Only a nation with that group at its table can hold it
  pol('g_bread', 'Bread for Scouts', 'voice', 'fireside', 'voyages', [on('cache', 'gold', 15), on('mark', 'cul', 12)]);
  pol('g_perch', 'High Ground', 'spear', 'watch', 'flags', [cb(4, { is: 'high' })]);
  pol('g_shore', 'Shore Watch', 'spear', 'songs', 'monopoly', [cb(5, { is: 'shore' })]);
  pol('g_pans', 'Loud Pans', 'house', 'bounds', 'coffee', [on('camp', 'gold', 20), on('camp', 'fav', 2)]);
  pol('g_road', 'Road Guard', 'spear', 'bounds', null, [cb(4, { is: 'road' })]);
  pol('g_patrol', 'Long Patrols', 'spear', 'oath', null, [cb(4, { is: 'alone' })]);
  pol('g_wall', 'Every Hand on the Wall', 'house', 'oath', null, [f.flag('bodies')], 'A city fights at +1 for every two people in it, up to +8');
  pol('g_fund', 'The Widows\' Fund', 'house', 'swords', null, [on('lost', 'gold', 12), on('lost', 'cul', 4)]);
  pol('g_camp', 'Camp Kitchens', 'house', 'swords', 'iron', [per('food', 1, 'gar')]);
  pol('g_escort', 'Her Escort', 'spear', 'charters', null, [cb(6, { is: 'hero' }), f.mv(1, { is: 'hero' })]);
  pol('g_fresh', 'Fresh Legs', 'spear', 'crowned', null, [cb(5, { is: 'fresh' })]);
  pol('g_spades', 'Spades in Every Pack', 'spear', 'crowned', null, [f.flag('digfast')], 'Troops that stop are fully dug in at once');
  pol('g_coats', 'Borrowed Coats', 'spear', 'voyages', null, [f.flag('abroadfree')], 'Units outside your own land cost no upkeep');
  pol('g_wounded', 'Carry the Wounded', 'spear', 'flags', null, [f.mv(2, { is: 'hurt' }), f.flag('walkheal')], '+2 movement at half health or less, and hurt units heal even on turns they moved');
  pol('g_backs', 'Backs to the Wall', 'spear', 'callup', null, [f.cb(3, { c: 'wars', cap: 3 })]);
  pol('g_wait', 'Let Them Come', 'spear', 'iron', null, [cb(5, { foe: 'moved' }), cb(2, { is: 'rested' })]);
  pol('g_known', 'Known Country', 'spear', 'planned', null, [cb(5, { is: 'mark' })]);
  pol('g_eyes', 'Eyes Above', 'spear', 'airlift', null, [f.cb(2, { cl: ['fighter', 'bomber', 'navranged', 'carrier'], c: 'sats', cap: 4 }), f.cb(3, { cl: ['fighter', 'bomber'] })]);
  pol('g_officers', 'Exchange Officers', 'voice', 'listening', null, [f.cb(2, { c: 'friends', cap: 3 })]);
  pol('g_colours', 'Old Colours', 'spear', 'flags', null, [f.flag('veterans')], '+1 strength for each level a unit has gained');
  pol('w_porch', 'Home Fires', 'house', 'fireside', 'charters', [is('food', 2, 'small')]);
  pol('w_kinds', 'Work Parties', 'maker', 'fireside', 'strikes', [per('prod', 1, 'kinds')]);
  pol('w_hands', 'Many Hands', 'maker', 'shared', 'monopoly', [on('imp', 'prod', 7)]);
  pol('w_ridge', 'Ridgeways', 'trade', 'rule', null, [per('gold', 2, 'road')]);
  pol('w_ground', 'New Ground', 'house', 'bounds', 'ballots', [on('found', 'prod', 14), on('found', 'gold', 14)]);
  pol('w_again', 'Pattern Books', 'maker', 'archives', null, [f.pp('again', 18)]);
  pol('w_first', 'Show Pieces', 'maker', 'archives', 'headlines', [f.pp('first', 22)]);
  pol('w_woods', 'Common Woods', 'faith', 'creeds', null, [per('food', 1, 'wild'), per('gold', 1, 'wild')]);
  pol('w_fence', 'Boundary Fees', 'trade', 'oath', null, [per('gold', 2, 'edge')]);
  pol('w_family', 'Old Families', 'house', 'charters', null, [per('gold', 2, 'age')]);
  pol('w_lodgers', 'Lodgers', 'house', 'charters', null, [per('gold', 2, 'room')]);
  pol('w_routes', 'Inns on the Way', 'trade', 'fairs', null, [per('cul', 1, 'routes'), per('food', 1, 'routes')]);
  pol('w_walks', 'Sunday Walks', 'stage', 'scholars', null, [per('cul', 1, 'scen')]);
  pol('w_school', 'Village Schools', 'book', 'scholars', null, [is('sci', 5, 'far'), is('sci', 2, 'small')]);
  pol('w_boards', 'Settlement Boards', 'house', 'voyages', null, [is('prod', 6, 'young'), is('food', 3, 'young')]);
  pol('w_quay', 'Salt Rights', 'trade', 'voyages', null, [per('food', 1, 'sea'), per('gold', 1, 'sea')]);
  pol('w_stores', 'Deep Stores', 'trade', 'monopoly', null, [each('gold', 6, 'stores', 6)]);
  pol('w_haul', 'The Long Haul', 'trade', 'monopoly', null, [f.tr('any', 'gold', 2, { len: 1 })]);
  pol('w_charts', 'Printed Charts', 'book', 'coffee', null, [each('sci', 1, 'chart', 20)]);
  pol('w_marks', 'Landmark Tours', 'stage', 'coffee', null, [each('gold', 6, 'marks', 8), each('cul', 5, 'marks', 8)]);
  pol('w_goods', 'Goods by Road', 'trade', 'timetables', null, [per('prod', 2, 'road')]);
  pol('w_same', 'Same Again Next Year', 'maker', 'timetables', null, [f.cp('prod', 3, { per: 'settled' })]);
  pol('w_scenic', 'Seaside Trains', 'stage', 'grand', null, [per('gold', 3, 'scen')]);
  pol('w_nosoldiers', 'No Soldiers Here', 'faith', 'ballots', null, [f.am(1, { if: 'quiet' }), is('gold', 4, 'quiet')]);
  pol('w_finish', 'Finish What You Start', 'maker', 'headlines', null, [f.pp('half', 25)]);
  pol('w_chest', 'War Chest', 'spear', 'iron', null, [on('win', 'gold', 10), per('prod', 1, 'gar')]);
  pol('w_thirds', 'Three to a Bench', 'house', 'planned', null, [per('prod', 1, 'pop3')]);
  pol('w_strangers', 'Market Strangers', 'trade', 'credit', null, [each('gold', 6, 'guests', 8), each('sci', 3, 'partners', 5)]);
  pol('w_post', 'Post Orders', 'trade', 'exchange', null, [is('gold', 15, 'nomarket')]);
  pol('w_lights', 'Lights All Night', 'maker', 'tv', null, [is('sci', 4, 'powered'), is('cul', 4, 'powered')]);
  pol('w_gaps', 'Empty Lots', 'trade', 'rivers', null, [per('gold', 8, 'slots')]);
  pol('w_down', 'Downlink', 'book', 'model', null, [each('sci', 9, 'sats', 6)]);
  pol('w_free', 'Loose Ends', 'maker', 'platforms', null, [on('bld', 'gold', 8), on('dist', 'sci', 14)]);
  pol('w_feeds', 'Shared Feeds', 'stage', 'feeds', null, [f.tour(6, { c: 'met', cap: 8 })]);
  pol('v_first', 'Welcome Gifts', 'voice', 'songs', 'flags', [f.inf(0.5, { c: 'met', cap: 5 }), on('meet', 'gold', 15)]);
  pol('v_kitchen', 'Open Kitchens', 'voice', 'fairs', null, [is('gold', 3, 'freenear'), f.lo(3, { if: 'freenear' })]);
  pol('v_home', 'Everyone Comes Home', 'voice', 'embassies', null, [f.flag('agenthome')], 'A caught agent is sent home instead of lost');
  pol('v_notes', 'Shared Notes', 'voice', 'embassies', null, [each('sci', 5, 'friends', 4)]);
  pol('v_sorry', 'Short Memories', 'faith', 'strikes', null, [f.flag('forgive')], 'Blame others hold against you fades twice as fast');
  pol('v_goodwill', 'Paid in Thanks', 'voice', 'strikes', null, [each('gold', 3, 'goodwill', 8)]);
  pol('v_peace', 'The Long Peace', 'faith', 'headlines', null, [each('cul', 3, 'peace', 8)]);
  pol('v_partners', 'Letters of Introduction', 'voice', 'listening', null, [f.inf(1, { c: 'partners', cap: 5 })]);
  pol('v_orbit', 'Look Up', 'voice', 'moonshot', null, [f.fav(1, { c: 'sats', cap: 5 })]);
  pol('v_offices', 'Good Offices', 'voice', 'open', null, [f.fav(1, { c: 'met', cap: 8 })]);
  pol('o_hill', 'Hill Voices', 'faith', 'spirits', 'coffee', [is('fai', 2, 'high'), is('cul', 1, 'high')]);
  pol('o_purse', 'Festival Purse', 'stage', 'stage', null, [on('dist', 'cul', 12)]);
  pol('o_tinker', 'Tinkers\' Night', 'book', 'portraits', null, [on('spark', 'gold', 8), on('spark', 'cul', 6)]);
  pol('o_envy', 'Anything You Can Do', 'maker', 'portraits', null, [on('theirs', 'prod', 20)]);
  pol('o_halls', 'Shared Halls', 'faith', 'dissent', null, [is('sci', 2, 'mixed'), is('cul', 2, 'mixed')]);
  pol('o_blank', 'Blank Page', 'book', 'coffee', null, [each('sci', 8, 'empty', 3), each('cul', 8, 'empty', 3)]);
  pol('o_milk', 'A Saucer of Milk', 'stage', 'grand', null, [f.am(2, { if: 'cat' }), is('cul', 12, 'cat')]);
  pol('o_tour', 'Old Stones Tour', 'stage', 'exchange', null, [f.tour(8, { c: 'marks', cap: 6 })]);
  pol('o_night', 'Night Sky Radio', 'stage', 'feeds', null, [f.tour(12, { c: 'sats', cap: 5 })]);
  pol('o_rest', 'Her Winter Quarters', 'book', 'archives', null, [f.flag('winterq'), each('cul', 1, 'marks', 6)], 'Atlas regains a charge every sixth turn she spends in one of your cities. +1 culture for each landmark you have found');
  pol('w_count', 'Tally Sticks', 'book', 'spirits', 'coffee', [per('sci', 1, 'kinds')]);
  pol('o_drum', 'Drums at Dusk', 'stage', 'songs', 'headlines', [is('cul', 1, 'small'), on('grow', 'cul', 2)]);
  pol('o_shrine', 'Open Shrines', 'faith', 'rule', null, [per('fai', 1, 'routes'), f.lo(1, { if: 'mixed' })]);
  // hard laws, open only to a nation in a lean age
  const hard = (id, a, b) => { P[id].dark = [a, b]; };
  pol('d_oats', 'Bread and Oats', 'house', null, null, [is('food', 3, 'small'), f.cp('cul', -15)]); hard('d_oats', 1, 4);
  pol('d_candle', 'Early to Bed', 'faith', null, null, [per('fai', 1, 'pop3'), f.cp('gold', -15)]); hard('d_candle', 1, 3);
  pol('d_passes', 'Shut the Passes', 'spear', null, null, [f.lo(5, { if: 'near' }), per('prod', 1, 'edge'), f.tr('intl', 'gold', -4)]); hard('d_passes', 1, 5);
  pol('d_shift', 'Twelve Hour Shifts', 'maker', null, null, [per('prod', 2, 'pop3'), f.lo(-3), f.am(-1)]); hard('d_shift', 4, 7);
  pol('d_old', 'Old Soldiers', 'spear', null, null, [f.flag('veterans2'), f.cp('sci', -10)], '+2 strength for each level a unit has gained. 10% less science'); hard('d_old', 3, 7);
  pol('d_alone', 'Nobody\'s Friend', 'voice', null, null, [each('gold', 9, 'far', 8), f.inf(-20)]); hard('d_alone', 4, 7);

  // ---- beliefs ----
  const B = D.belief = {}; const bel = (id, n, c, fxs, t) => { B[id] = { id, n, c, fx: fxs, t }; };
  bel('pn_steps', 'First Footprints', 'pan', [each('fai', 1, 'chart', 12)]);
  bel('pn_places', 'The Old Places', 'pan', [each('fai', 3, 'marks', 6)]);
  bel('pn_sky', 'Nearer the Sky', 'pan', [is('fai', 1, 'high'), is('prod', 2, 'high')]);
  bel('pn_dusk', 'Evening Fires', 'pan', [is('cul', 1, 'small'), is('fai', 1, 'small')]);
  bel('pn_cross', 'Where Roads Meet', 'pan', [per('fai', 1, 'road')]);
  bel('pn_ground', 'All Sorts of Ground', 'pan', [f.am(1, { if: 'varied' }), is('fai', 1, 'varied')]);
  bel('pn_leave', 'Leave Some Standing', 'pan', [per('fai', 1, 'wild')]);
  bel('pn_far', 'Songs for the Far House', 'pan', [is('fai', 2, 'far'), is('food', 2, 'far')]);
  bel('pn_names', 'Names of the Fallen', 'pan', [on('lost', 'fai', 14), on('lost', 'cul', 8)]);
  bel('pn_step', 'The Swept Step', 'pan', [is('fai', 2, 'quiet')]);
  bel('pn_edge', 'Watchers at the Edge', 'pan', [f.lo(2, { if: 'near' }), is('fai', 2, 'near')]);
  bel('pn_elder', 'The Old Hearth', 'pan', [per('fai', 1, 'age')]);
  bel('pn_beam', 'Bless the Beam', 'pan', [on('dist', 'fai', 12), on('bld', 'fai', 4)]);
  bel('pn_storm', 'Weather Has a Name', 'pan', [on('storm', 'fai', 30), cy('fai', 1)]);
  bel('pn_table', 'Space at the Table', 'pan', [f.gr(4, { per: 'room' })]);
  bel('pn_drum', 'Loud Nights', 'pan', [on('camp', 'fai', 25), on('camp', 'pop', 1)]);
  bel('pn_count', 'The Long Count', 'pan', [each('fai', 2, 'peace', 8)]);
  bel('pn_strange', 'Kind to Strangers', 'pan', [each('fai', 2, 'met', 8)]);
  bel('fo_bench', 'Shared Bench', 'fol', [f.am(1, { if: 'mixed' }), is('food', 2, 'mixed')]);
  bel('fo_songs', 'Evening Songs', 'fol', [per('cul', 1, 'scen')]);
  bel('fo_work', 'A Day\'s Work', 'fol', [on('bld', 'fai', 6), on('bld', 'cul', 4)]);
  bel('fo_garden', 'Kitchen Gardens', 'fol', [per('food', 1, 'spec')]);
  bel('fo_elders', 'Ask Your Grandmother', 'fol', [per('sci', 1, 'age')]);
  bel('fo_quiet', 'Quiet Mind', 'fol', [f.am(1, { if: 'quiet' })]);
  bel('fo_small', 'Small Treasures', 'fol', [per('gold', 1, 'gw'), per('fai', 1, 'gw')]);
  bel('fo_hostel', 'Beds for Walkers', 'fol', [per('gold', 2, 'routes')]);
  bel('fo_name', 'Naming Day', 'fol', [on('grow', 'gold', 6), on('grow', 'cul', 3)]);
  bel('fd_harvest', 'Harvest Share', 'fou', [on('era', 'gold', 26, { c: 'flock', cap: 14 }), on('convert', 'gold', 15)]);
  bel('fd_table', 'One Long Table', 'fou', [each('cul', 5, 'reach', 6)]);
  bel('fd_books', 'Borrowed Books', 'fou', [each('sci', 5, 'faiths', 5)]);
  bel('fd_roads', 'Pilgrim Roads', 'fou', [f.tr('flock', 'fai', 4), f.tr('flock', 'gold', 2)], 'Trade routes to cities that follow this religion give +4 faith and +2 gold');
  bel('fd_sing', 'Everyone Sings', 'fou', [on('convert', 'cul', 22), on('convert', 'fai', 10)]);
  bel('fd_keep', 'Good Keepers', 'fou', [f.lo(3, { if: 'myrel' }), f.cy('food', 1, { if: 'myrel' })]);
  bel('fd_chair', 'A Chair by the Door', 'fou', [f.fav(1, { c: 'reach', cap: 6 }), each('fai', 5, 'friends', 4)]);
  bel('fd_roof', 'Under One Roof', 'fou', [f.flag('flockheal')], 'Your units heal 20 a turn within three tiles of any city that follows this religion');
  bel('en_trade', 'Carried by Caravans', 'enh', [f.flag('tradepress')], 'Trade routes carry your religion three times as well');
  bel('en_bells', 'Bells on the Hill', 'enh', [f.flag('hillpress')], 'Cities on hills press your religion twice as hard');
  bel('en_guest', 'First Welcome', 'enh', [f.flag('firstserm')], 'The first sermon in a city that has never heard you counts double');
  bel('en_shelter', 'Shelter on the Road', 'enh', [f.flag('relheal')], 'Preachers and Teachers heal 15 a turn anywhere');
  bel('en_few', 'Few Against Many', 'enh', [f.flag('stubborn')], 'Your religious units argue at +14 when below 70 health');
  bel('en_child', 'Kept by Children', 'enh', [on('grow', 'press', 40)], 'Each time one of your cities grows, its own religion takes a firmer hold');
  bel('en_calm', 'Slow Water', 'enh', [f.sprd(6, { c: 'peace', cap: 8 })]);
  bel('en_watch', 'Watchful House', 'enh', [f.flag('watchful')], 'Other religions press your cities half as hard');
  // prayer houses: what each one gives comes from the place it stands in
  const wo = (w, fxs) => bel('wo_' + w, D.bld['w_' + w].name, 'wor', fxs);
  wo('hall', [is('sci', 5, 'mixed'), is('cul', 3, 'mixed')]); wo('pagoda', [per('cul', 1, 'road'), per('gold', 1, 'road')]); wo('minster', [per('fai', 1, 'age'), per('cul', 1, 'age')]);
  wo('garden', [per('food', 1, 'room'), f.am(1, { if: 'quiet' })]); wo('spire', [f.lo(3), is('cul', 5, 'high')]); wo('stupa', [is('sci', 4, 'mark'), per('sci', 3, 'sats')]);

  // ---- stewards ---- each gives one thing that grows the longer they stay in one city, then four skills to teach them in any order
  const S = D.steward = {}; const st = (id, n, role, turns, y, m, bt, pr) => { S[id] = { id, n, role, turns, base: y ? [f.cy(y, m, { per: 'stay' })] : [f.flag('bodies')], bt, pr: pr.map((x, i) => ({ id: id + (i + 1), n: x[0], req: [], fx: x[1], t: x[2] })) }; };
  st('osric', 'Osric Tan', 'The Site Boss', 4, 'prod', 1, 0, [
    ['Road Gang', [per('prod', 1, 'road')]], ['Past the Middle', [f.pp('half', 25)]], ['Nothing Wasted', [on('bld', 'gold', 10)]], ['Eats Outside', [per('prod', 1, 'kinds'), f.ho(1)]]]);
  st('linnea', 'Linnea Voss', 'The Reader', 4, 'sci', 1, 0, [
    ['Field Trips', [per('sci', 1, 'scen')]], ['Town Records', [per('cul', 1, 'age')]], ['Margin Notes', [on('spark', 'sci', 7)]], ['Star Room', [per('sci', 3, 'sats')]]]);
  st('cadmus', 'Cadmus Reeve', 'The Purse', 3, 'gold', 2, 0, [
    ['Ground Rent', [per('gold', 1, 'edge')]], ['Fair Weight', [each('gold', 4, 'stores', 6)]], ['Rainy Day Box', [on('storm', 'gold', 45), on('lost', 'gold', 10)]], ['Beds to Let', [per('gold', 1, 'room'), per('gold', 1, 'slots')]]]);
  st('hadley', 'Hadley Stroud', 'The Gatekeeper', 2, null, 0, 'The city fights at +1 for every two people in it, up to +8', [
    ['Narrow Lanes', [f.flag('slowfoe')], 'Enemies on this city\'s land move one tile less'], ['Bell Rope', [f.cp('prod', 35, { if: 'danger' })]], ['Home Cooking', [f.flag('homecook')], 'Your units on this city\'s land heal 15 more'], ['Known Faces', [f.lo(4), is('cul', 2, 'quiet')]]]);
  st('ysolde', 'Ysolde Marr', 'The Prior', 4, 'fai', 1, 0, [
    ['Both Books', [is('sci', 3, 'mixed'), is('cul', 3, 'mixed')]], ['Long Walks', [per('fai', 1, 'road')]], ['Soup Line', [on('grow', 'fai', 10), f.gr(8)]], ['Asks After You', [f.lo(3), per('fai', 1, 'pop3')]]]);
  st('tamsin', 'Tamsin Lark', 'The Go-Between', 3, 'cul', 1, 0, [
    ['Dinner Parties', [f.inf(1, { c: 'met', cap: 6 })]], ['Smooths It Over', [f.flag('forgive')], 'Blame others hold against you fades twice as fast'], ['Knows Everyone', [per('gold', 1, 'met')]], ['Remembers Birthdays', [f.fav(1, { c: 'friends', cap: 5 })]]]);
  st('goran', 'Goran Ibe', 'The Pilot', 3, 'food', 1, 0, [
    ['Tide Tables', [per('prod', 1, 'sea')]], ['Letters Home', [on('route', 'sci', 14), on('route', 'cul', 8)]], ['Harbour Lights', [f.cy('cul', 3, { if: 'coastal' }), f.lo(2)]], ['Fish Fridays', [per('food', 1, 'sea')]]]);

  // ---- rule packs ---- chosen before a game, the same for every nation in it
  D.pack = {
    winter: { n: 'Long Winter', fx: [f.cp('food', -25), per('food', 1, 'wild'), each('gold', 2, 'marks', 6), f.am(1)] },
    builders: { n: 'Age of Builders', fx: [f.pp('wonder', 40), f.pp('dist', 20), on('dist', 'cul', 6)] },
    silk: { n: 'Silk Seas', fx: [f.tc(2), f.tr('any', 'gold', 3), f.tr('intl', 'cul', 1)] },
    iron: { n: 'Iron Years', fx: [f.cb(4, { w: 'atk' }), f.xp(60), on('win', 'gold', 8)] },
    minds: { n: 'Quick Minds', fx: [f.cp('sci', 25), f.cp('cul', 25), each('sci', 1, 'met', 8)] }
  };


  // ---- reasons for war ---- g: the blame it leaves behind
  D.casus = {
    cold: { n: 'No Reason Given', civic: null, g: 110, t: 'You said nothing first. Every nation that has met you both and never spoke out against them adds blame' },
    told: { n: 'You Said So Aloud', civic: null, g: 30, t: 'You have spoken out against them. The more nations that did the same, the less the blame' },
    spied: { n: 'We Caught Them', civic: 'embassies', g: 40, t: 'You caught their agent in the last 20 turns' },
    asked: { n: 'They Asked for Us', civic: 'bounds', g: 35, t: 'One of their cities close to yours is ready to break away' },
    gate: { n: 'Troops at the Gate', civic: 'oath', g: 30, t: 'Three or more of their units stand within two tiles of your land' },
    scores: { n: 'Old Scores', civic: 'flags', g: 45, t: 'You blame them for a great deal' },
    mark: { n: 'Over the Landmark', civic: 'charters', g: 65, t: 'They own the land around a landmark near one of your cities' },
    sky: { n: 'They Fouled the Sky', civic: 'moonshot', g: 20, t: 'They shot down a satellite in the last 20 turns' }
  };

  // ---- promotions ----  two paths of three for every kind of unit. Each step needs the one before it.
  // n strength when the unit (is) or the enemy (foe) passes a test; f an ability read by AJ.pf
  D.promo = {}; D.promoFx = {}; const AB = { slip: 'Enemies cannot stop it passing', mvroad: '+2 movement on roads', mvhurt: '+2 movement at half health or less', mvwild: '+1 movement on land nobody owns', walkheal: 'Heals 10 even on turns it moved', dig: 'Digs in fully at once', mend: 'Heals 25 after a win', grab: 'Each win pays 10 gold for every era so far', cheer: 'Friends beside it fight at +2', hillrange: '+1 range from a hill', twice: 'Attacks twice a turn' };
  const path = (cl, k, rows) => rows.forEach((r, i) => { const id = cl + '_' + k + (i + 1), e = r[1]; D.promo[id] = { id, name: r[0], cl, tier: i + 1, req: i ? [cl + '_' + k + i] : [], note: e.f ? AB[e.f] : '+' + e.n + ' ' + (e.is ? AJ.wayText.unit(e.is) : AJ.wayText.foe(e.foe)) }; D.promoFx[id] = e; });
  const u = (is, n) => ({ n, is }), v = (foe, n) => ({ n, foe }), a = x => ({ f: x });
  path('recon', 'a', [['Goes Round', a('slip')], ['Reads the Chart', u('wild', 9)], ['Knows a Short Cut', a('mvwild')]]);
  path('recon', 'b', [['Old Boots', a('walkheal')], ['Friend of the Road', a('mvroad')], ['Knife in the Fog', v('alone', 14)]]);
  path('melee', 'a', [['Shoulder to Shoulder', u('pair', 5)], ['Quick Spades', a('dig')], ['Stubborn', u('hurt', 10)]]);
  path('melee', 'b', [['Morning Men', u('rested', 6)], ['River Folk', u('river', 8)], ['Takes Heart', a('mend')]]);
  path('ranged', 'a', [['Good Perch', u('high', 6)], ['Patient Eye', v('moved', 7)], ['Long View', a('hillrange')]]);
  path('ranged', 'b', [['Careful Feet', u('alone', 7)], ['Loose Change', a('grab')], ['Cheers the Line', a('cheer')]]);
  path('anticav', 'a', [['Long Reach', v('bigger', 7)], ['Stake Ground', a('dig')], ['Planted', u('rested', 9)]]);
  path('anticav', 'b', [['Road Wardens', u('road', 7)], ['Slow Walk Home', a('walkheal')], ['Last of the Row', u('hurt', 12)]]);
  path('lightcav', 'a', [['Fresh Mounts', u('fresh', 6)], ['Far Riders', u('far', 8)], ['Round the Side', v('stand', 9)]]);
  path('lightcav', 'b', [['Road Relay', a('mvroad')], ['Stragglers', v('alone', 9)], ['Fills Its Bags', a('grab')]]);
  path('heavycav', 'a', [['Downhill', u('high', 7)], ['Uninvited', v('home', 7)], ['Carried On', a('mend')]]);
  path('heavycav', 'b', [['Home Fields', u('near', 6)], ['Big Game', v('bigger', 8)], ['Still Running', a('mvhurt')]]);
  path('siege', 'a', [['Long Setup', u('rested', 8)], ['Good Axles', a('mvroad')], ['Never Quiet', a('twice')]]);
  path('siege', 'b', [['Many Hands', u('pair', 6)], ['Digs Them Out', v('stand', 9)], ['Hill Battery', a('hillrange')]]);
  path('navmelee', 'a', [['Sails in Company', u('pair', 6)], ['Prize Supper', a('mend')], ['Far Hunters', u('far', 9)]]);
  path('navmelee', 'b', [['Home Waters', u('near', 7)], ['Ship\'s Cook', a('walkheal')], ['Prize Money', a('grab')]]);
  path('navranged', 'a', [['At Anchor', u('rested', 7)], ['Big Ships First', v('bigger', 8)], ['Both Sides', a('twice')]]);
  path('navranged', 'b', [['Shore Charts', v('shore', 7)], ['Ship\'s Doctor', a('walkheal')], ['Flag Signals', a('cheer')]]);
  path('raider', 'a', [['Alone by Choice', u('alone', 8)], ['Night Crossing', a('slip')], ['Easy Pickings', v('alone', 10)]]);
  path('raider', 'b', [['Far Station', u('far', 7)], ['Patched Hull', a('walkheal')], ['Full Holds', a('grab')]]);
  path('fighter', 'a', [['Fresh Crew', u('fresh', 6)], ['Field by the Town', u('near', 7)], ['Picks on Someone Bigger', v('bigger', 8)]]);
  path('fighter', 'b', [['Watches the Roads', v('moved', 8)], ['Follows Her', u('hero', 9)], ['Two Trips', a('twice')]]);
  path('bomber', 'a', [['Clear Morning', u('fresh', 6)], ['Finds the Trenches', v('stand', 9)], ['Long Night', u('far', 9)]]);
  path('bomber', 'b', [['Lone Targets', v('alone', 8)], ['Dockside', v('shore', 10)], ['Two Trips', a('twice')]]);
})(globalThis.AJ = globalThis.AJ || {});
