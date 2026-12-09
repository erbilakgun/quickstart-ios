import fs from 'fs';
import {feature} from 'topojson-client';
import {geoNaturalEarth1, geoPath, geoGraticule10} from 'd3-geo';
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-110m.json'));
const fc = feature(topo, topo.objects.countries);
const W=1000,H=520;
const proj = geoNaturalEarth1().fitExtent([[8,8],[W-8,H-8]],{type:'Sphere'});
const path = geoPath(proj).digits(1);
const countries = fc.features.map(f=>[f.id||'', f.properties.name, path(f)]).filter(c=>c[2]);
const sphere = path({type:'Sphere'});
const grat = path(geoGraticule10());
const ap = JSON.parse(fs.readFileSync('airports.json'));
const rows=[];
for (const v of Object.values(ap)) { if(!v.iata || !/^[A-Z0-9]{3}$/.test(v.iata)) continue;
  const clean=s=>(s||'').replace(/[|;]/g,' ').trim();
  rows.push([v.iata, (+v.lat).toFixed(3)*1, (+v.lon).toFixed(3)*1, clean(v.name), clean(v.city), v.country].join('|')); }
rows.sort();
const out = `/* Generated geo data: Natural Earth 110m countries (public domain, via world-atlas ISC) and
   airport list from github.com/mwgg/Airports (MIT). Projection: Natural Earth I. */
var WMSVG_GEO = {
  width: ${W}, height: ${H}, scale: ${proj.scale()}, tx: ${proj.translate()[0]}, ty: ${proj.translate()[1]},
  sphere: ${JSON.stringify(sphere)},
  graticule: ${JSON.stringify(grat)},
  countries: ${JSON.stringify(countries)},
  airports: ${JSON.stringify(rows.join(';'))}
};
`;
fs.writeFileSync('geo.js', out);
console.log(proj.scale(), proj.translate(), proj([28.73,41.26]), countries.length, rows.length, (out.length/1024|0)+'KB');
