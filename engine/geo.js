// The local frame and the Earth, one copy for Xtrůd's GIS (parametricIDE/gis.js) and the store's SQL functions
// (store-worker.js). A model has one anchor (latitude, longitude, and turn: the bearing its plan's north points to);
// everything else is worked out from it. A point in the model (x, z in millimetres: +X plan east, -Z plan north) and its
// latitude and longitude, through the anchor. Flat about the anchor, but on the WGS 84 ellipsoid's own radii there (a
// degree north is shorter at the equator than at the pole, and a degree east shrinks with the latitude): good to
// centimetres across a site of a few kilometres. One sphere for both would be off by a tenth of a percent, a metre in a kilometre.
const R = 6378137, RAD = Math.PI / 180, E2 = 0.00669437999014;
const radii = lat => { const s = Math.sin(lat * RAD), w = Math.sqrt(1 - E2 * s * s); return { north: R * (1 - E2) / (w * w * w), east: R / w * Math.cos(lat * RAD) }; };
export function geoOf(anchor, x, z) {
  const t = (anchor.turn || 0) * RAD, e = x / 1000, n = -z / 1000, r = radii(anchor.latitude);
  const east = e * Math.cos(t) + n * Math.sin(t), north = n * Math.cos(t) - e * Math.sin(t);
  return [anchor.latitude + north / r.north / RAD, anchor.longitude + east / r.east / RAD];
}
export function localOf(anchor, lat, lon) {
  const t = (anchor.turn || 0) * RAD, r = radii(anchor.latitude), north = (lat - anchor.latitude) * RAD * r.north, east = (lon - anchor.longitude) * RAD * r.east;
  const e = east * Math.cos(t) - north * Math.sin(t), n = east * Math.sin(t) + north * Math.cos(t);
  return [e * 1000, -n * 1000];
}
// metres between two places on the Earth (haversine, on the Earth's mean radius: within half a percent anywhere)
export function metresBetween(a, b) {
  const dl = (b[0] - a[0]) * RAD, dn = (b[1] - a[1]) * RAD, h = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.sin(dn / 2) ** 2;
  return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
}
// the same for SQL, in site metres (x plan east, y plan north) with the anchor as JSON ({latitude, longitude, turn}, a
// site row's data): site_x, site_y, site_lat, site_lon, metres_between. Deterministic; null for anything unreadable.
const anchorOf = a => { try { const o = typeof a === "string" ? JSON.parse(a) : null; return o && isFinite(o.latitude) && isFinite(o.longitude) ? o : null; } catch (e) { return null; } };
const sure = f => (...v) => { if (v.some(x => x == null || x === "")) return null; const r = f(...v); return r == null || !isFinite(r) ? null : r; };
export const SQL_FUNCTIONS = {
  site_x: sure((lat, lon, a) => (a = anchorOf(a)) && localOf(a, +lat, +lon)[0] / 1000),
  site_y: sure((lat, lon, a) => (a = anchorOf(a)) && -localOf(a, +lat, +lon)[1] / 1000),
  site_lat: sure((x, y, a) => (a = anchorOf(a)) && geoOf(a, x * 1000, -y * 1000)[0]),
  site_lon: sure((x, y, a) => (a = anchorOf(a)) && geoOf(a, x * 1000, -y * 1000)[1]),
  metres_between: sure((la, lo, lb, mb) => metresBetween([+la, +lo], [+lb, +mb])),
  // metres from a point to a box, on plan (0 inside it)
  box_metres: sure((x, y, x0, x1, y0, y1) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1))),
};
// The store's spatial tables (decision 52). The truth is records: a model's site row (model-sites: its anchor, written
// by Xtrůd from the Sprout source), its elements (model-elements: box in site metres, x east and y north on plan, z
// up; rebuilt by every build) and PULSE's field reports (field-reports: the raw fix and the photo's own position,
// never overwritten). The rest is derived and kept in step by triggers (decision 49): an R-tree of elements, one of
// reports (each one's box grown by its accuracy, in each model frame of its project, so moving an anchor re-places
// them), and report_about, the links people confirmed (a report's about list). Any of them may be dropped.
// A position that doesn't say how sure it is counts as ±10 m.
const at = (k, f) => `when new.kind = '${k}' begin ${f} end;`;
export const GIS_SQL = `
create virtual table if not exists elements_rt using rtree(rid, min_x, max_x, min_y, max_y, min_z, max_z, +model, +id);
create virtual table if not exists reports_rt using rtree(rid, min_x, max_x, min_y, max_y, +model, +id);
create table if not exists report_about(report text not null, model text not null, element text not null, how text, primary key(report, model, element)) without rowid;
create view if not exists sites as select id model, data->>'project' project, data->>'latitude' latitude, data->>'longitude' longitude, coalesce(data->>'turn', 0) turn, data->'storeys' storeys, data anchor from records where kind = 'model-sites';
create view if not exists elements as select data->>'model' model, data->>'element' id, data->>'part' part, data->>'ifc' ifc, data->>'uniformat' uniformat, data->>'storey' storey, data->>'package' package, data->>'tag' tag,
  data->'box'->>0 min_x, data->'box'->>1 max_x, data->'box'->>2 min_y, data->'box'->>3 max_y, data->'box'->>4 min_z, data->'box'->>5 max_z from records where kind = 'model-elements';
create view if not exists field_reports as select id, data->>'type' type, data->>'title' title, data->>'project' project, data->>'at' at, data->>'level' level, data->>'location' location,
  coalesce(data->>'$.fix.latitude', data->>'$.photo.latitude') latitude, coalesce(data->>'$.fix.longitude', data->>'$.photo.longitude') longitude,
  case when data->>'$.fix.latitude' is not null then coalesce(data->>'$.fix.accuracy', 10) when data->>'$.photo.latitude' is not null then coalesce(data->>'$.photo.accuracy', 10) end accuracy,
  case when data->>'$.fix.latitude' is not null then 'gps' when data->>'$.photo.latitude' is not null then 'photo' end position, data->>'$.photo.name' photo, data from records where kind = 'field-reports';
create view if not exists report_where as select r.id report, s.model, site_x(r.latitude, r.longitude, s.anchor) x, site_y(r.latitude, r.longitude, s.anchor) y, r.accuracy from field_reports r join sites s on s.project = r.project where r.latitude is not null;
create view if not exists near as select *, case when (report, model, element) in (select report, model, element from report_about) then 'confirmed' else 'maybe' end status from (
  select t.id report, t.model, e.id element, box_metres((t.min_x + t.max_x) / 2, (t.min_y + t.max_y) / 2, e.min_x, e.max_x, e.min_y, e.max_y) metres, (t.max_x - t.min_x) / 2 accuracy
  from reports_rt t join elements_rt e on e.model = t.model and e.max_x >= t.min_x and e.min_x <= t.max_x and e.max_y >= t.min_y and e.min_y <= t.max_y) where metres <= accuracy;
-- a record written again is taken out first (so its derived rows go, by the triggers below), then put back in
create trigger if not exists derived_again before insert on records when new.kind in ('model-elements', 'field-reports', 'model-sites') and exists (select 1 from records where kind = new.kind and id = new.id)
  begin delete from records where kind = new.kind and id = new.id; end;
-- an element's R-tree row is found by its key (an R-tree can't index its other columns, so a search by model and id
-- read the whole tree for every row taken out: minutes for a model of 10,000 parts)
create table if not exists elements_key(model text not null, id text not null, rid integer not null, primary key(model, id)) without rowid;
insert or ignore into elements_key select model, id, rid from elements_rt;
drop trigger if exists elements_in; drop trigger if exists elements_out;
create trigger elements_in after insert on records ${at("model-elements", `insert into elements_rt(min_x, max_x, min_y, max_y, min_z, max_z, model, id)
  select b->>0, b->>1, b->>2, b->>3, b->>4, b->>5, new.data->>'model', new.data->>'element' from (select new.data->'box' b);
  insert or replace into elements_key values(new.data->>'model', new.data->>'element', last_insert_rowid());`)}
create trigger elements_out after delete on records when old.kind = 'model-elements' begin
  delete from elements_rt where rid = (select rid from elements_key where model = old.data->>'model' and id = old.data->>'element');
  delete from elements_key where model = old.data->>'model' and id = old.data->>'element'; end;
create trigger if not exists reports_in after insert on records ${at("field-reports", `insert or ignore into report_about select new.id, value->>'model', value->>'element', value->>'how' from json_each(new.data, '$.about');
  insert into reports_rt(min_x, max_x, min_y, max_y, model, id) select x - accuracy, x + accuracy, y - accuracy, y + accuracy, model, report from report_where where report = new.id and x is not null;`)}
create trigger if not exists reports_out after delete on records when old.kind = 'field-reports' begin delete from reports_rt where id = old.id; delete from report_about where report = old.id; end;
create trigger if not exists sites_in after insert on records ${at("model-sites", `insert into reports_rt(min_x, max_x, min_y, max_y, model, id)
  select x - accuracy, x + accuracy, y - accuracy, y + accuracy, model, report from report_where where model = new.id and x is not null;`)}
create trigger if not exists sites_out after delete on records when old.kind = 'model-sites' begin delete from reports_rt where model = old.id; end`;
