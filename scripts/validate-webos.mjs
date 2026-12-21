import fs from "node:fs";
import assert from "node:assert/strict";
const root="webos-app";
const app=JSON.parse(fs.readFileSync(root+"/appinfo.json","utf8"));
const episodes=JSON.parse(fs.readFileSync(root+"/episodes.json","utf8"));
assert.equal(app.id,"com.ashika.salahuddin");
assert.equal(app.main,"index.html");
assert.equal(app.version,"1.1.0");
assert.equal(episodes.length,30);
assert.deepEqual(episodes.map(x=>x.number),Array.from({length:30},(_,i)=>i+1));
for(const ep of episodes){assert.match(ep.providerUrl,/^https:\/\/play\.niazitv\.pk\/play\?data=/);assert.ok(ep.title&&ep.title.length>0);}
const html=fs.readFileSync(root+"/index.html","utf8");
assert.match(html,/<iframe[^>]+id="provider"/);\nassert.match(html,/<video[^>]+id="episode-video"[^>]+controls/);\nassert.ok(episodes.every(x=>/^https:\/\/cdn4\\.niazitv\\.pk\\/.+\\.m3u8\\?token=/.test(x.streamUrl)));
assert.match(html,/app\.js/);
console.log("PASS: metadata, 30 episodes, provider URL format and player shell");
