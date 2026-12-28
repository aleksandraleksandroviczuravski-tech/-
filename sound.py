import numpy as np, wave, os
R=44100; T=25.000; n=int(R*T); a=np.zeros(n); g=np.random.default_rng(1)
def add(t,x):
    i=int(t*R); x=x[:n-i]; a[i:i+len(x)]+=x
def tm(d): return np.arange(int(d*R))/R
def boom(v=.9): t=tm(.9); return v*np.sin(2*np.pi*(70*t-22*t*t))*np.exp(-4*t)
def whoosh(v=.25):
    t=tm(.4); x=np.convolve(g.standard_normal(len(t)),np.ones(12)/12,'same'); return v*x*np.sin(np.pi*t/.4)**2*2
def beep(f,d=.12,v=.22): t=tm(d); return v*np.sin(2*np.pi*f*t)*np.minimum(1,(d-t)*40)*np.minimum(1,t*200)
def click(v=.5): t=tm(.07); return v*g.standard_normal(len(t))*np.exp(-90*t)
D=[48,66,45,60,66,78,63,72,66,66,120]; S=[sum(D[:i])/30 for i in range(len(D))]; T_=dict(zip("hook shaft phone button call granny jump lie brake after choice".split(),S))
def boing(v=.35): t=tm(.45); return v*np.sin(2*np.pi*np.cumsum(220+260*t+90*np.sin(2*np.pi*14*t))/R)*np.exp(-4*t)
for i,s in enumerate(S): add(s,boom(.95 if not i else .55)); i and add(s-.15,whoosh(.3))
# гул падения до ловителей
end=T_['brake']+24/30; t=tm(end); w=np.convolve(g.standard_normal(len(t)),np.ones(60)/60,'same'); add(0,w*(.4+.9*t/end))
for k in range(8): add(k*.2,beep(880 if k%2 else 660,.16,.12))
for k in range(20): add(T_['phone']+.1+k*.065,beep(600+k*60,.04,.12))
for x in [6,14,21,27,32,37,42,46,50,54]: add(T_['button']+x/30,click(.6))
# музыка ожидания на линии
for k,f in enumerate([523,659,784,659,587,698,880,698]*1): add(T_['call']+.1+k*.26,beep(f,.24,.2))
add(T_['granny']+.2,boing()); t=tm(.35); add(T_['granny']+.8,.3*np.sign(np.sin(2*np.pi*np.cumsum(900-2200*t)/R))*(1-t/.35))
add(T_['jump']+14/30,boing(.45))
for k,f in enumerate([988,1319]): add(T_['jump']+30/30+k*.08,beep(f,.3,.25))
add(T_['jump']+46/30,beep(150,.5,.45))
add(T_['lie']+36/30,beep(880)); add(T_['lie']+36/30+.12,beep(1320,.25))
t=tm(.8); add(end-.05,.35*g.standard_normal(len(t))*np.exp(-4*t)+.25*np.sin(2*np.pi*2100*t)*np.exp(-6*t)); add(end,boom(1))
add(T_['after']+1.0,click(1)); add(T_['after']+1.0,boom(.6)); add(T_['after']+1.15,boing(.3))
c=T_['choice']
for k in range(4): add(c+.3+k*.95,boom(.35)); add(c+.52+k*.95,boom(.22))
for i in range(2): add(c+(24+14*i)/30,beep(520+i*160))
a=np.tanh(a*1.1)*.9
os.makedirs('public',exist_ok=True)
w=wave.open('public/sound.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
