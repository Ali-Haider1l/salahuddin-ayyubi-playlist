import fs from "node:fs";
import assert from "node:assert/strict";
const root="webos-app";
const meta=JSON.parse(fs.readFileSync(root+"/appinfo.json","utf8"));
const episodes=JSON.parse(fs.readFileSync(root+"/episodes.json","utf8"));
assert.equal(meta.id,"com.ashika.salahuddin");
assert.equal(meta.main,"index.html");
assert.equal(meta.version,"1.2.3");
assert.equal(episodes.length,30);
assert.deepEqual(episodes.map(x=>x.number),Array.from({length:30},(_,i)=>i+1));
for(const ep of episodes){
 assert.match(ep.providerUrl,/^https:\/\/play\.niazitv\.pk\/play\?data=/);
 assert.match(ep.streamUrl,/^https:\/\/cdn4\.niazitv\.pk\/.+\.m3u8\?token=/);
 assert.ok(ep.title&&ep.title.length>0);
}
const html=fs.readFileSync(root+"/index.html","utf8");
for(const id of ["episode-video","iptv-video","episode-rewind","episode-forward","episode-play","episode-seek","episode-fullscreen","iptv-rewind","iptv-forward","iptv-play","iptv-seek","iptv-fullscreen"])assert.ok(html.includes('id="'+id+'"'),"missing control "+id);
assert.match(html,/<video[^>]+controls/);
assert.match(html,/aria-label="Seek episode"/);
const js=fs.readFileSync(root+"/app.js","utf8");
assert.match(js,/function bindMediaControls/);
assert.match(js,/currentTime\|\|0\)-10/);
assert.match(js,/currentTime\|\|0\)\+10/);
assert.match(js,/function moveRemoteFocus/);
assert.match(js,/Built-in Salahuddin Ayyubi playlist loaded/);
assert.match(js,/key===415\|\|key===19\|\|key===179/);
assert.match(js,/key===461\|\|key===27/);
console.log("PASS: 30 episode records, native controls, rewind/forward, play/pause, seek, fullscreen and remote navigation");
