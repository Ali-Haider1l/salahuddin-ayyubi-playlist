(function(){
"use strict";
var episodes=[],selected=-1,channels=[],selectedChannel=-1,favorites={},showFavorites=false;
var $=function(id){return document.getElementById(id);};
var frame=$("provider"),wrap=$("player-wrap"),status=$("status"),episodeVideo=$("episode-video"),video=$("iptv-video"),iptvWrap=$("iptv-player-wrap");
function setStatus(message){status.textContent=message||"";}
function safeStore(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch(e){}}
function readStore(key,fallback){try{var value=localStorage.getItem(key);return value?JSON.parse(value):fallback;}catch(e){return fallback;}}
function showView(name){
 var iptv=name==="iptv";
 $("episodes-view").classList.toggle("active",!iptv);$("iptv-view").classList.toggle("active",iptv);
 $("tab-episodes").classList.toggle("active",!iptv);$("tab-iptv").classList.toggle("active",iptv);
 if(!iptv){try{video.pause();}catch(e){}}
}
function renderEpisodes(filter){
 var list=$("episodes");list.innerHTML="";
 episodes.forEach(function(ep,index){
  if(filter&&ep.title.toLowerCase().indexOf(filter.toLowerCase())===-1)return;
  var button=document.createElement("button");button.className="episode"+(index===selected?" active":"");
  var number=document.createElement("span");number.className="number";number.textContent=String(ep.number);
  var title=document.createElement("span");title.className="ep-title";title.textContent=ep.title;
  button.appendChild(number);button.appendChild(title);button.addEventListener("click",function(){playEpisode(index);});list.appendChild(button);
 });
}
function playEpisode(index){
 if(index<0||index>=episodes.length)return;
 selected=index;var ep=episodes[index];$("now-title").textContent=ep.title;
 $("previous").disabled=index===0;$("next").disabled=index===episodes.length-1;$("open-provider").disabled=false;
 $("open-provider").onclick=function(){window.open(ep.providerUrl,"_blank");};
 frame.src="about:blank";episodeVideo.pause();episodeVideo.removeAttribute("src");episodeVideo.load();
 if(ep.streamUrl){
  wrap.classList.add("active","hls-active");episodeVideo.src=ep.streamUrl;episodeVideo.load();
  setStatus("Loading direct HLS stream for "+ep.title+"…");
  try{var result=episodeVideo.play();if(result&&result.catch)result.catch(function(){setStatus("HLS autoplay was blocked or the stream expired. Press Play or open the provider page.");});}
  catch(e){setStatus("HLS playback could not start. Open the provider page.");}
 }else{
  wrap.classList.remove("hls-active");frame.src=ep.providerUrl;wrap.classList.add("active");
  setStatus("Opened provider player for "+ep.title+".");
 }
 renderEpisodes($("search").value);
}
function moveEpisode(delta){var next=selected+delta;if(next>=0&&next<episodes.length)playEpisode(next);}
function toggleFullscreen(element){
 if(element.classList.contains("fullscreen")){element.classList.remove("fullscreen");return;}
 element.classList.add("fullscreen");
 var request=element.requestFullscreen||element.webkitRequestFullscreen;
 if(request){try{var result=request.call(element);if(result&&result.catch)result.catch(function(){});}catch(e){}}
}
function back(){
 if(wrap.classList.contains("fullscreen")){wrap.classList.remove("fullscreen");return;}
 if(iptvWrap.classList.contains("fullscreen")){iptvWrap.classList.remove("fullscreen");return;}
 if($("iptv-view").classList.contains("active")){showView("episodes");return;}
 if(wrap.classList.contains("active")){frame.src="about:blank";episodeVideo.pause();episodeVideo.removeAttribute("src");episodeVideo.load();wrap.classList.remove("active","hls-active");selected=-1;$("now-title").textContent="Select an episode";$("previous").disabled=true;$("next").disabled=true;$("open-provider").disabled=true;renderEpisodes($("search").value);return;}
 if(window.webOS&&window.webOS.platformBack)window.webOS.platformBack();
 else if(window.history.length>1)window.history.back();
}
function renderChannels(){
 var list=$("channel-list"),search=$("channel-search").value.toLowerCase(),group=$("group-filter").value;
 list.innerHTML="";
 var shown=0;
 channels.forEach(function(ch,index){
  if(showFavorites&&!favorites[ch.url])return;
  if(group&&ch.group!==group)return;
  if(search&&ch.name.toLowerCase().indexOf(search)===-1)return;
  shown++;
  var button=document.createElement("button");button.className="channel"+(index===selectedChannel?" active":"");
  if(ch.logo){var img=document.createElement("img");img.className="channel-logo";img.src=ch.logo;img.alt="";img.onerror=function(){this.style.display="none";};button.appendChild(img);}
  var info=document.createElement("span");info.style.minWidth="0";info.style.flex="1";
  var name=document.createElement("span");name.className="channel-name";name.textContent=ch.name;
  var cat=document.createElement("span");cat.className="channel-group";cat.textContent=ch.group||"Other";
  info.appendChild(name);info.appendChild(cat);button.appendChild(info);
  var star=document.createElement("span");star.textContent=favorites[ch.url]?"★":"☆";star.style.color="#e6bd70";star.style.padding="8px";star.addEventListener("click",function(event){event.stopPropagation();if(favorites[ch.url])delete favorites[ch.url];else favorites[ch.url]=true;safeStore("ashika.iptv.favorites",favorites);renderChannels();});button.appendChild(star);
  button.addEventListener("click",function(){playChannel(index);});list.appendChild(button);
 });
 $("channel-count").textContent=shown+" / "+channels.length+" CHANNELS";
 if(!shown){var empty=document.createElement("p");empty.className="empty";empty.textContent=channels.length?"No channels match this filter.":"Import an M3U playlist to start watching.";list.appendChild(empty);}
}
function refreshGroups(){
 var select=$("group-filter"),current=select.value,groups={};
 channels.forEach(function(ch){groups[ch.group||"Other"]=true;});
 select.innerHTML='<option value="">All groups</option>';
 Object.keys(groups).sort().forEach(function(group){var option=document.createElement("option");option.value=group;option.textContent=group;select.appendChild(option);});
 select.value=groups[current]?current:"";
}
function importText(text){
 var parsed=window.AshikaIptvCore.parseM3U(text);
 if(!parsed.length){$("iptv-status").textContent="No valid HTTP/HTTPS channel entries found. Check the M3U playlist.";return false;}
 channels=parsed;selectedChannel=-1;showFavorites=false;
 $("show-all").classList.add("selected");$("show-favs").classList.remove("selected");
 refreshGroups();renderChannels();$("iptv-status").textContent="Loaded "+channels.length+" channels. Select a channel to play.";
 safeStore("ashika.iptv.channels",channels);$("playlist-text").value=text;
 return true;
}
function playChannel(index){
 if(index<0||index>=channels.length)return;
 var ch=channels[index],url=ch.url;
 if(/\.ts(?:$|[?#])/i.test(url)||/^udp:/i.test(url)){
  $("iptv-status").textContent="This stream format is not supported by the LG native player. Use an HLS .m3u8 URL.";return;
 }
 selectedChannel=index;$("channel-title").textContent=ch.name;$("channel-subtitle").textContent=ch.group||"Live channel";
 video.pause();video.removeAttribute("src");video.load();video.src=url;iptvWrap.classList.add("playing");
 $("iptv-status").textContent="Loading "+ch.name+"…";
 try{var result=video.play();if(result&&result.catch)result.catch(function(){ $("iptv-status").textContent="Playback could not start. Press Play on the TV remote or check the stream URL.";});}catch(e){$("iptv-status").textContent="Playback could not start. Check the stream URL and format.";}
 renderChannels();
}
function loadPlaylistUrl(){
 var url=$("playlist-url").value.trim();if(!/^https?:\/\//i.test(url)){$("iptv-status").textContent="Enter a valid HTTP or HTTPS playlist URL.";return;}
 $("iptv-status").textContent="Downloading playlist…";
 fetch(url).then(function(response){if(!response.ok)throw new Error("HTTP "+response.status);return response.text();}).then(function(text){importText(text);}).catch(function(error){$("iptv-status").textContent="Could not fetch playlist ("+error.message+"). The server may block CORS; paste the M3U text instead.";});
}
function formatTime(seconds){
 if(!isFinite(seconds)||seconds<0)return "0:00";
 var s=Math.floor(seconds),m=Math.floor(s/60);return m+":"+String(s%60).padStart(2,"0");
}
function bindMediaControls(prefix,media,container){
 var play=$(prefix+"-play"),seek=$(prefix+"-seek"),time=$(prefix+"-time");
 function update(){
  var duration=media.duration||0,current=media.currentTime||0;
  time.textContent=formatTime(current)+" / "+formatTime(duration);
  if(!seek.matches(":active"))seek.value=duration?String(Math.round(current/duration*1000)):"0";
  play.textContent=media.paused?"▶ PLAY":"Ⅱ PAUSE";
 }
 $(prefix+"-rewind").addEventListener("click",function(){try{media.currentTime=Math.max(0,(media.currentTime||0)-10);}catch(e){}});
 $(prefix+"-forward").addEventListener("click",function(){try{media.currentTime=Math.min(media.duration||Infinity,(media.currentTime||0)+10);}catch(e){}});
 play.addEventListener("click",function(){if(media.paused){var p=media.play();if(p&&p.catch)p.catch(function(){});}else media.pause();});
 seek.addEventListener("input",function(){if(media.duration&&isFinite(media.duration))media.currentTime=media.duration*(Number(seek.value)/1000);});
 ["timeupdate","durationchange","loadedmetadata","play","pause","ended","seeking"].forEach(function(name){media.addEventListener(name,update);});
 $(prefix+"-fullscreen").addEventListener("click",function(){toggleFullscreen(container);});
 update();
}
function channelMove(delta){
 if(!channels.length)return;var index=selectedChannel<0?0:selectedChannel+delta;
 if(index<0)index=0;if(index>=channels.length)index=channels.length-1;playChannel(index);
}
bindMediaControls("episode",episodeVideo,wrap);
bindMediaControls("iptv",video,iptvWrap);
video.addEventListener("error",function(){
 if(selectedChannel>=0)$("iptv-status").textContent="Stream error. This TV supports HLS and compatible media, not raw TS/UDP. Check URL, codec, CORS and provider access.";
});
video.addEventListener("playing",function(){$("iptv-status").textContent="Playing: "+(channels[selectedChannel]?channels[selectedChannel].name:"channel");});
video.addEventListener("waiting",function(){$("iptv-status").textContent="Buffering…";});
$("tab-episodes").addEventListener("click",function(){showView("episodes");});
$("tab-iptv").addEventListener("click",function(){showView("iptv");});
$("previous").addEventListener("click",function(){moveEpisode(-1);});
$("next").addEventListener("click",function(){moveEpisode(1);});
$("fullscreen").addEventListener("click",function(){toggleFullscreen(wrap);});
$("iptv-fullscreen").addEventListener("click",function(){toggleFullscreen(iptvWrap);});
$("back-list").addEventListener("click",back);
$("search").addEventListener("input",function(){renderEpisodes(this.value);});
$("channel-search").addEventListener("input",renderChannels);
$("group-filter").addEventListener("change",renderChannels);
$("show-all").addEventListener("click",function(){showFavorites=false;$("show-all").classList.add("selected");$("show-favs").classList.remove("selected");renderChannels();});
$("show-favs").addEventListener("click",function(){showFavorites=true;$("show-favs").classList.add("selected");$("show-all").classList.remove("selected");renderChannels();});
$("load-url").addEventListener("click",loadPlaylistUrl);
$("import-m3u").addEventListener("click",function(){importText($("playlist-text").value);});
$("save-m3u").addEventListener("click",function(){safeStore("ashika.iptv.channels",channels);safeStore("ashika.iptv.favorites",favorites);$("iptv-status").textContent="Playlist and favourites saved on this TV.";});
$("clear-m3u").addEventListener("click",function(){
 channels=[];selectedChannel=-1;video.pause();video.removeAttribute("src");video.load();iptvWrap.classList.remove("playing");
 $("channel-title").textContent="IPTV Player";$("channel-subtitle").textContent="Load your own M3U or M3U8 playlist.";
 $("playlist-text").value="";safeStore("ashika.iptv.channels",[]);refreshGroups();renderChannels();$("iptv-status").textContent="Playlist cleared.";
});
function remoteFocusable(){
 return Array.prototype.slice.call(document.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function(el){
  if(el.closest('[hidden]'))return false;
  var style=window.getComputedStyle(el),rect=el.getBoundingClientRect();
  return style.display!=="none"&&style.visibility!=="hidden"&&rect.width>0&&rect.height>0&&el.getAttribute("aria-hidden")!=="true";
 });
}
function moveRemoteFocus(direction){
 var items=remoteFocusable();if(!items.length)return;
 var current=document.activeElement;
 if(items.indexOf(current)<0){items[0].focus();return;}
 var a=current.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;
 var candidates=items.filter(function(el){return el!==current;}).map(function(el){
  var r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,dx=x-ax,dy=y-ay;
  var primary=direction==="left"?-dx:direction==="right"?dx:direction==="up"?-dy:dy;
  var secondary=direction==="left"||direction==="right"?Math.abs(dy):Math.abs(dx);
  return {el:el,primary:primary,score:Math.max(0,primary)+secondary*2};
 }).filter(function(x){return x.primary>2;}).sort(function(x,y){return x.score-y.score;});
 if(candidates.length)candidates[0].el.focus();
}
function activeVideo(){return $("iptv-view").classList.contains("active")?video:episodeVideo;}
document.addEventListener("keydown",function(event){
 var key=event.keyCode||event.which;
 if(key===461||key===27||event.key==="Escape"||event.key==="Backspace"){event.preventDefault();back();return;}
 if(key===415||key===19||key===179||event.key==="MediaPlayPause"){
  event.preventDefault();var player=activeVideo();if(player.paused){var p=player.play();if(p&&p.catch)p.catch(function(){});}else player.pause();return;
 }
 if(key===427){event.preventDefault();channelMove(-1);return;}
 if(key===428){event.preventDefault();channelMove(1);return;}
 if(key===37||key===38||key===39||key===40){
  if(event.target&&(/INPUT|TEXTAREA/.test(event.target.tagName)))return;
  event.preventDefault();moveRemoteFocus(key===37?"left":key===38?"up":key===39?"right":"down");return;
 }
 if(key===13&&event.target&&event.target.tagName==="VIDEO"){event.preventDefault();var v=event.target;if(v.paused){var play=v.play();if(play&&play.catch)play.catch(function(){});}else v.pause();}
});
episodeVideo.addEventListener("error",function(){if(selected>=0&&episodes[selected]&&episodes[selected].streamUrl)setStatus("HLS stream error or expired token. Press OPEN PLAYER PAGE to use the provider player.");});
episodeVideo.addEventListener("playing",function(){if(selected>=0&&episodes[selected])setStatus("Playing: "+episodes[selected].title);});
episodeVideo.addEventListener("waiting",function(){if(selected>=0&&episodes[selected])setStatus("Buffering "+episodes[selected].title+"…");});
document.addEventListener("fullscreenchange",function(){if(!document.fullscreenElement){wrap.classList.remove("fullscreen");iptvWrap.classList.remove("fullscreen");}});
favorites=readStore("ashika.iptv.favorites",{});
var saved=readStore("ashika.iptv.channels",[]);
fetch("episodes.json").then(function(response){if(!response.ok)throw new Error("HTTP "+response.status);return response.json();}).then(function(data){
 if(!Array.isArray(data)||data.length!==30)throw new Error("Episode list must contain 30 entries");
 episodes=data;$("count").textContent=episodes.length+" EPISODES";renderEpisodes("");if(episodes.length)$("episodes").firstChild.focus();
 var builtIn=episodes.filter(function(ep){return /^https?:\\/\\//i.test(ep.streamUrl||"");}).map(function(ep){
  return {id:"salahuddin-"+ep.number,name:ep.title,group:"Salahuddin Ayyubi",logo:"",tvgId:"",url:ep.streamUrl};
 });
 var merged=builtIn.slice(),seen={};builtIn.forEach(function(ch){seen[ch.url]=true;});
 if(Array.isArray(saved))saved.forEach(function(ch){if(ch&&ch.url&&!seen[ch.url]){merged.push(ch);seen[ch.url]=true;}});
 channels=merged;refreshGroups();renderChannels();
 var m3u="#EXTM3U\\n"+builtIn.map(function(ch){return '#EXTINF:-1 tvg-name="'+ch.name+'" group-title="Salahuddin Ayyubi",'+ch.name+"\\n"+ch.url;}).join("\\n")+"\\n";
 $("playlist-text").value=m3u;
 $("iptv-status").textContent="Built-in Salahuddin Ayyubi playlist loaded: "+builtIn.length+" episodes.";
 safeStore("ashika.iptv.channels",channels);
}).catch(function(error){setStatus("Could not load episode list: "+error.message);if(Array.isArray(saved)&&saved.length){channels=saved;refreshGroups();renderChannels();$("iptv-status").textContent="Restored "+channels.length+" saved channels.";}});})();
