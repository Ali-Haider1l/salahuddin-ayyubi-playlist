import fs from "node:fs";
import assert from "node:assert/strict";
const root="webos-app";
const app=JSON.parse(fs.readFileSync(root+"/appinfo.json","utf8"));
const episodes=JSON.parse(fs.readFileSync(root+"/episodes.json","utf8"));
assert.equal(app.id,"com.ashika.salahuddin");
assert.equal(app.main,"index.html");
assert.equal(app.version,"1.2.2");
assert.equal(episodes.length,30);
assert.deepEqual(episodes.map(x=>x.number),Array.from({length:30},(_,i)=>i+1));
for(const ep of episodes){
 assert.match(ep.providerUrl,/^https:\/\/play\.niazitv\.pk\/play\?data=/);
 assert.match(ep.streamUrl,/^https:\/\/cdn4\.niazitv\.pk\/.+\.m3u8\?token=/);
 assert.ok(ep.title&&ep.title.length>0);
}
const html=fs.readFileSync(root+"/index.html","utf8");
assert.match(html,/<iframe[^>]+id="provider"/);
assert.match(html,/<video[^>]+id="episode-video"[^>]+controls/);
assert.match(html,/app\.js/);
const appJs=fs.readFileSync(root+"/app.js","utf8");
assert.match(appJs,/episodeVideo\.addEventListener\("error"/);\nassert.match(appJs,/function moveRemoteFocus\(direction\)/);\nassert.match(appJs,/Built-in Salahuddin Ayyubi playlist loaded/);\nassert.match(appJs,/group:"Salahuddin Ayyubi"/);\nassert.match(appJs,/var builtIn=episodes\.filter/);\nassert.match(appJs,/key===415\|\|key===19\|\|key===179/);\nassert.match(appJs,/key===461\|\|key===27/);
console.log("PASS: metadata, 30 direct HLS episodes, native video controls and provider fallback");
