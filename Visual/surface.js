/* Tileable material channels for hewn stone, splintered oak, scree and hammered steel. */
function wornSurface(){
 const N=512,src=new Float32Array(N*N),data=new Uint8Array(4*N*N);
 const state=seed;seed=9832;
 for(let i=0;i<src.length;i++)src[i]=rng();
 seed=state;
 function noise(u,v,r,s=r){
  let x=u*r,y=v*s,a=Math.floor(x),b=Math.floor(y),i=(a+r*2)%r,j=(b+s*2)%s;
  let dx=x-a,dy=y-b;dx*=dx*(3-2*dx);dy*=dy*(3-2*dy);
  const x1=(i+1)%r,y1=(j+1)%s;
  return (src[i+j*N]*(1-dx)+src[x1+j*N]*dx)*(1-dy)+(src[i+y1*N]*(1-dx)+src[x1+y1*N]*dx)*dy
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  let u=i/N,v=j/N,k=(j*N+i)*4,grain=src[k>>2]-.5;
  let n1=noise(u,v,4)-.5,n2=noise(u,v,8)-.5,n3=noise(u,v,16)-.5,n4=noise(u,v,32)-.5,n5=noise(u,v,64)-.5,n6=noise(u,v,128)-.5,n7=noise(u,v,256)-.5;
  const f=n4*.22+n5*.19+n6*.19+n7*.2+grain*.35;
  const mottled=.38*n2+.22*n3+f;
  const vv=v*16+.063*f+.063*n3+.045*n4,by=Math.floor(vv),dy=vv-by;
  const uu=u*8+((by+16)%16)*.483+.062*f+.043*n3+.06*n5+.18*n1,bx=Math.floor(uu),dx=uu-bx;
  const cell=src[319*N+((bx+80)%8)+((by+16)%16)*8];
  const edge=Math.min(dx*2,2-dx*2,dy,1-dy),joint=clamp((edge-.012)*9,0,1);
  let stone=.2+.17*f+joint*(.24+.29*cell+.44*mottled+.2*n1)+.1*grain;
  const woodU=u+.019*n2+.022*n3+.004*n5;
  const wood=.52+.42*(noise(woodU,v,97,5)-.5)+.28*(noise(woodU,v,256,11)-.5)+f*.51+.16*n1+.13*n3;
  const vein=.7*n1+.38*n2+.35*n3+.31*n4+.19*n5+.21*f;
  const dirt=.43+.63*vein+.36*f+.27*clamp(vein*7+.08,0,1)-.13*clamp(1-Math.abs(n4+.36*n3+.24*f)*16,0,1);
  data[k]=255*clamp(.53+mottled*.89+.22*n1,0,1);
  data[k+1]=255*clamp(stone,0,1);data[k+2]=255*clamp(wood,0,1);data[k+3]=255*clamp(dirt,0,1)
 }
 const tex=new T.DataTexture(data,N,N);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex
}
const gritMap=wornSurface();
mat.onBeforeCompile=shader=>{
 shader.uniforms.grit={value:gritMap};
 shader.vertexShader="attribute float kind; varying vec3 vStone; varying float vKind;\n"+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvStone=position;vKind=kind;');
 shader.fragmentShader="varying vec3 vStone; varying float vKind; uniform sampler2D grit;\n"+shader.fragmentShader
 .replace('#include <color_fragment>',"#include <color_fragment>\n"+`
 vec3 nS=abs(normalize(cross(dFdx(vStone),dFdy(vStone))));
 vec2 axis=nS.y>max(nS.x,nS.z)?vStone.xz:(nS.x>nS.z?vStone.zy:vStone.xy);
 bool masonry=vKind>0.5&&vKind<1.5;
 bool woodgrain=vKind>1.5&&vKind<2.5;
 bool ground=vKind>2.5&&vKind<3.5;
 bool steel=vKind>3.5&&vKind<4.5;
 bool cloth=vKind>4.5&&vKind<5.5;
 vec2 coord=axis*(masonry?.247:ground?.109:woodgrain?.35:cloth||steel?1.12:.36);
 vec4 pattern=texture2D(grit,coord);
 vec4 roughP=texture2D(grit,coord*4.21+vec2(.23,-.13));
 float relief=masonry?pattern.g:woodgrain?pattern.b:ground?pattern.a:pattern.r;
 float worn=(relief-.50)*(ground?1.19:masonry?1.52:1.26)+(roughP.r-.50)*.68;
 diffuseColor.rgb*=clamp(1.+worn,.13,1.88);
 if(masonry)diffuseColor.rgb*=.78+.22*smoothstep(.0,1.6,vStone.y);
 if(woodgrain)diffuseColor.rgb*=.77+.23*smoothstep(.0,.96,vStone.y);
 if(ground)diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.46,.34,.26),diffuseColor.rgb,smoothstep(.14,.53,relief+roughP.a*.30-.15));
 if(steel)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.093,.04),smoothstep(.63,.94,pattern.r+roughP.b*.13)*.48);
`)
 .replace('#include <normal_fragment_maps>',"#include <normal_fragment_maps>\n"+`
 vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);
 vec3 sx=cross(py,normal),sy=cross(normal,px);
 float det=dot(px,sx);
 float bump=(ground?.051:masonry?.029:steel?.004:cloth?.003:.014)*(relief+.2*roughP.r);
 vec3 gradient=(dFdx(bump)*sx+dFdy(bump)*sy)*sign(det);
 normal=normalize(normal-gradient/max(abs(det),.000002));
 roughnessFactor=steel?clamp(.25+.26*pattern.r,.26,.61):ground?.73:.88;
 metalnessFactor=steel?.46:.015;
 float facing=1.-abs(dot(normal,vec3(0.,0.,1.)));
 float wornEdge=(steel?.23:cloth?.048:.012)*pow(max(0.,facing),2.)+ (steel?.064:0.)*smoothstep(.27,.9,normal.y);
`)
 .replace('#include <fog_fragment>',`
 #ifdef USE_FOG
  vec2 skyUV=vViewPosition.xy*vec2(.026,.061);
  vec4 clouds=texture2D(grit,skyUV);
  float haze=clouds.a*.68+clouds.r*.21+texture2D(grit,skyUV*.43).a*.41-.60;
  float depthFog=smoothstep(fogNear,fogFar+3.5,vFogDepth+haze*2.2);
  float flake=smoothstep(51.,66.,vFogDepth);
  float glow=exp(-length((vViewPosition.xy+vec2(5.,5.2))*vec2(.115,.21)));
  vec3 mist=fogColor*(.78+.38*haze+.42*glow);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,mist,depthFog);
  gl_FragColor.rgb+=flake*glow*vec3(.105,.103,.09);
 #endif
 `)
 .replace('#include <opaque_fragment>',"outgoingLight += wornEdge * vec3(.75,.86,.95);\n#include <opaque_fragment>");
};

