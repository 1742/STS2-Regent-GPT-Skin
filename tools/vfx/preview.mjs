// Render the selected cuts from the repository root. All review writes stay in build/.
import {legacyFrames} from './shared/legacy.mjs';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {effects} from './shared/guard.mjs';
import {wing} from '../rig/wings-v032.mjs';

const req=createRequire(import.meta.url);
const {createCanvas:C,loadImage:load}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const ffmpeg='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const arena='assets/vfx/shared/arena/v001/export/';
const motion='.godot/game-build/motion-frames/';
const [bg,poses]=await Promise.all(['arena','poses'].map(k=>load(arena+k+'.png')));
const still=process.argv.includes('--still');
const requested=process.argv.slice(2).filter(k=>k!=='--still');

async function encode(canvas,dir,{name,draw,start=-300,end=1500,fps=100,sample=290}) {
  const path=dir+'/'+name;
  if(still){
    draw(sample);
    fs.writeFileSync(path+'.png',canvas.toBuffer('image/png'));
    return;
  }
  const encoder=spawn(ffmpeg,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba',
    '-s','1280x720','-r',String(fps),'-i','-','-an','-c:v','libx264','-preset','veryfast',
    '-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',path+'.mp4'],
    {stdio:['pipe','inherit','inherit']});
  const done=once(encoder,'close');
  try{
    for(let i=Math.round(start*fps/1000); i*1000<end*fps; i++){
      draw(i*1000/fps);
      if(!encoder.stdin.write(canvas.data()))await once(encoder.stdin,'drain');
    }
  }finally{
    encoder.stdin.end();
  }
  if((await done)[0]!==0)throw Error('ffmpeg: '+path);
}

function distances(draw,settings={}){
  return ['near','far'].map(name=>({name,draw:t=>draw(t,name==='far'),...settings}));
}
async function lanceAtlas(){
  const render=req('./lance/mesh.cjs');
  const atlas=C(2960,2208),g=atlas.getContext('2d');
  for(let i=0;i<48;i++)g.drawImage(render(C,i*2*Math.PI/48),i%4*740,Math.floor(i/4)*184,740,184);
  return load(atlas.toBuffer('image/png'));
}
async function wingClips(){
  const dir='assets/vfx/sovereign/orbit/v002/source/';
  const idle=await Promise.all(Array.from({length:6},(_,i)=>load(dir+'idle'+i+'.png')));
  const clips={arena:bg,blade:await load(dir+'sprite-large.png'),idle};
  for(const [key,start,len] of [['power',40,50],['attack',40,35],['guard',40,32],['skill',40,35],['sweep',28,23]]){
    const frames=key==='attack'||key==='skill'?legacyFrames(key):motion+(key==='power'?'powerBody':key)+'/';
    const power=key==='power',sheet=C(2816,256*Math.ceil(len/8)),g=sheet.getContext('2d');
    g.imageSmoothingQuality='high';
    for(let i=0;i<len;i++){
      const im=await load(frames+(start+i*2)+'.png');
      g.drawImage(im,i%8*352+(704-(power?684:344))/4,Math.floor(i/8)*256+(896-(power?878:784))/4,im.width/4,im.height/4);
    }
    clips[key]=await load(sheet.toBuffer('image/png'));
  }
  return clips;
}

