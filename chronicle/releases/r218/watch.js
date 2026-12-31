import {UNION_ART} from './broken-union.js';
import {unityText} from './cohesion-view.js';
import {portraitPosition} from './companion-portraits.js';
import {parallelSummary} from './parallel-histories.js?v=99-harvest';
import {eventThought,voiceLine} from './atlas-dialogue.js?v=99-harvest';
import {playSound,changeAudio,audioSettings} from './audio.js?v=96-journeys';
import {sceneCue,watchFrameCue} from './sound-policy.js?v=92-culture';
import {portraitAtlas} from './leaders.js?v=96-journeys';
import {HOME_SCENES} from './home-art.js?v=99-harvest';
import * as G from './game-model.js?v=99-harvest';
import {mountMap} from './map-view.js?v=99-harvest';
import {ATLAS_SCENES} from './atlas-scenes.js?v=92-culture';
import {sceneRecipe} from './watch-model.js?v=99-harvest';
const $=id=>document.getElementById(id),canvas=$('watch-map');
const view=mountMap(canvas,{select:k=>view.center(k),unit:()=>{},city:()=>{}},null);
const params=new URLSearchParams(location.search);
let scenario=G.scenarioSettings({openingPace:1,rosterVersion:2,expandedArms:1,expandedWorks:1,id:params.get('scenario')||'random',pace:'marathon',...Object.fromEntries(['size','region','era','difficulty','rivals','victory','turnLimit','pantheonStrength','cityStateDensity','cityStateStrength','parallel'].filter(k=>params.has(k)).map(k=>[k,params.get(k)]))},G.REGIONS.map(r=>r.key));
const seedValue=x=>{const n=Number(x);return x!==null&&String(x).trim()!==''&&Number.isInteger(n)&&n>=0&&n<2147483647?n:null};
let voiceSeen=new Set(),voiceTurn=-Infinity;let worker=null,state=null,map=null,playing=true,busy=false,timer=null,sceneTimer=null,animationTimer=null,sequence=0,queue=[],latest=null,frameCue=null,seed=0,introIndex=-1;
const speed=()=>Number($('watch-speed').value)||1,randomSeed=()=>Math.floor(Math.random()*2147483647);
function clearTimers(){clearTimeout(timer);clearTimeout(sceneTimer);timer=sceneTimer=null}
function viewState(){return $('watch-reveal').checked?{...state,explored:map.map(t=>t.i)}:state}
function renderMap(){if(state)view.update(viewState(),map,-1,null,new Set(),new Set(),G.domesticNetwork(state,map))}
function updateControls(){
 $('watch-play').disabled=!state;$('watch-play').textContent=playing?'Pause':'Play';
 $('watch-step').disabled=busy||!state||playing||!!state.victory;
}
function schedule(delay=0){clearTimeout(timer);if(!playing||busy||document.hidden)return;timer=setTimeout(()=>{timer=null;if(!playing||busy||document.hidden)return;if(state?.victory){if($('watch-repeat').checked)start(randomSeed());else{playing=false;updateControls()}return}step()},delay)}
const sceneDelay=()=>Math.max(1400,5200/speed());
const turnDelay=()=>Math.max(750,2600/speed());
function sceneClock(){clearTimeout(sceneTimer);sceneTimer=null;if(playing&&!document.hidden)sceneTimer=setTimeout(finishScene,sceneDelay())}
function showScene(event){
 const panel=$('watch-scene');panel.classList.remove('watch-intro');
 const recipe=sceneRecipe(event,state),art=$('scene-image'),portrait=$('scene-portrait');
 if(recipe.art){const {file,index,cols,rows}=recipe.art;art.style.backgroundImage='url("art/'+file+'")';art.style.backgroundSize=cols===1&&rows===1?'cover':(cols*100)+'% '+(rows*100)+'%';art.style.backgroundPosition=(cols>1?(index%cols)*(100/(cols-1)):50)+'% '+(rows>1?Math.floor(index/cols)*(100/(rows-1)):50)+'%'}
 else {const a=ATLAS_SCENES[recipe.atlas]||ATLAS_SCENES.legacy;art.style.backgroundImage='url("art/'+a.file+'")';art.style.backgroundPosition='center';art.style.backgroundSize='cover'}
 portrait.hidden=true;portrait.classList.toggle('relic-portrait',Number.isInteger(recipe.companion)||(Number.isInteger(recipe.relic)&&recipe.relic>=0)||(Number.isInteger(recipe.boon)&&recipe.boon>=0));if(Number.isInteger(recipe.companion)){portrait.hidden=false;const p=recipe.companionPortrait;if(p){const {size,position}=portraitPosition(p);portrait.style.backgroundImage='url(art/'+p.file+')';portrait.style.backgroundSize=size;portrait.style.backgroundPosition=position}}else if(Number.isInteger(recipe.relic)&&recipe.relic>=0){portrait.hidden=false;portrait.style.backgroundImage='url(art/relic-resonance-v62.webp)';portrait.style.backgroundSize='200% 200%';portrait.style.backgroundPosition=(recipe.relic%2)*100+'% '+Math.floor(recipe.relic/2)*100+'%'}else if(Number.isInteger(recipe.boon)&&recipe.boon>=0){portrait.hidden=false;portrait.style.backgroundImage='url(art/expedition-boons-v63.webp)';portrait.style.backgroundSize='200% 200%';portrait.style.backgroundPosition=(recipe.boon%2)*100+'% '+Math.floor(recipe.boon/2)*100+'%'}else if(recipe.leader){const p=portraitAtlas(recipe.leader);if(p){portrait.hidden=false;portrait.style.backgroundImage='url("art/'+p.file+'")';portrait.style.backgroundSize=p.standalone?'contain':'200% '+(p.rows*100)+'%';portrait.style.backgroundPosition=p.standalone?'center':(p.index%2)*100+'% '+Math.floor(p.index/2)*(100/(p.rows-1))+'%'}}
 if(Number.isInteger(event.tile)&&map[event.tile]&&($('watch-reveal').checked||state.explored.includes(event.tile)))view.center(event.tile);
 try{$('scene-map').src=canvas.toDataURL('image/webp',.68)}catch{$('scene-map').removeAttribute('src')}
 panel.dataset.variant=String(recipe.variant);$('scene-title').textContent=unityText(event.title);$('scene-detail').textContent=unityText(event.detail);$('scene-time').textContent='TURN '+event.turn+' · '+G.formatYear(G.campaignYear({...state,turn:event.turn}));const thought=$('scene-thought'),line=$('watch-thoughts').checked?eventThought(event,state,voiceSeen,voiceTurn):null;thought.hidden=!line;thought.textContent=line?'“'+line.text+'”':'';if(line){voiceSeen.add(line.key);voiceTurn=event.turn}panel.hidden=false;latest=event;if(!frameCue)playSound(sceneCue(event));
 sceneClock()
}
function intro(){
 const panel=$('watch-scene'),art=$('scene-image');
 const places={nile:['nile'],andes:['andes'],aegean:['aegean'],anatolia:['aegean','valley'],indus:['valley'],mesopotamia:['valley'],mekong:['forest','valley'],'yellow-river':['valley','forest'],'great-lakes':['forest','winter'],peten:['forest','valley'],vistula:['forest','valley'],thames:['valley','forest'],baltic:['forest','winter'],rift:['valley'],sahel:['valley']};
 const choices=(state.romanCrisis?['roman-crossroads']:state.harvestCrisis?['failed-summer']:(places[state.arrival.region]||['valley'])).map(id=>HOME_SCENES.findIndex(s=>s.id===id));const fresh=choices.filter(i=>i!==introIndex);const eligible=fresh.length?fresh:choices;introIndex=eligible[Math.floor(Math.random()*eligible.length)];
 const scene=HOME_SCENES[introIndex];panel.classList.add('watch-intro');panel.dataset.variant='intro';
 art.style.backgroundImage='url("art/'+(state.freedomNetwork?UNION_ART:scene.file)+'")';art.style.backgroundSize='cover';art.style.backgroundPosition='center';
 $('scene-portrait').hidden=true;$('scene-time').textContent='A NEW WORLD · '+G.formatYear(G.campaignYear(state));
 $('scene-thought').hidden=!$('watch-thoughts').checked;$('scene-thought').textContent='“'+voiceLine(state.seed,'arrival','arrival')+'”';$('scene-title').textContent='ATLAS: CHRONOEXPLORER';$('scene-detail').textContent=state.arrival.name+' · '+(parallelSummary(state)?.name||'Atlas Jackson arrives in a new age.');
 panel.hidden=false;sceneClock();
}
function finishScene(){
 clearTimeout(sceneTimer);sceneTimer=null;$('watch-scene').hidden=true;
 if(queue.length&&$('watch-scenes').checked){showScene(queue.shift());return}
 queue=[];schedule(state?.victory?7000:turnDelay())
}
function displayFrame(frame){
 const before=state;state=frame.state;if(frame.initial||!map)map=G.campaignMap(state);
 view.clearMotion();renderMap();if(frame.initial)view.center(G.originTile(state));else if(!document.hidden){if(frame.motions?.length)view.animateFriendlies(frame.motions,before||state);if(frame.rivalMotions?.length)view.animateRivals(frame.rivalMotions,before||state);if(frame.battles?.length)view.animateBattles(frame.battles);view.draw()}
 $('watch-turn').textContent=String(state.turn).padStart(2,'0');$('watch-gold').textContent=state.gold;$('watch-science').textContent=state.science;$('watch-score').textContent=state.score;
 $('watch-location').textContent=G.formatYear(G.campaignYear(state))+' · '+state.arrival.name;
 $('watch-status').textContent=state.victory||state.cities.length+' cities · '+state.techs.length+' discoveries · '+(state.culture?state.culture.completed.length+' civics · ':'')+(state.expeditions||[]).length+' other worlds';
 $('watch-loading').hidden=true;queue=frame.events||[];frameCue=frame.initial?null:watchFrameCue(before,state,frame);
 if(frame.initial){busy=false;updateControls();intro();return}
 // Give each completed turn its actual movement before the illustration or next
 // frame. Pause stops future orders, not the current animation.
 const token=sequence;
 function present(){
  if(token!==sequence)return;
  if(!document.hidden&&view.isPresenting()){animationTimer=setTimeout(present,45);return}
  animationTimer=null;if(document.hidden)view.clearMotion();
  busy=false;updateControls();
  // The completed frame already owns its one priority cue, even with scenes off.
  if(frameCue)playSound(frameCue);
  if($('watch-scenes').checked&&queue.length){showScene(queue.shift());return}
  schedule(state.victory?7000:turnDelay())
 }
 present()
}
function start(nextSeed){
 clearTimers();clearTimeout(animationTimer);animationTimer=null;queue=[];latest=null;frameCue=null;voiceSeen=new Set();voiceTurn=-Infinity;$('watch-scene').hidden=true;worker?.terminate();worker=null;state=null;map=null;busy=true;playing=true;seed=nextSeed;$('watch-seed').value=seed;view.clearMotion();$('watch-loading').hidden=false;$('watch-loading').textContent='Opening the gate…';$('watch-status').textContent='An independent campaign. Your own save is untouched.';updateControls();
 const token=++sequence;worker=new Worker(new URL('./watch-worker.js?v=99-harvest',import.meta.url),{type:'module'});
 worker.onmessage=({data})=>{if(token!==sequence)return;if(data.type==='frame')displayFrame(data);else{busy=false;playing=false;$('watch-loading').hidden=false;$('watch-loading').textContent=data.message||'Unable to watch this world.';updateControls()}};
 worker.onerror=e=>{if(token!==sequence)return;busy=false;playing=false;$('watch-loading').hidden=false;$('watch-loading').textContent='Unable to load the watch engine. Try New world.';updateControls()};
 scenario={...scenario,culture:true,peacefulRefit:1,patternGear:1,worldsmith:1,tacticalRules:2,pincerRules:1,regionalNames:1,openingArtisans:2,foundingCouncil:1,firstRuin:1,unityRules:1,deliberateEconomy:1,urbanSites:1,equipmentMode:1,gearTreeMode:1,wearableBuilds:1,riverNetworks:1,regionalClimate:1,riverStories:1,spacedGates:1,relicRecharge:1,classicErrands:1,frontierEncounters:1,frontierStories:1,frontierGuide:1,frontierParley:1,frontierPressure:1,frontierTactics:1,firstHour:1,distinctSites:1,vaultGuardians:1,caravanRescue:1,battlefieldRules:1,riverTactics:1,bondTactics:1,legendaryRoutes:1,otherTraveller:1,worldLaws:1,rosterVersion:5,fieldCare:1,companionTravel:1,pavedRoads:1,mountainPass:1,fieldworks:1,sanctuaryStar:1,moreWorlds:G.MORE_WORLDS,guardianAid:1};worker.postMessage({type:'start',seed,story:false,scenario})
}
function step(){if(busy||!state||state.victory)return;clearTimers();$('watch-scene').hidden=true;queue=[];busy=true;updateControls();worker.postMessage({type:'step',focus:$('watch-focus').value,encounters:params.get('encounters')!=='0'})}
$('watch-play').onclick=()=>{playing=!playing;updateControls();if(playing){if(!$('watch-scene').hidden)sceneClock();else schedule(turnDelay())}else{clearTimers()}};
$('watch-step').onclick=()=>{if(!playing)step()};$('new-world').onclick=()=>start(randomSeed());
$('watch-replay').onclick=()=>{const s=seedValue($('watch-seed').value);if(s===null){$('watch-seed').reportValidity();return}$('watch-dialog').close();start(s)};
$('skip-scene').onclick=()=>finishScene();
$('watch-speed').onchange=()=>{if(playing){if($('watch-scene').hidden)schedule(turnDelay());else sceneClock()}};
const watchMuteLabel=document.createElement('label'),watchMute=document.createElement('input');watchMute.type='checkbox';watchMute.id='watch-mute';watchMuteLabel.append('Mute all sound ',watchMute);$('watch-music').closest('label').before(watchMuteLabel);watchMute.onchange=()=>changeAudio('muted',watchMute.checked);
$('watch-settings').onclick=()=>{const a=audioSettings();watchMute.checked=a.muted;$('watch-music').checked=a.music;$('watch-sfx').checked=a.sfx;$('watch-dialog').showModal()};$('watch-music').onchange=()=>changeAudio('music',$('watch-music').checked);$('watch-sfx').onchange=()=>changeAudio('sfx',$('watch-sfx').checked);$('watch-dialog-close').onclick=()=>$('watch-dialog').close();
$('watch-thoughts').onchange=()=>{try{localStorage.setItem('chrono-watch-thoughts',$('watch-thoughts').checked?'on':'off')}catch{}if(!$('watch-thoughts').checked)$('scene-thought').hidden=true};try{$('watch-thoughts').checked=localStorage.getItem('chrono-watch-thoughts')!=='off'}catch{}
$('watch-scenes').onchange=()=>{if(!$('watch-scenes').checked){queue=[];finishScene()}};
$('watch-routes').onchange=()=>view.setRoutes($('watch-routes').checked);$('watch-reveal').onchange=()=>renderMap();$('watch-tactical').onchange=()=>view.setMode($('watch-tactical').checked?'tactical':'landscape');
$('watch-center').onclick=()=>{if(state)view.center(G.originTile(state))};$('watch-zoom-in').onclick=()=>view.zoom(1.22);$('watch-zoom-out').onclick=()=>view.zoom(.82);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimers()}else if(playing&&!busy){if($('watch-scene').hidden)schedule(turnDelay());else sceneClock()}});
window.addEventListener('pagehide',()=>{clearTimers();clearTimeout(animationTimer);worker?.terminate()});
const initialFocus=params.get('focus');if([...$('watch-focus').options].some(o=>o.value===initialFocus))$('watch-focus').value=initialFocus;
$('watch-routes').checked=params.get('routes')==='1';view.setRoutes($('watch-routes').checked);
start(seedValue(params.get('seed'))??randomSeed());
