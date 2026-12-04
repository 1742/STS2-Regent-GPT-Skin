'use strict';
const $=id=>document.getElementById(id);
function layout(){
 const mode=$('view').value,game=mode!=='large',w=game?1920:800,h=game?1080:1000;
 const fit=document.documentElement.clientWidth/w;
 const scale=game?(mode==='fit'?Math.min(1,fit):Number(mode)/1080):Math.min(1,fit,Math.max(.32,(innerHeight-225)/h));
 $('scene').className=game?'game':'';
 $('scene').style.transform='scale('+scale+')';
 $('box').style.width=w*scale+'px';$('box').style.height=h*scale+'px';
}
$('view').onchange=window.onresize=layout;layout();

// Project the original Spine triangles directly, preserving mesh weights and slot order.
async function renderer(){
 const gl=document.querySelector('canvas').getContext('webgl',{alpha:true,antialias:true});
 if(!gl)throw Error('需要 WebGL，可直接查看下方视频');
 const program=gl.createProgram();
 function shader(type,source){
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh);
 }
 shader(gl.VERTEX_SHADER,'attribute vec4 vertex; varying vec2 uv; void main(){gl_Position=vec4(vertex.xy,0.,1.);uv=vertex.zw;}');
 shader(gl.FRAGMENT_SHADER,'precision highp float; varying vec2 uv; uniform sampler2D atlas; void main(){gl_FragColor=texture2D(atlas,uv);}');
 gl.linkProgram(program);gl.useProgram(program);
 const img=new Image();img.src='data:image/png;base64,'+rigData.png;await img.decode();
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 const loc=gl.getAttribLocation(program,'vertex');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0);
 return skeleton=>{
  const vertices=[];
  for(const slot of skeleton.drawOrder){
   const a=slot.getAttachment();if(!a)continue;
   const xy=new Float32Array(a.worldVerticesLength||8);
   if(a.bones)a.computeWorldVertices(slot,0,xy.length,xy,0,2);
   else a.computeWorldVertices(slot,xy,0,2);
   for(const i of a.triangles||[0,1,2,2,3,0]){
    const k=i*2;vertices.push((xy[k]+50)/600,(xy[k+1]-754)/830,a.uvs[k],a.uvs[k+1]);
   }
  }
  gl.clear(gl.COLOR_BUFFER_BIT);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STREAM_DRAW);
  gl.drawArrays(gl.TRIANGLES,0,vertices.length/4);
 };
}
async function start(){
 const draw=await renderer(),atlas=new spine.TextureAtlas(rigData.atlas);
 const data=new spine.SkeletonJson(new spine.AtlasAttachmentLoader(atlas)).readSkeletonData(rigData.json);
 const skeleton=new spine.Skeleton(data),idle=data.findAnimation('idle_loop'),play=data.findAnimation('play');
 let clock=0,manual=null,last=0,running=true,dirty=true;
 function pause(value){running=!value;$('toggle').textContent=value?'播放':'暂停'}
 function action(){
  const t=clock%12;
  if($('mode').value==='demo')return t>=4&&t<6.4?t-4:t>=8&&t<10.4?t-8:null;
  const u=clock-manual;return manual!==null&&u>=0&&u<play.duration?u:null;
 }
 function paint(){
  const t=clock%12,u=action();
  skeleton.setToSetupPose();
  const apply=(a,time)=>a.apply(skeleton,-1,time,false,[],1,spine.MixBlend.replace,spine.MixDirection.mixIn);
  apply(idle,t);if(u!==null)apply(play,u);
  skeleton.updateWorldTransform(spine.Physics.update);draw(skeleton);
  $('seek').value=Math.floor(t*30+1e-7);
  $('time').textContent=t.toFixed(2)+' / 12 秒　'+(u===null?'抱胸待机':'出牌 '+u.toFixed(2)+' 秒');
  $('play').disabled=u!==null;dirty=false;
 }
 $('toggle').onclick=()=>pause(running);
 $('mode').onchange=()=>{manual=null;dirty=true};
 $('play').onclick=()=>{$('mode').value='idle';manual=clock;pause(false);dirty=true};
 function seek(t){pause(true);clock=t;dirty=true}
 $('seek').oninput=()=>seek(clock-clock%12+Number($('seek').value)/30);
 $('prev').onclick=()=>seek((Math.round(clock*30)+359)%360/30+Math.floor(clock/12)*12);
 $('next').onclick=()=>seek((Math.floor(clock*30+1e-7)+1)/30);
 function tick(now){
  if(running&&last)clock+=Math.min(100,now-last)*Number($('speed').value)/1000;
  last=now;if(running||dirty)paint();requestAnimationFrame(tick);
 }
 paint();requestAnimationFrame(tick);
}
const requested=new URLSearchParams(location.search).get('v');
const version=['v004','v005'].includes(requested)?requested:'v006',legacy=version==='v004';
if(!legacy){
 document.title='银龙 · 平视待机';
 document.querySelector('h1').textContent='银龙　/　平视待机　v005';
 $('mode').value='idle';$('mode').hidden=$('play').hidden=true;
 document.querySelector('footer').innerHTML='12 秒循环，约 3.2 秒和 9.7 秒眨眼。战斗尺寸使用静态背景合成。<br>'+
 '<a href="../assets/character/rig/v005/combat/combat.mp4">游戏实录</a>　'+
 '<a href="GPT-battle-preview.html">立绘对比</a>　<a href="?v=v004">旧版 v004 待机与推掌</a>';
}
if(version==='v006'){
 document.title='银龙 · 三分之四朝右待机';
 document.querySelector('h1').textContent='银龙　/　三分之四朝右　v006';
 document.querySelector('footer').innerHTML='12 秒循环，双眼同步眨动。战斗背景为静态合成。<br>'+
 '<a href="../assets/character/rig/v006/preview/idle.mp4">待机视频</a>　<a href="GPT-battle-preview.html?v=v012">灰眼立绘</a>　<a href="?v=v005">上一版待机</a>　<a href="?v=v004">旧版推掌</a>';
}
const source=document.createElement('script');
source.src='../assets/character/rig/'+version+'/preview/rig.js';
source.onerror=()=>$('time').textContent='缺少本地生成的 rig.js';
source.onload=()=>start().catch(e=>$('time').textContent='加载失败　'+e.message);

document.head.append(source);
