// Planning-screen geometry in site metres (+X local east, +Y local north). No real
// wetland, habitat, archaeological, utility or regulatory dataset is represented.
import { geoOf, localOf } from '../../engine/geo.js';

const source = 'Harbour Island fictional screening scenario';
const date = '2026-12-20';
const make = (id, name, colour, description, features) => ({ id, name, colour, description, source, date, features });
const polygon = (name, coordinates) => ({ name, geometry: { type:'Polygon', coordinates:[[...coordinates, coordinates[0]]] } });
const line = (name, coordinates) => ({ name, geometry: {type:'LineString', coordinates} });

export const screenings = [
  make('water','Water and shoreline','#2387b4','Illustrative lake area; not a shoreline survey or water limit.',[
    polygon('Harbour water overview',[[-680,-410],[730,-410],[790,325],[640,335],[525,263],[427,219],[411,81],[-426,81],[-490,227],[-700,264]])]),
  make('zoning','Zoning / land use','#9076ad','Made-up land-use zones, not a zoning by-law map.',[
    polygon('Concept industrial and logistics',[[-435,137],[-89,144],[-72,244],[-390,260]]),
    polygon('Concept waterfront mixed use',[[133,-205],[359,-204],[429,-79],[142,-69]])]),
  make('wetlands','Wetlands','#2b8475','Broad fictional screening polygons. Not delineated wetlands.',[
    polygon('West marsh screening area',[[-432,64],[-349,40],[-295,72],[-310,127],[-380,148],[-440,107]]),
    polygon('South pocket screening area',[[35,-265],[131,-275],[188,-235],[139,-197],[72,-202]])]),
  make('habitat','Species-at-risk habitat','#3f7d31','Broad hypothetical habitat envelope only; no species or occurrence locations.',[
    polygon('Western habitat review envelope',[[-475,11],[-304,-31],[-221,53],[-232,171],[-414,190],[-488,112]])]),
  make('archaeology','Archaeology','#b04769','Broad fictional archaeological review areas; no known sites, finds, or sensitive coordinates.',[
    polygon('Mainland review envelope',[[-183,676],[94,680],[136,905],[-133,931],[-221,803]])]),
  make('roads','Roads and access','#7a5523','Indicative access network; not access permission or routing advice.',[
    line('Service spine',[[-371,176],[-204,164],[-33,158],[150,143],[362,162]]),
    line('Site access loop',[[338,160],[371,69],[361,-65],[179,-89],[-36,-91],[-206,-71],[-339,-39],[-371,176]])]),
  make('utilities','Utilities','#cc641e','Indicative corridors, not verified locations or utility locates.',[
    line('Concept distribution corridor',[[-360,146],[-211,138],[-62,124],[90,113],[215,108],[344,134]]),
    line('Concept branch corridor',[[93,113],[97,62],[91,-53],[162,-118]])]),
  make('boundary','Screening boundaries and laydown','#725096','Synthetic planning extents, distinct from the model’s native work areas.',[
    polygon('South laydown option',[[-188,-171],[-76,-174],[-67,-108],[-183,-104]]),
    polygon('North logistics review area',[[92,174],[252,180],[243,252],[93,246]])]),
];

const isObject = x => !!x && typeof x === 'object' && !Array.isArray(x);
const clean = (s, n) => typeof s === 'string' ? s.trim().slice(0,n) : '';
const numeric = a => typeof a === 'number' && Number.isFinite(a);
export const metresFromLonLat = (anchor, pos) => { const [x,z] = localOf(anchor,pos[1],pos[0]); return [x/1000,-z/1000]; };
export const lonLatFromMetres = (anchor, pos) => geoOf(anchor,pos[0]*1000,-pos[1]*1000).reverse();
const convert = (g, fn) => {
  const c = g.coordinates, map = a => a.map(fn), poly = a => a.map(map);
  const coordinates = ({
    Point: () => fn(c), MultiPoint: () => map(c), LineString: () => map(c),
    MultiLineString: () => poly(c), Polygon: () => poly(c), MultiPolygon: () => c.map(poly),
  })[g.type]?.();
  if (!coordinates) throw new Error('Use Point, MultiPoint, LineString, MultiLineString, Polygon or MultiPolygon geometry.');
  return {type:g.type, coordinates};
};
export const mapGeometry = convert;

export function parseGeoJSON(obj, anchor) {
  if (!isObject(obj) || obj.crs) throw new Error('Use RFC 7946 GeoJSON in WGS 84 longitude, latitude, with no legacy CRS.');
  const input = obj.type==='FeatureCollection' ? obj.features : obj.type==='Feature' ? [obj] : [{type:'Feature',geometry:obj}];
  if (!Array.isArray(input) || !input.length || input.length>1500) throw new Error('Import 1–1,500 GeoJSON features per file.');
  let count=0;
  function pos(p) {
    if (++count>50000) throw new Error('Geometry exceeds 50,000 vertices.');
    if (!Array.isArray(p) || p.length<2 || p.length>3 || !p.every(numeric) || Math.abs(p[0])>180 || Math.abs(p[1])>85.05112878)
      throw new Error('Positions must be numeric [longitude, latitude] in the supported map extent (optional elevation).');
    const [x,y] = metresFromLonLat(anchor,p);
    if (!numeric(x) || !numeric(y) || Math.hypot(x,y)>30000) throw new Error('A coordinate is more than 30 km from this model’s anchor. Check the site and coordinate order.');
    return p.slice();
  }
  const seq = (a,min,f) => { if (!Array.isArray(a) || a.length<min) throw new Error('Empty or incomplete geometry.'); return a.map(f); };
  const ring = a => { const q=seq(a,4,pos), f=q[0], l=q.at(-1); if (f.length!==l.length || f.some((x,i)=>x!==l[i])) throw new Error('Polygon rings must be closed.'); return q };
  const polygon = a => seq(a,1,ring), line = a => seq(a,2,pos);
  const shapes = { Point:pos, MultiPoint:a=>seq(a,1,pos), LineString:line, MultiLineString:a=>seq(a,1,line), Polygon:polygon, MultiPolygon:a=>seq(a,1,polygon) };
  return input.map((f,i) => {
    const g=f?.geometry, fn = g && Object.hasOwn(shapes,g.type) ? shapes[g.type] : null;
    if (f?.type!=='Feature' || f.crs || g?.crs || !fn) throw new Error('Only non-null GeoJSON Point, LineString, Polygon and corresponding Multi geometries are supported.');
    return {name:clean(f.properties?.name,100)||clean(f.properties?.title,100)||`Feature ${i+1}`,geometry:{type:g.type,coordinates:fn(g.coordinates)}};
  });
}
export function exportGeoJSON(layers, anchor) {
  return {type:'FeatureCollection',features:layers.flatMap(l=>l.features.map(f=>({
    type:'Feature',
    properties:{name:f.name, layer:l.name, source:l.source, date:l.date, origin:l.imported?'user import (unverified)':'synthetic screening example'},
    geometry:l.imported?f.geometry:convert(f.geometry,p=>lonLatFromMetres(anchor,p)),
  })))};
}
