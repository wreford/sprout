// A reflection of one actual city travels through the gate, not the city or
// its economy. The claim is part of new-world state, so save/replay and forks
// cannot apply it twice on the same timeline. No hidden destination is chosen.
export function cityEchoFrom(old,chapter){
 const city=[...(old?.cities||[])].filter(c=>typeof c.name==='string'&&c.name.trim()&&Number.isInteger(c.pop)&&c.pop>0).sort((a,b)=>b.pop-a.pop||(b.buildings||[]).length-(a.buildings||[]).length||a.id-b.id)[0];
 if(!city)return null;
 const buildings=new Set(city.buildings||[]).size;
 return {version:1,chapter,city:city.name.slice(0,80),population:city.pop,buildings,science:Math.min(12,3+Math.floor(city.pop/2)+buildings),claimedTurn:null};
}
export function claimCityEcho(s,tile){
 const echo=s.cityEcho;if(echo?.version!==1||echo.claimedTurn!==null||!Number.isInteger(echo.science)||echo.science<3||echo.science>12)return null;
 s.cityEcho={...echo,claimedTurn:s.turn,tile};s.science+=echo.science;
 return 'Atlas sees '+echo.city+' reflected in the gate. Its remembered knowledge grants +'+echo.science+' science.';
}
export function cityEchoText(echo){
 if(echo?.version!==1)return '';
 return echo.claimedTurn===null?'The memory of '+echo.city+' grants +'+echo.science+' science at the first gate you awaken.':'Echo of '+echo.city+' · +'+echo.science+' science recovered on turn '+echo.claimedTurn+'.';
}
