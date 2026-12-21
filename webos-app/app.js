(function(){
"use strict";
var episodes=[],selected=-1;
var $=function(id){return document.getElementById(id);};
var frame=$("provider"),wrap=$("player-wrap"),status=$("status");
function setStatus(message){status.textContent=message||"";}
function render(filter){
 var list=$("episodes");list.innerHTML="";
 episodes.forEach(function(ep,index){
  if(filter&&ep.title.toLowerCase().indexOf(filter.toLowerCase())===-1)return;
  var button=document.createElement("button");button.className="episode"+(index===selected?" active":"");button.setAttribute("data-index",String(index));
  var number=document.createElement("span");number.className="number";number.textContent=String(ep.number);
  var title=document.createElement("span");title.className="ep-title";title.textContent=ep.title;
  button.appendChild(number);button.appendChild(title);
  button.addEventListener("click",function(){play(index);});
  list.appendChild(button);
 });
}
function play(index){
 if(index<0||index>=episodes.length)return;
 selected=index;var ep=episodes[index];
 $("now-title").textContent=ep.title;
 $("previous").disabled=index===0;$("next").disabled=index===episodes.length-1;$("open-provider").disabled=false;
 $("open-provider").onclick=function(){window.open(ep.providerUrl,"_blank");};
 frame.src=ep.providerUrl;wrap.classList.add("active");
 setStatus("Opened provider player for "+ep.title+". If the host blocks embedding, use OPEN PLAYER PAGE.");
 render($("search").value);
}
function move(delta){var next=selected+delta;if(next>=0&&next<episodes.length)play(next);}
function toggleFullscreen(){
 if(wrap.classList.contains("fullscreen")){wrap.classList.remove("fullscreen");return;}
 wrap.classList.add("fullscreen");
 var request=wrap.requestFullscreen||wrap.webkitRequestFullscreen;
 if(request){try{var result=request.call(wrap);if(result&&result.catch)result.catch(function(){});}catch(e){}}
}
function back(){
 if(wrap.classList.contains("fullscreen")){wrap.classList.remove("fullscreen");return;}
 if(wrap.classList.contains("active")){frame.src="about:blank";wrap.classList.remove("active");selected=-1;$("now-title").textContent="Select an episode";$("previous").disabled=true;$("next").disabled=true;$("open-provider").disabled=true;render($("search").value);return;}
 if(window.webOS&&window.webOS.platformBack){window.webOS.platformBack();}else if(window.history.length>1){window.history.back();}
}
$("previous").addEventListener("click",function(){move(-1);});
$("next").addEventListener("click",function(){move(1);});
$("fullscreen").addEventListener("click",toggleFullscreen);
$("back-list").addEventListener("click",back);
$("search").addEventListener("input",function(){render(this.value);});
document.addEventListener("keydown",function(event){
 var key=event.keyCode||event.which;
 if(key===461||key===27||event.key==="Escape"){event.preventDefault();back();return;}
 if(event.target&&(/INPUT|TEXTAREA/.test(event.target.tagName)))return;
 if(key===37&&selected>0){event.preventDefault();move(-1);}
 if(key===39&&selected>=0&&selected<episodes.length-1){event.preventDefault();move(1);}
});
document.addEventListener("fullscreenchange",function(){if(!document.fullscreenElement)wrap.classList.remove("fullscreen");});
fetch("episodes.json").then(function(response){if(!response.ok)throw new Error("HTTP "+response.status);return response.json();}).then(function(data){
 if(!Array.isArray(data)||data.length!==30)throw new Error("Episode list must contain 30 entries");
 episodes=data;$("count").textContent=episodes.length+" EPISODES";render("");if(episodes.length)$("episodes").firstChild.focus();
}).catch(function(error){setStatus("Could not load episode list: "+error.message);});
})();