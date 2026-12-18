// The atlas is built once, after decoding the source art. Each instance
// carries the projected axes, center, texture rectangle and premultiplied tint.
function frostBatch(canvas,rig){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,depth:false,stencil:false,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL 2 unavailable');
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec4 basis;
 layout(location=1) in vec2 origin;
 layout(location=2) in vec4 region;
 layout(location=3) in vec4 tint;
 uniform vec4 view;
 out vec2 uv;
 out vec4 color;
 void main(){
  vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1);
  vec2 pos=origin+mat2(basis.xy,basis.zw)*(corner-0.5);
  gl_Position=vec4(pos*view.xy+view.zw,0.,1.);
  uv=region.xy+corner*region.zw;
  color=tint;
 }`;
 const fs=`#version 300 es
 precision mediump float;
 uniform sampler2D sprites;
 in vec2 uv;
 in vec4 color;
 out vec4 pixel;
 void main(){pixel=texture(sprites,uv)*color;}`;
 const program=gl.createProgram();
 for(const [kind,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const view=gl.getUniformLocation(program,'view');
 const entries=Object.keys(rig.parts).map(name=>[name,rig.texture(name)]);
 if(entries.some(a=>!a[1]))return null;
 // A decoded costume must have opaque pixels around its attachment pin.
 for(const name of ['trunk','body','monk','ranger']){
  const [sheet]=entries.find(v=>v[0]===name)[1];
  const sample=sheet.getContext('2d').getImageData(sheet.width*.45,sheet.height*.39,12,12).data;
  if(!sample.some((v,i)=>i%4===3&&v>0))throw Error('Missing costume: '+name)
 }
 const patch=(name,stops)=>{
  const img=document.createElement('canvas');img.width=img.height=128;const c=img.getContext('2d');
  if(!stops)c.fillStyle='white';else{
   const grad=c.createRadialGradient(64,64,0,64,64,64);for(const [n,color] of stops)grad.addColorStop(n,color);c.fillStyle=grad
  }
  c.fillRect(0,0,128,128);entries.push([name,[img,0,0,128,128]])
 };
 patch('halo',[[0,'white'],[.32,'#ffffff70'],[1,'#ffffff00']]);patch('solid');
 patch('shade',[[0,'#030507d5'],[.53,'#05060794'],[1,'#00000000']]);
 entries.sort((a,b)=>b[1][0].height-a[1][0].height);
 const atlas=document.createElement('canvas'),data={},S=2048;
 let x=4,y=4,row=0;
 for(const [name,[sheet,ax,ay,w,h]] of entries){
  if(x+sheet.width+4>S){x=4;y+=row+8;row=0}
  data[name]={x,y,ax,ay,w,h};row=Math.max(row,sheet.height);x+=sheet.width+8
 }
 const ht=y+row+4;if(ht>gl.getParameter(gl.MAX_TEXTURE_SIZE))throw Error('Texture too large');
 atlas.width=S;atlas.height=ht;
 const c=atlas.getContext('2d');
 for(const [name,[img]] of entries){
  const pos=data[name];c.drawImage(img,pos.x,pos.y);
  const pad=name==='solid'?32:.5;
  Object.assign(pos,{u:(pos.x+pad)/S,v:(pos.y+pad)/ht,du:(img.width-2*pad)/S,dv:(img.height-2*pad)/ht})
 }
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
 atlas.width=atlas.height=1;
 const stride=14,buf=new Float32Array(768*stride);
 gl.bindVertexArray(gl.createVertexArray());gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW);
 let offset=0;
 for(const [n,len] of [4,2,4,4].entries()){
  gl.enableVertexAttribArray(n);gl.vertexAttribPointer(n,len,gl.FLOAT,false,4*stride,offset*4);
  gl.vertexAttribDivisor(n,1);offset+=len
 }
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);
 let index=0;
 const {sin,cos,PI}=Math;
 function quad(tex,x,y,w,h,angle,r=1,g=1,b=1,a=1){
  const u=cos(angle),v=sin(angle);
  buf[index++]=w*u;buf[index++]=w*v;buf[index++]=-h*v;buf[index++]=h*u;
  buf[index++]=x;buf[index++]=y;
  buf[index++]=tex.u;buf[index++]=tex.v;buf[index++]=tex.du;buf[index++]=tex.dv;
  buf[index++]=r;buf[index++]=g;buf[index++]=b;buf[index++]=a
 }
 function segment(p,q,width,r,g,b,opacity=1){
  const dx=q[0]-p[0],dy=q[1]-p[1];
  quad(data.solid,p[0]+dx*.5,p[1]+dy*.5,Math.hypot(dx,dy),width,Math.atan2(dy,dx),r*opacity,g*opacity,b*opacity,opacity)
 }
 function actor(p,brightness){
  for(const layer of p.layers){
   if(typeof layer==='function'){
    const [top,pin,base,tip,held]=p.stringParts;
    segment(top,pin,1.36,.73,.62,.45);segment(pin,base,1.36,.73,.62,.45);
    if(held){segment(pin,tip,2.7,.59,.47,.32,held);quad(data.solid,tip[0],tip[1],8,5,-.35,.81*held,.76*held,.7*held,held)}
    continue
   }
   const [name,P,a,s,reverse]=layer,q=data[name],sx=reverse?-s:s;
   const dx=(q.ax+q.w*.5)*sx,dy=(q.ay+q.h*.5)*s,u=cos(a),v=sin(a);
   quad(q,P[0]+dx*u-dy*v,P[1]+dx*v+dy*u,sx*q.w,s*q.h,a,brightness,brightness,brightness)
  }
 }
 let seed=337;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const flakes=Array.from({length:166},()=>[random(),random(),.22+random()**2,random()*7]);
 const veil=Array.from({length:36},()=>[random(),random(),random()]);
 function frame(layout,shots,now,heat,shake,box,reduced,title){
  if(gl.isContextLost())return false;
  const {W,H,x,y,u}=box,ratio=desktop.ratio(W,H),w=Math.round(W*ratio),h=Math.round(H*ratio);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform4f(view,2*u/W,-2*u/H,2*(x+shake[0]*u)/W-1,1-2*(y+shake[1]*u)/H);
  index=0;
  for(const p of layout){
   if(title&&p.i!==3)continue;
   const k=p.i===3?1.49:p.i===0?1.15:.695;
   quad(data.shade,p.xy[0],p.xy[1]-5,445*k,56*k,0)
  }
  for(const n of [3,2,1,0]){
   if(title&&n!==3)continue;
   let b=1;
   if(!reduced)for(const a of shots){
    const f=now-a.t-a.hit;
    if(f>=0&&f<.22&&a.damage&&((a.role>=0&&n===3)||(a.role<0&&n===0)))b=Math.max(b,1+.26*Math.exp(-14*f))
   }
   actor(layout[n],b)
  }
  const d=layout[3],tip=d.tip;
  for(const eye of [d.hand,d.other])quad(data.halo,eye[0],eye[1],37,37,0,.14,.38,.56,0);
  const glow=.23*heat*heat+.05;
  quad(data.halo,tip[0],tip[1],113+118*heat,113+125*heat,0,glow*.37,glow*.84,glow,0);
  if(!title){
   const wand=layout[2].tip,g=.58+.11*sin(now*8);
   quad(data.halo,wand[0],wand[1],135,135,0,g,g*.57,g*.14,0)
  }
  for(const [phase,dx,dy] of veil){
   const t=(phase+now*(.53+dx*.215))%1,f=sin(t*PI)*(.028+.075*heat**4);
   quad(data.halo,tip[0]-t*(30+dx*105),tip[1]+t*(22+dy*64),36+76*t,35+65*t,0,.57*f,.74*f,f,0)
  }
  for(const [a,b,s,p] of flakes){
   const amber=p<1.24;
   const Y=amber?H*.99-(b*H+now*s*50)%(H*.61):((b*H+s*now*52)%(H+24))-12;
   const X=((a*W+W+now*s*22+10*sin(now*.54+p))%(W+36)-18);
   const r=1.7+s*3.45,f=(.45+.17*sin(p+now*1.2));
   if(amber)quad(data.halo,(X-x)/u,(Y-y)/u,r*3,r*3,0,f,f*.48,f*.12,0);
   quad(data.halo,(X-x)/u,(Y-y)/u,r,r*1.7,amber?-.39:.49,f,f*(amber?.8:.96),f*(amber?.58:1),0)
  }
  gl.bufferSubData(gl.ARRAY_BUFFER,0,buf,0,index);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,index/stride);
  desktop.stats(index/stride);return true
 }
 return frame
}
