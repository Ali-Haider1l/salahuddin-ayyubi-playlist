(function(root,factory){
 if(typeof module==="object"&&module.exports)module.exports=factory();
 else root.AshikaIptvCore=factory();
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 function attr(line,name){
  var re=new RegExp("(?:^|\\s)"+name+"=\"([^\"]*)\"","i");
  var match=line.match(re);return match?match[1]:"";
 }
 function parseM3U(text){
  if(typeof text!=="string")throw new TypeError("Playlist must be text");
  var lines=text.replace(/^\\uFEFF/,"").split(/\\r?\\n/),pending=null,items=[];
  for(var i=0;i<lines.length;i++){
   var line=lines[i].trim();if(!line)continue;
   if(line.indexOf("#EXTINF:")===0){
    var comma=line.indexOf(",");
    pending={name:comma>=0?line.slice(comma+1).trim():"",group:attr(line,"group-title")||"Other",logo:attr(line,"tvg-logo"),tvgId:attr(line,"tvg-id")};
    if(!pending.name)pending.name=attr(line,"tvg-name")||"Channel "+(items.length+1);
    continue;
   }
   if(line.charAt(0)==="#")continue;
   if(pending){
    if(/^https?:\\/\\//i.test(line)){
     items.push({id:String(items.length+1),name:pending.name,group:pending.group,logo:pending.logo,tvgId:pending.tvgId,url:line});
    }
    pending=null;
   }
  }
  return items;
 }
 return {parseM3U:parseM3U};
});
