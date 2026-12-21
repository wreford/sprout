import {locatedReports} from './camp-workflow-model.js';
import {modelData,modelReports} from './site-inspect-model.js';
// A field capture changes the observation layer, not six megabytes of
// immutable model geometry. Schedule or design changes still rebuild.
export const GEOMETRY_KINDS=['model-elements','components','laydown'];
const rebuildKinds=new Set(['activities','model-sites',...GEOMETRY_KINDS]);
export function updateCampModel(db,site,model,changed){
 if(!model||changed.some(k=>rebuildKinds.has(k))){const next=modelData(db,site);return {model:{...next,reports:locatedReports(next.reports,next.rows)},geometryChanged:true}}
 if(changed.includes('messages')||changed.includes('field-reports'))return {model:{...model,reports:locatedReports(modelReports(db,site),model.rows)},geometryChanged:false};
 return {model,geometryChanged:false};
}
