// Keep browser DOM work proportional to the viewport, not project history.
export const pageSlice=(rows,start=0,size=40)=>{const last=Math.max(0,Math.floor((rows.length-1)/size)*size),offset=Math.min(last,Math.max(0,Math.floor(start/size)*size));return {rows:rows.slice(offset,offset+size),offset,total:rows.length,prev:offset>0,next:offset+size<rows.length}};
export function mapGroups(rows,view,width,height,selected='',cellPx=48){
 if(!(width>0&&height>0&&view.w>0&&view.h>0))return [];
 const unit=Math.max(view.w/width,view.h/height)*cellPx, cells=new Map(), single=[];
 for(const r of rows){
  if(!r.gps)continue;const x=r.gps.x,y=-r.gps.y;
  if(!Number.isFinite(x+y))continue;
  if(r.key===selected){single.push({x,y,rows:[r],selected:true});continue}
  if(x<view.x-unit||x>view.x+view.w+unit||y<view.y-unit||y>view.y+view.h+unit)continue;
  const key=Math.floor((x-view.x)/unit)+':'+Math.floor((y-view.y)/unit);
  let group=cells.get(key);if(!group){group={x:0,y:0,rows:[]};cells.set(key,group)}
  group.rows.push(r);group.x+=x;group.y+=y;
 }
 return [...cells.values()].map(g=>({...g,x:g.x/g.rows.length,y:g.y/g.rows.length,selected:false})).concat(single);
}