const flameTime={value:0};
const torchMat=new T.ShaderMaterial({
 uniforms:{now:flameTime,grit:{value:gritMap}},
 vertexShader:`varying vec2 vUv;varying float phase;void main(){vUv=uv;phase=modelMatrix[3].x+modelMatrix[3].z; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vUv;varying float phase;uniform float now;uniform sampler2D grit;
 void main(){
  float y=vUv.y,t=now*.76;
  vec2 coord=vec2(vUv.x+.07*sin(phase+now*6.+y*5.),y-t);
  vec4 n=texture2D(grit,coord*.45+phase);
  float x=vUv.x-.5+(n.r-.5)*.08+.105*y*sin(phase+y*6.-4.*now);
  float m=texture2D(grit,vec2(x*.69+phase,y*.24-t*.41)).a;
  float d=(1.-abs(x)*2.73)*(1.-.26*y)+.51*(m-.45)+.37*(n.a-.5)-y*1.21;
  float alpha=smoothstep(.0,.25,d)*smoothstep(.0,.035,y);
  vec3 c=mix(vec3(1.,.045,.002),vec3(1.,.61,.063),smoothstep(.1,.64,d));
  c=mix(c,vec3(1.,.89,.47),smoothstep(.52,.95,d));
  gl_FragColor=vec4(c,alpha);
 }`,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide
});
const shadeMat=new T.ShaderMaterial({
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vUv;void main(){float d=length(vUv-.5)*2.;gl_FragColor=vec4(.021,.016,.012,.79*pow(max(0.,1.-d*d),3.));}`,
 transparent:true,depthWrite:false,side:T.DoubleSide
});
function contact(p,x,y,z,r,s){
 if(!engine)return;
 const sh=new T.Mesh(geos.card??=new T.PlaneGeometry(),shadeMat);
 sh.position.set(x,y,z);sh.scale.set(r*2,s*2,1);sh.rotation.x=-PI/2;p.add(sh);return sh
}
function flame3(group){
 if(!engine)return;
 const o=new T.Mesh(geos.card??=new T.PlaneGeometry(),torchMat);
 o.scale.set(.66,.75,1);o.position.y=.369;
 group.add(o);anim.push(t=>{flameTime.value=t;o.quaternion.copy(cam.quaternion)})
}
