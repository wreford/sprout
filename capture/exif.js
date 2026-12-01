/* Small JPEG EXIF reader. No libraries. Returns a plain object or null.
   Reads IFD0, the Exif sub-IFD and the GPS IFD; unknown tags are skipped. */
(function (g) {
  'use strict';
  var IFD0 = { 0x010F: 'Make', 0x0110: 'Model', 0x0112: 'Orientation', 0x0131: 'Software', 0x0132: 'DateTime', 0x013B: 'Artist', 0x8769: '_exif', 0x8825: '_gps' };
  var EXIF = { 0x9003: 'DateTimeOriginal', 0x9004: 'DateTimeDigitized', 0x9010: 'OffsetTime', 0x9011: 'OffsetTimeOriginal', 0x9290: 'SubSecTime', 0x9291: 'SubSecTimeOriginal',
    0x829A: 'ExposureTime', 0x829D: 'FNumber', 0x8827: 'ISO', 0x920A: 'FocalLength', 0xA405: 'FocalLengthIn35mmFilm', 0xA002: 'PixelXDimension', 0xA003: 'PixelYDimension',
    0xA433: 'LensMake', 0xA434: 'LensModel', 0x9209: 'Flash', 0xA420: 'ImageUniqueID' };
  var GPS = { 0: 'GPSVersionID', 1: 'GPSLatitudeRef', 2: 'GPSLatitude', 3: 'GPSLongitudeRef', 4: 'GPSLongitude', 5: 'GPSAltitudeRef', 6: 'GPSAltitude',
    7: 'GPSTimeStamp', 12: 'GPSSpeedRef', 13: 'GPSSpeed', 16: 'GPSImgDirectionRef', 17: 'GPSImgDirection', 18: 'GPSMapDatum', 29: 'GPSDateStamp', 31: 'GPSHPositioningError' };
  var SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

  function readTag(v, entry, tiff, le) {
    var type = v.getUint16(entry + 2, le), count = v.getUint32(entry + 4, le);
    var sz = SIZE[type]; if (!sz) return undefined;
    var total = sz * count;
    var off = total > 4 ? tiff + v.getUint32(entry + 8, le) : entry + 8;
    if (off + total > v.byteLength) return undefined;
    var out = [], i;
    if (type === 2) {
      var s = '';
      for (i = 0; i < count; i++) { var c = v.getUint8(off + i); if (!c) break; s += String.fromCharCode(c); }
      return s.trim();
    }
    for (i = 0; i < count && i < 64; i++) {
      if (type === 1 || type === 7) out.push(v.getUint8(off + i));
      else if (type === 3) out.push(v.getUint16(off + i * 2, le));
      else if (type === 4) out.push(v.getUint32(off + i * 4, le));
      else if (type === 9) out.push(v.getInt32(off + i * 4, le));
      else if (type === 5 || type === 10) {
        var n = type === 5 ? v.getUint32(off + i * 8, le) : v.getInt32(off + i * 8, le);
        var d = type === 5 ? v.getUint32(off + i * 8 + 4, le) : v.getInt32(off + i * 8 + 4, le);
        out.push(d ? n / d : 0);
      }
    }
    return out.length === 1 ? out[0] : out;
  }

  function readIfd(v, tiff, ifdOff, le, names, into) {
    var start = tiff + ifdOff;
    if (start + 2 > v.byteLength) return;
    var n = v.getUint16(start, le);
    for (var i = 0; i < n; i++) {
      var e = start + 2 + i * 12;
      if (e + 12 > v.byteLength) break;
      var tag = v.getUint16(e, le), name = names[tag];
      if (!name) continue;
      var val = readTag(v, e, tiff, le);
      if (val !== undefined) into[name] = val;
    }
  }

  function dms(a, ref) {
    if (!Array.isArray(a) || a.length < 3) return null;
    var d = a[0] + a[1] / 60 + a[2] / 3600;
    return (ref === 'S' || ref === 'W') ? -d : d;
  }

  function parse(buf) {
    var v = new DataView(buf);
    if (v.byteLength < 4 || v.getUint16(0) !== 0xFFD8) return null;
    var p = 2;
    while (p + 4 <= v.byteLength) {
      if (v.getUint8(p) !== 0xFF) return null;
      var marker = v.getUint8(p + 1);
      if (marker === 0xDA || marker === 0xD9) return null; // start of scan: no EXIF before it
      var len = v.getUint16(p + 2);
      if (marker === 0xE1 && p + 10 < v.byteLength && v.getUint32(p + 4) === 0x45786966 && v.getUint16(p + 8) === 0) {
        var tiff = p + 10;
        var bo = v.getUint16(tiff), le = bo === 0x4949;
        if (!le && bo !== 0x4D4D) return null;
        if (v.getUint16(tiff + 2, le) !== 42) return null;
        var raw = {};
        readIfd(v, tiff, v.getUint32(tiff + 4, le), le, IFD0, raw);
        var exif = {}, gps = {};
        if (raw._exif) readIfd(v, tiff, raw._exif, le, EXIF, exif);
        if (raw._gps) readIfd(v, tiff, raw._gps, le, GPS, gps);
        delete raw._exif; delete raw._gps;
        var out = Object.assign({}, raw, exif);
        if (Object.keys(gps).length) {
          out.GPS = gps;
          var lat = dms(gps.GPSLatitude, gps.GPSLatitudeRef), lon = dms(gps.GPSLongitude, gps.GPSLongitudeRef);
          if (lat != null && lon != null) {
            out.GPSDecimal = { latitude: +lat.toFixed(7), longitude: +lon.toFixed(7) };
            if (typeof gps.GPSAltitude === 'number') out.GPSDecimal.altitude_m = +(gps.GPSAltitudeRef === 1 ? -gps.GPSAltitude : gps.GPSAltitude).toFixed(2);
          }
        }
        return out;
      }
      p += 2 + len;
    }
    return null;
  }

  g.readExif = function (blob) {
    // EXIF sits near the start; 256 KB covers it with room to spare
    return blob.slice(0, 262144).arrayBuffer().then(function (b) {
      try { return parse(b); } catch (e) { return { error: 'EXIF could not be read: ' + e.message }; }
    });
  };
})(window);
