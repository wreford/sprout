import {modelData,modelReports} from './site-inspect-model.js';
// A field capture changes the observation layer, not six megabytes of
// immutable model geometry. Schedule or design changes still rebuild.
export const GEOMETRY_KINDS=['model-elements','components','laydown'];
const rebuildKinds=new Set(['activities','model-sites',...GEOMETRY_KINDS]);
export function updateCampModel(db,site,model,changed){
 if(!model||changed.some(k=>rebuildKinds.has(k)))return {model:modelData(db,site),geometryChanged:true};
 if(changed.includes('messages')||changed.includes('field-reports'))return {model:{...model,reports:modelReports(db,site)},geometryChanged:false};
 return {model,geometryChanged:false};
}
