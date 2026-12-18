"""Original sketches in three scenes. No recorded samples or game audio."""
import math, re, subprocess, sys
from pathlib import Path
import numpy as np
import imageio_ffmpeg
SR=32000
SEC=34
N=int(SR*SEC)
TAU=math.tau
rng=np.random.default_rng(221)
ff=imageio_ffmpeg.get_ffmpeg_exe()
out=np.zeros((2,N),'f')
wet=out.copy()
def time(d):return np.arange(round(d*SR),dtype='f')/SR
def hz(n):return 440*2**((n-69)/12)
def env(t,a,r):
 return np.minimum(t/a,1)**1.3*np.minimum(np.maximum(t[-1]-t,0)/r,1)**1.3
def band(t,f,w):
 n=len(t);F=np.fft.rfftfreq(n,1/SR)
 s=np.fft.irfft(np.fft.rfft(rng.normal(size=n))*np.exp(-0.5*((F-f)/w)**2),n)
 return (s/s.std()).astype('f')
def put(at,s,vol,pan=0,send=.3):
 j=round(at*SR);n=min(len(s),N-j)
 if n<=0:return
 for i,w in enumerate((1-pan,1+pan)):
  z=s[:n]*vol*math.sqrt(w)
  out[i,j:j+n]+=z;wet[i,j:j+n]+=z*send
def bell(at,n,v,p=0,large=True):
 t=time(10 if large else 3.5);s=np.zeros_like(t)
 # hum, prime, tierce, quint and the doublet around the nominal
 for r,a,d in [(0.5,.54,4.1),(1,.76,3.7),(1.196,.31,2.7),(1.494,.21,2.4),(2.003,.68,2.25),(2.009,.33,2.14),(2.525,.19,1.4),(2.92,.16,1.1),(3.49,.14,.88),(4.07,.17,.65),(5.43,.08,.47),(6.25,.051,.38)]:
  s+=a*np.cos(TAU*hz(n)*r*t)*np.exp(-t/d*(1 if large else 2.5))
 # Hammer transients and the bright crown of the bell
 for r,a,d in [(3.02,.21,1.94),(4.046,.28,1.63),(5.168,.21,1.1),(6.838,.16,.83),(8.106,.105,.57),(9.416,.058,.42)]:
  s+=a*np.cos(TAU*hz(n)*r*t)*np.exp(-t/d)
 s+=.34*band(t,1800,810)*np.exp(-32*t)
 put(at,s*env(t,.0035 if large else .002,1),v,p,.77)
def drone(at,n,d,v,p=0,vowel='oo',attack=1.1):
 t=time(d);f=hz(n);s=np.zeros_like(t)
 form={'oo':[(335,85,1),(770,102,.25),(2260,190,.085)],'ah':[(635,108,.91),(1110,155,.39),(2630,158,.12)],
 'viola':[(278,145,.63),(510,110,.5),(1350,550,.24),(2440,320,.105)],
 'horn':[(240,148,.92),(477,155,.68),(870,180,.36),(1330,280,.11)]}[vowel]
 brass=vowel=='horn';bow=vowel=='viola'
 for k in range(3 if not brass else 2):
  ph=f*(t*(1+(k-1)*.0038)+.00036*np.sin(TAU*(4.76+.19*k)*t+k)+.00112*np.sin(TAU*(.37+.08*k)*t+2*k))
  if brass:ph-=.006*f*(1-np.exp(-t*12))
  phase=TAU*ph+rng.uniform(0,TAU)
  for i in range(1,min(22,round(3100/f))):
   a=(.85/i**1.65+sum(m*math.exp(-.5*((i*f-c)/w)**2) for c,w,m in form)/i**.47)
   if brass and i>2:a*=1.55 if i*f<920 else 1.1
   if a<.017:continue
   s+=a*np.sin(i*phase+.18*np.sin((1.13+i*.069)*t+k*2))*((1-.45*np.exp(-t*6)) if i>2 else 1)
 s+=band(t,834 if bow else 423,384 if bow else 147)*(.054 if bow else .036)
 put(at,s*env(t,attack,min(d*.4,1.38))*(.86+.1*np.sin(3*t)+.04*np.sin(8*t)),v*.47,p,.25 if brass else .51)
def lute(at,n,v,p=0,length=3.7):
 t=time(length);s=np.zeros_like(t);f=hz(n)*rng.uniform(.999,1.001)
 for h in range(1,17):
  decay=(1.52/(1+.26*h))*(142/f)**.22
  a=np.sin(np.pi*.213*h)/h**.91
  s+=a*np.sin(TAU*h*f*(1+.000047*h*h)*(t+.00031*(1-np.exp(-t*19))))*np.exp(-t/decay)
 s+=.086*band(t,2760,996)*np.exp(-t*44)+.078*band(t,405,133)*np.exp(-t*23)
 put(at,s*env(t,.003,.56),v,p,.38)
