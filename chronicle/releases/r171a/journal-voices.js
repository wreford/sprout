// Optional, read-only voices in the Journal. Use actual retained snapshots,
// not the log's latest wording or an imaginary achievement. No saved flags,
// popups, turn costs or effects. Forks follow their own history.
import {DIALOGUE,indexLines,pickLine} from './dialogue-lines.js';
import {COMPANION_LINES} from './companion-dialogue.js';
import {momentsBetween} from './dialogue-moments.js';
const lines=indexLines([...DIALOGUE,...COMPANION_LINES].filter(l=>l.speaker!=='atlas'));
export function journalVoices(archive,G){
 const history=archive?.branches?.[archive.active]?.history??[],entries=[],seen=new Set();let lastTurn=-Infinity;
 for(let i=0;i<history.length;i++){
  const s=history[i];if(!s||(!i&&s.turn!==1)||s.turn-lastTurn<3)continue;
  for(const moment of momentsBetween(history[i-1]??null,s)){
   const line=pickLine(s,moment,{seen,lastTurn,lines});if(!line)continue;
   const speaker=line.speaker==='rival'?s.rivals?.[moment.rival]?.name:G.COMPANIONS[line.speaker.split(':')[1]]?.name;
   if(!speaker)continue;
   seen.add(line.id);lastTurn=s.turn;
   entries.push({id:line.id,turn:s.turn,speaker,text:line.text,title:line.source?.title??null});break;
  }
 }
 return entries.slice(-24).reverse();
}
