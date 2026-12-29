import numpy as np, wave, json
R=44100; S=json.load(open('shots.json')); st={}; a0=0
for s in S: st[s['id']]=(a0/30,s['d']); a0+=round(s['d']*30)
N=int(R*a0/30); a=np.zeros(N); mus=np.zeros(N); g=np.random.default_rng(5)
def add(t,x,dst=None):
    d=a if dst is None else dst; i=max(0,int(t*R)); x=x[:max(0,N-i)]; d[i:i+len(x)]+=x
def tm(d): return np.arange(int(d*R))/R
def env(t,d,att=.005,rel=.03): return np.minimum(1,t/att)*np.clip((d-t)/rel,0,1)
def sm(x,k): return np.convolve(x,np.ones(k)/k,'same')
def beep(f,d=.1,v=.25): t=tm(d); return v*np.sin(2*np.pi*f*t)*env(t,d)
def boom(v=.6,d=.6): t=tm(d); return v*np.sin(2*np.pi*(80*t-30*t*t/d))*np.exp(-5*t/d)
def whoosh(v=.25,d=.3): t=tm(d); return v*sm(g.standard_normal(len(t)),9)*np.sin(np.pi*t/d)**2*2.5
def slide(f0,f1,d,v=.2,vib=0): t=tm(d); f=f0+(f1-f0)*t/d+vib*np.sin(2*np.pi*9*t); return v*np.sin(2*np.pi*np.cumsum(f)/R)*env(t,d,.01,.06)
def click(v=.4,k=120): t=tm(.06); return v*g.standard_normal(len(t))*np.exp(-k*t)
def vox(t0,dur,base,v=.2,rate=.11,form=900):
    # мультяшное бормотание вместо голоса
    x=t0
    while x<t0+dur:
        d=g.uniform(.6,1.1)*rate; t=tm(d); f=base*g.uniform(.8,1.3); ph=np.cumsum(f*(1+.15*np.sin(np.pi*t/d)))/R
        s=sum(np.sin(2*np.pi*k*ph)*np.exp(-((k*base-form*g.uniform(.7,1.4))/600)**2) for k in range(1,9))
        add(x,v*s/(np.max(np.abs(s))+1e-9)*np.sin(np.pi*t/d)); x+=d+.02
# музыка: свой синт-поп 80-х
MUSIC=int(__import__('os').environ.get('MUSIC','1'))
bpm=130; b=60/bpm
def saw(f,t): return sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,8))*.6
def mf(m): return 440*2**((m-69)/12)
chords=[(45,(57,60,64)),(41,(57,60,65)),(48,(55,60,64)),(43,(55,59,62))]
hook=[[76,0,76,74,72,0,69,72],[77,0,76,74,72,0,74,0],[79,0,79,76,72,74,76,0],[74,0,71,74,79,77,76,74]]
if MUSIC:
    for bar in range(int(a0/30/(4*b))+1):
        root,ch=chords[bar%4]; t0=bar*4*b
        t=tm(4*b); add(t0,.035*sum(saw(mf(n),t)+saw(mf(n)*1.006,t) for n in ch)*env(t,4*b,.08,.1),mus)
        for k in range(8):
            u=t0+k*b/2; t=tm(b/2*.9); add(u,.17*np.tanh(1.8*saw(mf(root+(12 if k%2 else 0)),t))*np.exp(-6*t),mus)
            n=hook[bar%4][k]
            if n and bar>=2:
                t=tm(b*.55); l=.085*(saw(mf(n),t)+np.sin(2*np.pi*mf(n)*2*t)*.3)*env(t,b*.55,.008,.08); add(u,l,mus); add(u+b*.75,l*.3,mus)
            add(u+b/4,click(.07,160),mus)
        for k in range(4):
            u=t0+k*b; add(u,boom(.55,.22),mus)
            if k%2: t=tm(.22); add(u,.28*(g.standard_normal(len(t))*np.exp(-22*t)+.4*np.sin(2*np.pi*190*t)*np.exp(-18*t)),mus)
for i,s in enumerate(S):
    t0=st[s['id']][0]; add(t0,boom(.55)); i and add(t0-.13,whoosh(.3))
    for c in s.get('top',[]): add(t0+c[0],slide(500,1100,.12,.16))