def pipe(at,n,d,v,p=.2):
 t=time(d+.14);f=hz(n)
 u=TAU*f*(t+.00024*np.sin(31*t)*np.minimum(t/.45,1)+.0011*np.exp(-t*25)+.0005*np.sin(t*4))
 s=np.sin(u)+.12*np.sin(2*u)+.085*np.sin(3*u)+.025*np.sin(4*u)+.101*band(t,f*2,298)+.029*band(t,2590,590)
 put(at,s*env(t,.135,.21)*(.88+.1*np.sin(9*t)),v,p,.61)
def drum(at,n,v,p=0,snare=False):
 t=time(1.85);f=hz(n);u=TAU*f*(t+.013*(1-np.exp(-t*39)))
 s=np.sin(u)*np.exp(-t*3.85)+.42*np.sin(u*1.54)*np.exp(-t*6)+.24*np.sin(u*2.24)*np.exp(-t*9)
 s+=band(t,198,72)*.53*np.exp(-t*11)+band(t,1800,1200)*(.53 if snare else .145)*np.exp(-t*(11 if snare else 35))
 put(at,s*env(t,.003,.2),v,p,.38)
def iron(at,v,p=0):
 t=time(1.6);s=np.zeros_like(t)
 for j,r in enumerate([468,712,1213,1662,2470,3747]):
  s+=np.sin(TAU*t*r)*np.exp(-t*(4+j))*(.2 if j==0 else .09)
 put(at,(s+band(t,2000,1600)*np.exp(-t*52))*env(t,.002,.2),v,p,.52)
def air(vol):
 t=time(SEC)
 for p in [-.89,.89]:
  s=.6*band(t,145,52)+.29*band(t,344,68)+.07*band(t,890,174)
  put(0,s*env(t,.55,3)*(.66+.23*np.sin(.64*t+p)+.1*np.sin(1.9*t)),vol,p,.1)
def hall(rt):
 # Stereo early reflections and diffuse, dark late field.
 for j in range(2):
  t=time(rt*1.28);ir=(band(t,0,1500)+band(t,0,486)*.74)*np.exp(-t*6.91/rt)*env(t,.065,.33)
  ir[t<.027]=0; ir*=.78/np.linalg.norm(ir)
  for dt,v in [(.036,.28),(.058,.36),(.085,-.29),(.122,.17)]:
   ir[int((dt+rng.uniform(-.005,.005))*SR)]+=v
  length=2**math.ceil(math.log2(N+len(t)))
  x=wet[j]*.72+wet[1-j]*.28
  out[j]+=np.fft.irfft(np.fft.rfft(x,length)*np.fft.rfft(ir,length),length)[:N]
def bells():
 air(.083)
 bell(.28,50,.39,-.35);bell(4.99,57,.14,.42);bell(9.9,51,.2,.2)
 for n,at,d,v,p in [(38,0,12,.21,.15),(45,.4,10,.11,-.22),(41,7.3,8,.14,-.4),(39,10,8.2,.19,.15),(34,14.1,6.4,.21,.46),(38,20.2,12,.22,-.19),(45,21.9,10,.12,.5)]:
  drone(at,n,d,v,p,'viola',1.8)
 for i,(n,at,d) in enumerate([(62,1,4.3),(60,4,3.4),(57,6.6,5),(58,10,4.2),(63,12.7,3.5),(62,15.3,4),(50,20.7,9.3),(53,22,6.3),(57,23.9,6.2),(64,25.1,3.9),(62,28.1,4)]):
  drone(at,n,d,.126 if i<6 else .1,.31*(-1)**i,'oo' if i%4!=3 else 'ah',.88)
 # A hush, then a much lower reply on the other side of the gate.
 drum(20.04,29,.28);bell(20.1,38,.5,.03);bell(25.35,62,.096,.6);bell(27.92,57,.12,-.46)
 hall(5.45)
