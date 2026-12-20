// One source for generic register apps. The host still allows ordinary source
// URLs for edited pages or unknown future app files; no guaranteed 404 first.
export const REGISTER_APPS = new Set(['fleet','modules','standards','factors','requirements','assumptions','decisions','packages','actions','issues','inventory','permits','field-reports','commitments','risks','safety','lessons','orgs','contacts','pipeline','interactions']);
export function appSourceURL(url) {
 const source=new URL(url), name=source.pathname.match(/\/2\/apps\/([a-z0-9-]+)\.sp$/)?.[1];
 return name&&REGISTER_APPS.has(name)?new URL('register.sp',source).href:source.href;
}
