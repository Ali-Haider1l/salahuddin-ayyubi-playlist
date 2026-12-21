import fs from "node:fs/promises";
const path="webos-app/episodes.json";
const episodes=JSON.parse(await fs.readFile(path,"utf8"));
if(!Array.isArray(episodes)||episodes.length!==30)throw new Error("Expected exactly 30 episode records");
async function fetchSource(ep){
 const response=await fetch(ep.providerUrl,{headers:{"user-agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36","accept":"text/html,application/xhtml+xml"} ,signal:AbortSignal.timeout(25000)});
 if(!response.ok)throw new Error("Episode "+ep.number+" provider returned HTTP "+response.status);
 const html=await response.text();
 const match=html.match(/<source\\b[^>]*\\bsrc=["']([^"']+\\.m3u8(?:\\?[^"']*)?)["']/i)||html.match(/["'](https:\\/\\/cdn[^"']+\\.m3u8\\?[^"']+)["']/i);
 if(!match)throw new Error("No direct HLS source found for episode "+ep.number);
 return match[1].replace(/&amp;/g,"&").replace(/\\\\u0026/g,"&");
}
const updated=[];
for(const ep of episodes){
 let lastError;
 for(let attempt=1;attempt<=3;attempt++){
  try{updated.push({...ep,streamUrl:await fetchSource(ep)});lastError=null;break;}
  catch(error){lastError=error;if(attempt<3)await new Promise(resolve=>setTimeout(resolve,1500*attempt));}
 }
 if(lastError)throw lastError;
}
const playlist="#EXTM3U\\n"+updated.map(ep=>`#EXTINF:-1 tvg-name="${ep.title}" group-title="Salahuddin Ayyubi",${ep.title}\\n${ep.streamUrl}`).join("\\n")+"\\n";
await fs.writeFile(path,JSON.stringify(updated,null,2)+"\\n");
await fs.writeFile("playlist.m3u",playlist);
console.log("Refreshed "+updated.length+" direct HLS episode URLs.");