def bread():
 air(.043)
 # Six-eight, open fifths on the lute, a wooden whistle answers the first phrase.
 harmonies=[(38,45,53,57),(34,41,50,53),(41,48,53,57),(36,43,52,55),(38,45,53,57),(34,41,50,53),(31,43,50,58),(33,45,52,61),(34,41,50,53),(41,48,53,57),(36,43,52,55),(38,45,53,57)]
 for i,ch in enumerate(harmonies):
  a=.28+2.48*i
  for j,k in enumerate([0,1,2,3,1 if i%3==0 else 2,1]):
   if j==5 and i in [1,3,6,9,11]:continue
   lute(a+j*2.48/6+rng.uniform(-.016,.014),ch[k],[.48,.28,.34,.59,.38,.23][j],-.32,3.26)
  if i%2==0 or i>=7:drone(a,ch[0]+12,3.98 if i<7 else 3.15,.135,.38,'viola',.73)
 for a,n,v in [(.31,65,.41),(1.52,64,.31),(2.72,62,.49),(5.29,60,.27),(6.5,57,.31),(7.76,55,.34),(17.69,64,.24),(20.16,65,.36),(22.65,64,.25),(24.99,60,.24),(27.59,62,.45),(29.98,50,.44)]:
  lute(a,n,v,.17)
 for at,n,d in [(5.21,69,1.48),(6.9,67,.67),(7.73,64,1.46),(9.4,65,.58),(10.08,62,2.04),(12.62,65,1.08),(13.86,67,.85),(14.98,69,1.34),(16.43,70,.74),(17.63,69,1.62),(19.42,67,.54),(20.12,65,1.46),(21.68,64,.75),(22.66,60,1.93),(25.1,64,1.44),(26.64,65,.67),(27.52,62,2.64)]:
  pipe(at,n,d,.14)
 hall(2.23)
def pay():
 air(.042)
 # Uneven weight within four, slow brass calls against bowed quavers.
 roots=[36,36,32,34,36,36,32,31,36,39,32,31,36]
 beats=.57
 for bar,n in enumerate(roots):
  a=.24+bar*4*beats
  drone(a,n,3.04,.19,-.2,'viola',.35)
  if bar==12:
   drum(a,31,.85);iron(a+.035,.31);drone(a,43,4.2,.19,.23,'horn',.18);break
  for count,dr,amp in [(0,33,.61),(1.5,41,.32),(2,36,.41),(3.5,45,.23)]:
   if bar in [1,3,7,11] and count>2:continue
   drum(a+beats*count+rng.uniform(-.01,.01),dr,amp,.19 if count else -.23)
  if bar in [1,3,7,11]:
   for off in [3,3.32,3.65]:drum(a+beats*off,48,.11+.032*(off-3),-.34,True)
  if bar in [0,1,4,6,8,10,11]:iron(a+.05,.28,-.49 if bar%2 else .42)
  if bar>=3:
   for j,off in enumerate([0,7,12,7,0,12,7,12]):
    if (bar==7 or bar==11) and j>4:break
    drone(a+beats*.5*j,n+off,.41,.126 if j%4==0 else .078,.42 if j%2 else -.42,'viola',.057)
  if bar>6:
   for k in [1,3]:
    drum(a+k*beats,50,.19,.26,True)
 for at,n,d in [(1.93,48,1.18),(3.34,43,1.1),(4.8,51,2.06),(7.09,50,1.83),(9.34,48,3.54),(13.71,55,1.58),(15.5,53,.67),(16.25,50,1.85),(18.42,48,1.12),(19.6,55,1.08),(20.76,58,1.58),(22.33,55,.74),(23.13,56,1.87),(25.17,50,1.88),(27.6,48,3.86)]:
  drone(at,n,d,.233,.14,'horn',.23)
  if at>17:drone(at+.037,n-12,d,.134,-.46,'horn',.17)
 hall(3.3)
def measure(f):
 proc=subprocess.run([ff,'-hide_banner','-nostats','-i',str(f),'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True)
 s=proc.stderr.decode(errors='replace').split("Summary:")[-1]
 return tuple(float(re.search(k+r'\s*([\-0-9.]+)',s)[1]) for k in ('I:', 'Peak:'))
def make(k,title,fn):
 global rng
 rng=np.random.default_rng(250+k);out.fill(0);wet.fill(0)
 fn()
 out[:]*=env(time(SEC),.06,2.95)
 out[:]*=.71/np.max(abs(out))
 raw=Path(str(k)+'-mix.wav')
 subprocess.run([ff,'-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','highpass=f=32','-c:a','pcm_s24le',str(raw)],input=out.T.tobytes(),check=True)
 i,peak=measure(raw)
 outfile=Path(str(k)+'-'+title+'.mp3')
 gain=min(-21-i,-2.6-peak)
 subprocess.run([ff,'-loglevel','error','-y','-i',str(raw),'-af',f'volume={gain:.2f}dB','-b:a','192k','-metadata','title='+title,'-metadata','album=雪城 • 世界观试听',str(outfile)],check=True)
 print(title,measure(outfile),flush=True)
if __name__=='__main__':
 for k,title,fn in [(1,'第十三声',bells),(2,'第八天',bread),(3,'亡者的军饷',pay)]:
  if len(sys.argv)==1 or str(k) in sys.argv:make(k,title,fn)
