import * as G from './game-model.js?v=30-watch-chronicle-20261227';
import {mountMap} from './map-view.js?v=30-watch-chronicle-20261227';
import {ATLAS_SCENES} from './atlas-scenes.js?v=30-watch-chronicle-20261227';
import {sceneRecipe} from './watch-model.js?v=30-watch-chronicle-20261227';
const $=id=>document.getElementById(id),canvas=$('watch-map');
const view=mountMap(canvas,{select:k=>view.center(k),unit:()=>{},city:()=>{}},null);
let worker=null,state=null,map=null,playing=true,busy=false,timer=null,sceneTimer=null,sequence=0,queue=[],latest=null,seed=0;
const speed=()=>Number($('watch-speed').value)||1,randomSeed=()=>Math.floor(Math.random()*2147483647);
function clearTimers(){clearTimeout(timer);clearTimeout(sceneTimer);timer=sceneTimer=null}
function viewState(){return $('watch-reveal').checked?{...state,explored:map.map(t=>t.i)}:state}
function renderMap(){if(state)view.update(viewState(),map,-1,null)}
function updateControls(){
 $('watch-play').disabled=!state;$('watch-play').textContent=playing?'Pause':'Play';
 $('watch-step').disabled=busy||!state||playing||!!state.victory;
}
function schedule(delay=0){clearTimeout(timer);if(!playing||busy||document.hidden)return;timer=setTimeout(()=>{timer=null;if(!playing||busy||document.hidden)return;if(state?.victory){if($('watch-repeat').checked)start(randomSeed());else{playing=false;updateControls()}return}step()},delay)}
function showScene(event){
 const recipe=sceneRecipe(event,state),panel=$('watch-scene'),art=$('scene-image'),portrait=$('scene-portrait');
 if(recipe.art){const {file,index,cols,rows}=recipe.art;art.style.backgroundImage='url("art/'+file+'")';art.style.backgroundSize=(cols*100)+'% '+(rows*100)+'%';art.style.backgroundPosition=(index%cols)*(100/(cols-1))+'% '+Math.floor(index/cols)*(100/(rows-1))+'%'}
 else {const a=ATLAS_SCENES[recipe.atlas]||ATLAS_SCENES.legacy;art.style.backgroundImage='url("art/'+a.file+'")';art.style.backgroundPosition='center';art.style.backgroundSize='cover'}
 portrait.hidden=true;if(recipe.leader){const i=Object.keys(G.LEADERS).indexOf(recipe.leader);if(i>=0){portrait.hidden=false;portrait.style.backgroundImage='url("art/historical-leaders-v21.webp")';portrait.style.backgroundSize='200% 400%';portrait.style.backgroundPosition=(i%2)*100+'% '+Math.floor(i/2)*(100/3)+'%'}}
 if(Number.isInteger(event.tile)&&map[event.tile]&&($('watch-reveal').checked||state.explored.includes(event.tile)))view.center(event.tile);
 try{$('scene-map').src=canvas.toDataURL('image/webp',.68)}catch{$('scene-map').removeAttribute('src')}
 panel.dataset.variant=String(recipe.variant);$('scene-title').textContent=event.title;$('scene-detail').textContent=event.detail;$('scene-time').textContent='TURN '+event.turn+' · '+G.formatYear(G.campaignYear(state));panel.hidden=false;latest=event;
 clearTimeout(sceneTimer);sceneTimer=setTimeout(()=>finishScene(),Math.max(900,2200/speed()))
}
function finishScene(){
 clearTimeout(sceneTimer);sceneTimer=null;$('watch-scene').hidden=true;
 if(queue.length&&$('watch-scenes').checked&&playing){showScene(queue.shift());return}
 queue=[];schedule(state?.victory?3500:Math.max(250,1200/speed()))
}
function displayFrame(frame){
 state=frame.state;if(frame.initial||!map)map=G.makeMap(state.seed,state.arrival.region);
 renderMap();if(frame.initial)view.center(G.originTile(state));else if(!document.hidden){const motion=frame.motions?.at(-1);if(motion)view.animateUnit(motion.unit,motion.tiles);if(frame.rivalMotions?.length)view.animateRivals(frame.rivalMotions);if(frame.battles?.length)view.animateBattles(frame.battles)}
 $('watch-turn').textContent=String(state.turn).padStart(2,'0');$('watch-gold').textContent=state.gold;$('watch-science').textContent=state.science;$('watch-score').textContent=state.score;
 $('watch-location').textContent=G.formatYear(G.campaignYear(state))+' · '+state.arrival.name;
 $('watch-status').textContent=state.victory||state.cities.length+' cities · '+state.techs.length+' discoveries · '+(state.expeditions||[]).length+' other worlds';
 $('watch-loading').hidden=true;busy=false;updateControls();queue=frame.events||[];
 if($('watch-scenes').checked&&queue.length){showScene(queue.shift());return}
 schedule(state.victory?3500:Math.max(500,1600/speed()))
}
function start(nextSeed){
 clearTimers();queue=[];latest=null;$('watch-scene').hidden=true;worker?.terminate();worker=null;state=null;map=null;busy=true;playing=true;seed=nextSeed;view.clearMotion();$('watch-loading').hidden=false;$('watch-loading').textContent='Opening the gate…';$('watch-status').textContent='An independent campaign. Your own save is untouched.';updateControls();
 const token=++sequence;worker=new Worker('watch-worker.js?v=30-watch-chronicle-20261227',{type:'module'});
 worker.onmessage=({data})=>{if(token!==sequence)return;if(data.type==='frame')displayFrame(data);else{busy=false;playing=false;$('watch-loading').hidden=false;$('watch-loading').textContent=data.message||'Unable to watch this world.';updateControls()}};
 worker.onerror=e=>{if(token!==sequence)return;busy=false;playing=false;$('watch-loading').hidden=false;$('watch-loading').textContent='Unable to load the watch engine. Try New world.';updateControls()};
 worker.postMessage({type:'start',seed})
}
function step(){if(busy||!state||state.victory)return;clearTimers();$('watch-scene').hidden=true;queue=[];busy=true;updateControls();worker.postMessage({type:'step',focus:$('watch-focus').value})}
$('watch-play').onclick=()=>{playing=!playing;updateControls();if(playing){if(!$('watch-scene').hidden)finishScene();else schedule(0)}else{clearTimeout(timer);timer=null}};
$('watch-step').onclick=()=>{if(!playing)step()};$('new-world').onclick=()=>start(randomSeed());
$('skip-scene').onclick=()=>{queue=[];finishScene()};
$('watch-speed').onchange=()=>{if(playing&&$('watch-scene').hidden)schedule(0)};
$('watch-settings').onclick=()=>{$('watch-dialog').showModal()};$('watch-dialog-close').onclick=()=>$('watch-dialog').close();
$('watch-scenes').onchange=()=>{if(!$('watch-scenes').checked){queue=[];finishScene()}};
$('watch-reveal').onchange=()=>renderMap();
$('watch-center').onclick=()=>{if(state)view.center(G.originTile(state))};$('watch-zoom-in').onclick=()=>view.zoom(1.22);$('watch-zoom-out').onclick=()=>view.zoom(.82);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);timer=null}else if(playing&&!busy&&$('watch-scene').hidden)schedule(0)});
window.addEventListener('pagehide',()=>{clearTimers();worker?.terminate()});
start(randomSeed());