const cuts={
  strike(g){
    const fx=req('./shared/impact.js')(C,{},true,req('./meteor/light.js'));
    const surface=req('./meteor-surface/v001/surface.js')(15);
    const paint=ctx=>req('./meteor/crystal.js')({...ctx,surface},true,req('./meteor/shatter.js'));
    const draw=req('./meteor/meteor.js')(g,bg,poses,req('./meteor/orbit.js').orbitGeometry,paint,fx);
    return distances((t,far)=>{
      const u=fx.clock(t)-270;
      surface.frame(Math.max(-15,u<0 ? u/10 : u*.06));
      return draw(t,far,false);
    });
  },
  async guard(g){
    const {guard}=effects(g,true);
    const frames=[];
    for(let i=40;i<104;i++)frames.push(await load(motion+'guard/'+i+'.png'));
    function layer(t,front){
      g.save();g.translate(315,383);guard(t/1000,front);g.restore();
    }
    return [{name:'guard',fps:60,end:1500,draw(t){
      g.drawImage(bg,0,0);layer(t,false);
      const index=Math.max(0,Math.min(frames.length-1,Math.round((t+300)*.06)));
      g.drawImage(frames[index],226,273,176,225);layer(t,true);
    }}];
  },
  async 'dragon-breath'(g){
    const dir='assets/vfx/dragon-breath/v007/parts/';
    const draw=req('./dragon/breath.js')(g,bg,poses,await load(dir+'dragon.png'),await load(dir+'fire.png'),C,
      (ctx,img)=>req('./dragon/neck.js')(ctx,img,true),1.95,ctx=>req('./dragon/embers.js')(ctx,true));
    return distances(draw,{fps:60,start:-350,end:1950,sample:450});
  },
  async hammer(g){
    const {brokenStone,starSunder}=req('./hammer/stone.js');
    const parts=brokenStone(await load('assets/vfx/hammer/v007/source/concepts.png'),C,true);
    const paint=ctx=>starSunder(ctx,parts,tools=>req('./hammer/swing.js')(tools,true));
    return distances(req('./hammer/strike.js')(g,bg,poses,C,paint),{end:1950});
  },
  starlight(g){
    const draw=req('./celestial/starlight.js')(g,bg,poses,C,ctx=>req('./celestial/projectile.js')(ctx,true,true));
    return [['single',1],['triple',3],['quad',4]].map(([name,n])=>({
      name,draw:t=>draw(t,n===4,n),end:1500+155*(n-1)
    }));
  },
  async lance(g){
    const atlas=await lanceAtlas();
    const draw=req('./celestial/starlight.js')(g,bg,poses,C,ctx=>req('./lance/spin.js')(ctx,atlas,true,true,true));
    return [['single',1],['eight',8]].map(([name,n])=>({
      name,draw:t=>draw(t,n===8,n),end:1500+365*(n-1)
    }));
  },
  rift(g){
    const draw=req('./celestial/rift.js')(g,bg,poses,C);
    return distances((t,far)=>draw(t,far,true),{end:1450});
  },
  pulse(g){
    const draw=req('./celestial/pulse.js')(g,bg,poses,C,true);
    return ['single','double'].map((name,i)=>({name,draw:t=>draw(t,i+1,true,true,true,true),end:1780}));
  },
  radiate(g){
    const draw=req('./celestial/pulse.js')(g,bg,poses,C,true,req('./celestial/pulsar.js'));
    return [{name:'four',draw:t=>draw(t,4,true,true,true,true,122),end:2520,fps:50}];
  },
  supermassive(g){
    const draw=req('./mass/scene.js')(g,bg,poses,C,req('./mass/collapse.js'));
    return [{name:'10',draw:t=>draw(t,10),end:1670,fps:50,sample:570}];
  },
  lunar(g){
    const draw=req('./celestial/lunar.js')(g,bg,poses,C,true);
    return [{name:'ring',draw:t=>draw(t,4,false,300,true,true,'ring',true),end:1950,fps:50}];
  },
  async void(g){
    const draw=req('./shared/wings.js')(g,C,wing,req('./sovereign/float.js'),req('./sovereign/growth.js'),await wingClips());
    return [{name:'cycle',draw:t=>draw(t/1000,{}),start:0,end:13000,fps:25,sample:4000}];
  }
};
for(const effect of requested.length?requested:Object.keys(cuts)){
  if(!Object.hasOwn(cuts,effect))throw Error('Expected '+Object.keys(cuts).join(', '));
  const dir='build/vfx/'+effect;
  fs.mkdirSync(dir,{recursive:true});
  const canvas=C(1280,720);
  const variants=await cuts[effect](canvas.getContext('2d'));
  for(const cut of variants)await encode(canvas,dir,cut);
  console.log(effect,variants.length);
}
