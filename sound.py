import numpy as np, wave, os
R=44100; T=24.0; n=int(R*T); a=np.zeros(n); g=np.random.default_rng(1)
def add(t,x):
    i=int(t*R); x=x[:n-i]; a[i:i+len(x)]+=x
def tm(d): return np.arange(int(d*R))/R
def boom(v=.9): t=tm(.9); return v*np.sin(2*np.pi*(70*t-22*t*t))*np.exp(-4*t)
def whoosh(v=.25):
    t=tm(.4); x=np.convolve(g.standard_normal(len(t)),np.ones(12)/12,'same'); return v*x*np.sin(np.pi*t/.4)**2*2
def beep(f,d=.12,v=.22): t=tm(d); return v*np.sin(2*np.pi*f*t)*np.minimum(1,(d-t)*40)*np.minimum(1,t*200)
def click(v=.5): t=tm(.07); return v*g.standard_normal(len(t))*np.exp(-90*t)
starts=[0,2.5,6,9,12.5,16.5,20]
for s in starts: add(s,boom(.7 if s else .95)); s and add(max(0,s-.2),whoosh())
# гул падения нарастает до удара тормозов
end=16.5+34/30; t=tm(end); w=np.convolve(g.standard_normal(len(t)),np.ones(60)/60,'same'); add(0,w*(.5+1.2*t/end))
for k in range(int(end/.5)): add(k*.5,beep(880 if k%2 else 660,.18,.09))
for f in [18,34,46,56,64,71]: add(6+f/30,click())
add(9+58/30,beep(180,.4,.4))
add(12.5+55/30,beep(880)); add(12.5+55/30+.12,beep(1320,.25))
t=tm(1.0); add(end-.05,.35*g.standard_normal(len(t))*np.exp(-4*t)+.25*np.sin(2*np.pi*2100*t)*np.exp(-6*t)); add(end,boom(1))
for k in range(6):
    s=18.2+k*.95; add(s,boom(.35)); add(s+.22,boom(.22))
for i in range(2): add(20+(30+14*i)/30,beep(520+i*160))
a=np.tanh(a*1.1)*.9
os.makedirs('public',exist_ok=True)
w=wave.open('public/sound.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
