import numpy as np, wave, json
R=44100; cues=json.load(open('src/beer.json')); st={}; a0=0
for d,n,_ in cues: st[n]=(a0/30,d/30); a0+=d
N=int(R*a0/30); a=np.zeros(N); g=np.random.default_rng(2)
def add(t,x):
    i=max(0,int(t*R)); x=x[:N-i]; a[i:i+len(x)]+=x
def tm(d): return np.arange(int(d*R))/R
def smooth(x,k): return np.convolve(x,np.ones(k)/k,'same')
def boom(v=.8,d=.9): t=tm(d); return v*np.sin(2*np.pi*(70*t-20*t*t/d))*np.exp(-4*t/d)
def whoosh(v=.3): t=tm(.35); return v*smooth(g.standard_normal(len(t)),10)*np.sin(np.pi*t/.35)**2*2.5
def beep(f,d=.12,v=.2): t=tm(d); return v*np.sin(2*np.pi*f*t)*np.minimum(1,(d-t)*40)*np.minimum(1,t*200)
def click(v=.5,k=90): t=tm(.09); return v*g.standard_normal(len(t))*np.exp(-k*t)
def water(d,v):
    t=tm(d); x=smooth(g.standard_normal(len(t)),45)*3.2*(1+.5*np.sin(2*np.pi*1.7*t))
    return v*x*np.minimum(1,t*4)*np.minimum(1,(d-t)*4)
def bubbles(s,d,n,v=.09):
    for _ in range(n):
        t=tm(.07); f=g.uniform(350,900); add(s+g.uniform(0,d),v*np.sin(2*np.pi*(f*t+2500*t*t))*np.sin(np.pi*t/.07))
def metal(v=.4):
    t=tm(1.1); return v*sum(np.sin(2*np.pi*f*t) for f in (523,1187,1864,2790))*np.exp(-4*t)/3
def creak(d,v):
    t=tm(d); ph=np.cumsum(70+40*np.sin(2*np.pi*3*t)+90*t/d)/R; return v*((ph%1)-.5)*(np.sin(2*np.pi*11*t)>0)*(.3+.7*t/d)
def voice(s,n,base):
    for i in range(n):
        t=tm(.1); f=base*g.uniform(.8,1.35); add(s+i*.12,.16*np.tanh(3*np.sin(2*np.pi*f*t))*np.sin(np.pi*t/.1))
for i,(d,n,_) in enumerate(cues):
    s=st[n][0]
    if n!='sad': add(s,boom(.55 if i else .9)); i and add(s-.14,whoosh())
s,d=st['hook']; add(s,water(d,.35)); bubbles(s,d,30)
s,d=st['london']; [add(s+.2+k*.45,beep(f,.3,.12)) for k,f in enumerate([523,659,784,659,880])]
s,d=st['vat']; bubbles(s,d,40,.07); [add(s+.5+k*.11,beep(500+k*45,.06,.1)) for k in range(15)]
s,d=st['hoop']; add(s,creak(.6,.25)); add(s+40/30,metal(.6)); add(s+40/30,boom(.8)); add(s+1.75,metal(.2))
s,d=st['clerk']; voice(s+32/30,9,190)
s,d=st['note']
for k in range(34): add(s+k*.055,click(.12,45))
s,d=st['hour']
for k in range(10): add(s+k*.1,click(.45,120))
add(s+.6,creak(d-.6,.55)); [add(s+1+k*.3,whoosh(.2)) for k in range(3)]
s,d=st['boom']; t=tm(1.8); add(s,.8*g.standard_normal(len(t))*np.exp(-3*t)); add(s,boom(1,1.6)); add(s+.1,water(d-.1,.6))
s,d=st['wave']; add(s,water(d,.75)); [add(s+.5+k*.7,boom(.5,.4)) for k in range(3)]
s,d=st['tables']; add(s,water(d,.4)); bubbles(s,d,30); voice(s+.2,4,330); voice(s+1.2,4,260)
s,d=st['drunk']; add(s,water(d,.2)); voice(s+28/30,10,120); t=tm(.35); add(s+2.35,.3*np.tanh(2*np.sin(2*np.pi*np.cumsum(180-260*t)/R))*(1-t/.35))
s,d=st['sad']; t=tm(d); add(s,.12*(np.sin(2*np.pi*220*t)+np.sin(2*np.pi*261.6*t)+np.sin(2*np.pi*329.6*t))*np.minimum(1,t*3)*np.minimum(1,(d-t)*2)/1.5)
s,d=st['court']; add(s+34/30,click(1,35)); add(s+34/30,boom(1,.6)); voice(s+1.3,8,140)
s,d=st['money']
for k in range(28): add(s+k*.08,beep(g.choice([1568,1976,2349,2637]),.09,.14))
s,d=st['end']; [add(s+1+k*.14,beep(f,.3,.18)) for k,f in enumerate([523,659,784,1047])]; bubbles(s,d,20)
a=np.tanh(a*1.05)*.9
w=wave.open('public/beer.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
