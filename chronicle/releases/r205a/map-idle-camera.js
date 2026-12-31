// The scene remains a stable parent for independent high-resolution and
// animated layers. The physical board never drifts beneath touch targets.
const NO_CAMERA=Object.freeze({refresh(){},activity(){}});
export function createMapIdleCamera(canvas){
 const frame=canvas?.parentElement,doc=canvas?.ownerDocument;
 if(!frame?.classList?.contains('map-frame')||!doc?.createElement)return NO_CAMERA;
 const scene=doc.createElement('div');scene.className='map-scene';
 frame.insertBefore(scene,canvas);scene.append(canvas);
 return NO_CAMERA;
}
