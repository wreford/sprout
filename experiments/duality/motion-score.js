// Original choreography for Afterlight at 86 bpm. Slow, bounded movement,
// not a repeated dance loop; the figure relaxes into each musical phrase.
export const motionScore=Object.freeze([
 [0,0,0,0,0],[4,.12,.2,-.15,0],[8,.32,.38,.25,1],[12,.05,.15,.45,1],
 [16,-.18,.4,-.25,0],[20,.34,.58,.25,0],[24,.02,.23,-.42,2],
 [28,-.28,.44,-.1,2],[32,.18,.65,.46,1],[36,.27,.38,.15,1],
 [40,-.12,.2,-.28,0],[44,.07,.14,.08,0],[48,0,0,0,0]
]);
export function sampleMotion(beat){
 let i=0;while(i<motionScore.length-2&&beat>motionScore[i+1][0])i++;
 const a=motionScore[i],b=motionScore[i+1],q=Math.max(0,Math.min(1,(beat-a[0])/(b[0]-a[0]))),t=q*q*(3-2*q);
 const lerp=(x,y)=>x+(y-x)*t;
 return {bend:lerp(a[1],b[1]),reach:lerp(a[2],b[2]),sway:lerp(a[3],b[3]),light:q<.5?a[4]:b[4]}
}
