"""يولّد مؤثرات «ساحة الوغى» حسابيًا (بلا تسجيلات ولا موسيقى): python3 sounds/make.py من مجلد khabsa. يحتاج numpy وscipy وffmpeg"""
import numpy as np, subprocess, os
from scipy.signal import butter, sosfilt
R=44100; rng=np.random.default_rng(7); D=os.path.dirname(os.path.abspath(__file__))
t=lambda s: np.arange(int(R*s))/R
noise=lambda s: rng.standard_normal(int(R*s))
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,min(b,R*.48)],'band',fs=R,output='sos'),x)
def lp(x,a,o=2): return sosfilt(butter(o,a,'low',fs=R,output='sos'),x)
def sweep(x,f0,f1,q=2.2):  # مرشّح نطاق متحرك
    n=len(x); y=np.zeros(n); lo=bd=0.; f=f0*(f1/f0)**(np.arange(n)/n) if np.isscalar(f1) else np.interp(np.arange(n)/n,np.linspace(0,1,len(f1)),f1)
    for i in range(n):
        k=2*np.sin(np.pi*min(f[i],R/6.5)/R); lo+=k*bd; hi=x[i]-lo-bd/q; bd+=k*hi; y[i]=bd
    return y
env=lambda s,a,d,p=1: (lambda u: np.minimum(u/a,1)*np.exp(-np.maximum(u-a,0)/d)**p)(t(s))
def metal(s,f,modes,dec):  # جسم معدني: ترددات غير توافقية تخفت بسرعات مختلفة
    u=t(s); return sum(a*np.sin(2*np.pi*f*m*u+rng.random()*6)*np.exp(-u/(dec/(m**.75))) for m,a in modes)
def add(n,*l):
    y=np.zeros(int(R*n))
    for at,x in l: i=int(at*R); y[i:i+len(x)]+=x[:len(y)-i]
    return y
def save(n,x,g=.9):
    x=x-np.mean(x); f=int(R*.012); x[-f:]*=np.linspace(1,0,f); x=np.tanh(x/np.max(np.abs(x))*1.25)/np.tanh(1.25)*g
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-b:a','80k',f'{D}/{n}.mp3'],input=x.astype('<f4').tobytes(),check=True); print(n,round(len(x)/R,2),'ث')
BL=[(1,1),(1.52,.7),(2.31,.8),(2.93,.5),(3.87,.6),(5.12,.4),(6.7,.3),(8.3,.22)]
u=t(.3); save('swing',sweep(noise(.3),700,[700,2600,3400,1300],1.8)*np.sin(np.pi*np.clip(u/.28,0,1))**1.6+.25*bp(noise(.3),4000,9000)*np.sin(np.pi*np.clip(u/.2,0,1))**3)
save('clash',add(.75,(0,metal(.75,1180,BL,.34)),(.0,.8*metal(.6,1730,BL,.2)),(0,2.2*bp(noise(.05),2500,12000)*env(.05,.0008,.008)),(.05,.35*sweep(noise(.35),5200,2600,6)*env(.35,.03,.1))))
save('block',add(.4,(0,1.5*lp(noise(.2),420)*env(.2,.001,.03)*3),(0,1.6*np.sin(2*np.pi*(150*t(.25)-90*t(.25)**2))*env(.25,.001,.05)),(0,.35*metal(.4,820,BL[:5],.12)),(0,.9*bp(noise(.03),1200,6000)*env(.03,.0006,.006))))
save('hit',add(.32,(0,2.2*np.sin(2*np.pi*(190*t(.2)-260*t(.2)**2))*env(.2,.001,.045)),(0,1.5*bp(noise(.12),500,3200)*env(.12,.0008,.018)),(.012,.6*bp(noise(.2),1800,7000)*env(.2,.004,.035))))
save('arrow',add(.42,(0,1.2*np.sin(2*np.pi*(240*t(.1)-700*t(.1)**2))*env(.1,.0008,.018)),(0,1.1*bp(noise(.03),900,5000)*env(.03,.0006,.007)),(.015,1.1*sweep(noise(.38),3800,1500,3)*env(.38,.02,.12))))
save('stuck',add(.3,(0,1.9*np.sin(2*np.pi*310*t(.16))*env(.16,.0006,.022)),(0,1.3*bp(noise(.05),900,5200)*env(.05,.0005,.007)),(.012,.55*np.sin(2*np.pi*74*t(.26)+3*np.sin(2*np.pi*31*t(.26)))*env(.26,.002,.07))))
s=2.6; u=t(s); g=np.sin(np.pi*u/s)**.8; save('wind',(sweep(noise(s),300,[260,620,480,900,420],2.4)*1.4+.5*sweep(noise(s),900,[800,1700,1200,2200,900],3))*g*(.75+.25*np.sin(2*np.pi*.9*u)),.8)
# «دبّوس وبالونة»: فرقعة مطاط حادة ثم رفّة قصيرة
save('pop',add(.26,(0,2.6*bp(noise(.05),900,9000)*env(.05,.0004,.006)),(0,1.9*np.sin(2*np.pi*(420*t(.09)-1700*t(.09)**2))*env(.09,.0004,.016)),(.006,.8*bp(noise(.14),1600,6500)*env(.14,.001,.03)*(1+.8*np.sin(2*np.pi*95*t(.14))))))