def T(n): return st[n][0]
for k in range(5): add(T('enter')+.2+k*.33,click(.35,80))
vox(T('enter')+.3,1.8,230,.12)
add(T('eyes')+1.4,beep(1760,.5,.2)); add(T('eyes')+1.4,beep(2637,.5,.12))
vox(T('atkassa')+.3,1.6,230,.14); add(T('atkassa')+1.9,slide(600,900,.3,.15,40))
for x in (.25,.7): add(T('scan')+x,beep(1975,.14,.35))
add(T('scan')+1.1,slide(520,900,.35,.3,30)); add(T('scan')+1.45,slide(900,430,.7,.3,25))
for k in range(5): add(T('unknown')+.02+k*.16,beep(220 if k%2 else 330,.14,.3))
vox(T('unknown')+.2,2.9,150,.34,.13,1400)
vox(T('call')+.2,1.6,380,.34,.16,1100); add(T('call')+.2,slide(700,1200,1.2,.08,60))
for k in range(5): add(T('galya')+.15+k*.27,boom(.45,.25))
for k in range(9): add(T('galya')+1.8+k*.07,click(.22,200)); add(T('galya')+1.8+k*.07,beep(2200+g.uniform(0,900),.05,.06))
vox(T('galya')+2.1,.8,210,.3,.14,800)
t=tm(.7); add(T('galya98')+1.7,.25*sm(g.standard_normal(len(t)),60)*5*np.sin(np.pi*t/.7)); add(T('galya98')+2.4,slide(250,900,.18,.3)); vox(T('galya98')+2.5,.5,330,.3)
vox(T('catdemand')+.1,2.3,520,.24,.12,1500); add(T('catdemand')+.9,beep(1319,.1)); add(T('catdemand')+1.0,beep(1760,.3))
for k in range(3): add(T('bread')+.05+k*.12,beep(880,.08,.2))
vox(T('bread')+.4,2.2,120,.32,.1,700)
add(T('bagrise'),slide(150,700,1.3,.2,20))
for k,f in enumerate([392,523,659,784]): add(T('bagrise')+1.5+k*.11,beep(f,.3,.2))
vox(T('vote')+.05,2.8,180,.34,.14,1000); t=tm(3.0); add(T('vote')+.1,.07*sm(g.standard_normal(len(t)),5)*(1+np.sin(2*np.pi*3*t))*env(t,3.0,.3,.4))
for k in range(18): add(T('cart')+k*.055,click(.18,90))
vox(T('cart')+1.0,1.1,95,.34,.14,600); add(T('cart')+2.1,whoosh(.6,1.2)); add(T('cart')+2.2,slide(300,1100,1.0,.15,50))
for k in range(46): add(T('ride')+k*.055,click(.16,90))
add(T('ride')+.1,slide(600,1300,2.3,.14,90))
for k in range(14): add(T('king')+.15+k*.07,slide(300+k*45,700+k*45,.09,.2))
vox(T('king')+1.1,2.8,640,.14,.09,1700); vox(T('king')+1.2,2.6,520,.12,.1,1500)
for k,(f,d) in enumerate([(523,.16),(523,.16),(523,.16),(784,.7)]):
    for h in (1,2,3): add(T('hail')+k*.18,beep(f*h,d,.14/h))
vox(T('hail')+1.6,1.3,230,.28)
add(T('wake')+.15,beep(1975,.2,.4)); vox(T('wake')+.5,1.9,170,.26,.14,900)
t=tm(2.0); add(T('wake')+.3,.14*sm(g.standard_normal(len(t)),80)*6*np.maximum(0,np.sin(2*np.pi*.9*t)))
add(T('wake')+2.4,slide(200,1000,.2,.35)); add(T('wake')+2.4,boom(.8)); vox(T('wake')+2.8,.6,340,.32)
mus[int((T('wake'))*R):int((T('wake')+2.4)*R)]*=0.08
for k,f in enumerate([523,659,784,1047,1319]): add(T('finale')+k*.12,beep(f,.35,.2))
vox(T('finale')+.5,1.4,210,.26); add(T('finale')+2.3,slide(500,120,.8,.25,20))
y=np.tanh((a*(.75 if MUSIC else 1)+mus*.8)*1.1)*.92; y[-int(.25*R):]*=np.linspace(1,0,int(.25*R))
w=wave.open('out/sound.wav' if MUSIC else 'out/sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
