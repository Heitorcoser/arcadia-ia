"""FNIF · os bichos da Serra do Breu. y para cima, frente em +z, medidas em metros."""
import numpy as np, sys, math
from escultura import Bicho, ruido, rot
A = np.array
rng = np.random.default_rng(1987)
def esp(p, l): return A([p[0]*l, p[1], p[2]])

# ---------- relevos ----------
def casca(V):
    a = ruido(V, (14,2.6,14), 3, 4); return -.016*np.abs(a)**.6+.006*ruido(V, (50,14,50), 9, 2)
def carne(V): return .006*ruido(V, (16,16,16), 5, 3)-.006*np.abs(ruido(V, (30,9,30), 7, 2))
def pelo(V): return .013*ruido(V, (55,13,30), 11, 3)
def pelo_longo(V): return .022*ruido(V, (38,6,38), 12, 3)
def pano(V):
    q = V.copy(); q[:,1] += .25*ruido(V, (4,2,4), 20, 2); a = ruido(q, (5,13,5), 21, 2); c = ruido(q, (11,5,11), 23, 2); return .009*a*np.abs(a)**.3+.004*c
def pena(V): return .012*ruido(V, (60,8,60), 31, 3)
def pele(V): return .0022*ruido(V, (45,45,45), 41, 3)
def raiz(V): return .008*ruido(V, (40,12,40), 51, 3)

def dedos(b, mao, dirs, comp, r, bone, mat, garra=None, curva=(0,-.3,0), k=.02):
    for d in dirs:
        d = A(d, float); d /= np.linalg.norm(d); p0 = A(mao); p1 = p0+d*comp*.42; d2 = d+A(curva); d2 /= np.linalg.norm(d2); p2 = p1+d2*comp*.33; d3 = d2+A(curva); d3 /= np.linalg.norm(d3); p3 = p2+d3*comp*.32
        b.tubo([p0,p1,p2], [r,r*.85,r*.75], bone, mat, k); b.elip(p1, (r*1.12,)*3, bone, mat, k=.01); b.elip(p2, (r*1.0,)*3, bone, mat, k=.01)
        b.cap(p2, p3, r*.72, r*.12 if garra else r*.6, bone, garra or mat, .008)

# =================== ESCORA: escala a torre. Galho partido com quatro braços ===================
def escora():
    b = Bicho('escora')
    b.cor('casca', (.085,.066,.05), .95, casca); b.cor('cerne', (.17,.02,.012), .5, carne); b.cor('lasca', (.5,.36,.2), .6); b.cor('osso', (.2,.16,.12), .6, casca); b.cor('fundo', (.02,.004,.003), .4)
    b.junta('raiz', None, (0,1.35,0)); b.junta('peito', 'raiz', (0,1.75,0)); b.junta('pescoco', 'peito', (0,2.12,.05)); b.junta('cabeca', 'pescoco', (0,2.3,.1)); b.junta('cauda', 'raiz', (0,1.2,-.02))
    b.junta('fendaE', 'cabeca', (.02,2.3,.1)); b.junta('fendaD', 'cabeca', (-.02,2.3,.1))
    # tronco: costelas de galho em volta de um miolo vermelho
    b.tubo([(0,1.25,0),(0,1.55,-.03),(0,1.85,-.02),(0,2.08,.02)], [.07,.105,.15,.1], ['raiz','peito','peito'], 'cerne', .05)
    for i in range(7):
        y = 1.42+i*.095; w = .15+.075*math.sin((i+1)/8*math.pi); q = (rng.random(3)-.5)*.03
        for l in (1,-1):
            b.tubo([(0,y+.05,-.12),(l*w*.8,y+.02+q[0],-.08),(l*w*1.08,y-.03+q[1],.05),(l*w*.45,y-.07+q[2],.155)], [.036,.031,.027,.012], 'peito' if i > 1 else 'raiz', 'casca', .035)
    b.tubo([(0,1.2,-.08),(.015,1.6,-.14),(-.01,1.95,-.13),(0,2.2,-.04)], [.05,.06,.065,.055], ['raiz','peito','peito'], 'casca', .05)
    # rabo: toco lascado
    b.tubo([(0,1.3,-.03),(.03,1.0,-.05),(-.02,.72,.0)], [.095,.075,.05], 'cauda', 'casca', .05)
    for i in range(7):
        a = i*.9; b.cap((.02*math.cos(a),.74,.02*math.sin(a)), (.075*math.cos(a),.42+rng.random()*.22,.07*math.sin(a)), .02, .003, 'cauda', 'lasca' if i%2 else 'casca', .02)
    # ombros
    for l,n in ((1,'E'),(-1,'D')):
        for par,(o,c,p) in {'c':((.27,2.02,0),(.98,2.28,-.22),(1.5,1.66,.22)), 'b':((.2,1.5,0),(.82,1.28,-.28),(1.28,.62,.2))}.items():
            o,c,p = esp(o,l),esp(c,l),esp(p,l); t = par+n
            b.junta('braco'+t, 'peito' if par=='c' else 'raiz', o); b.junta('ante'+t, 'braco'+t, c); b.junta('mao'+t, 'ante'+t, p)
            m = (o+c)/2+A([0,.05,0]); m2 = (c+p)/2+A([l*.05,.02,-.03])
            b.cap(esp((.05,o[1]-.02,-.05),l), o, .1, .078, 'peito' if par=='c' else 'raiz', 'casca', .08)
            b.tubo([o,m,c], [.07,.048,.052], 'braco'+t, 'casca', .04); b.elip(c, (.072,.066,.066), 'ante'+t, 'casca', k=.03)
            b.tubo([c,m2,p], [.05,.045,.034], 'ante'+t, 'casca', .035)
            # galhos quebrados saindo dos braços
            for g in range(3):
                q = c+(p-c)*rng.uniform(.1,.8); d = A([l*.2+rng.uniform(-.1,.1), rng.uniform(.02,.2), -rng.uniform(.08,.2)]); b.cap(q, q+d, .02, .004, 'ante'+t, 'casca', .02)
            dd = (p-c)/np.linalg.norm(p-c)
            dedos(b, p, [dd+A([l*.35,.05,.4]), dd+A([0,0,.75]), dd+A([-l*.45,.05,.4]), dd*.3+A([l*.2,.6,.5])], .36, .026, 'mao'+t, 'casca', 'lasca', curva=(0,-.35,-.25))
    # cabeça: tora rachada ao meio, a rachadura é a boca
    b.agora = 'cabeca'
    b.cap((0,2.05,0), (0,2.3,.08), .085, .1, 'pescoco', 'casca', .06)
    for l,f in ((1,'fendaE'),(-1,'fendaD')):
        b.tubo([(l*.04,2.2,.09),(l*.108,2.46,.12),(l*.128,2.74,.09),(l*.095,2.97,.02)], [.09,.115,.1,.06], f, 'casca', .04)
        b.tubo([(l*.03,2.26,.12),(l*.066,2.5,.155),(l*.08,2.76,.125)], [.055,.07,.055], f, 'cerne', .015)
        for i in range(4):
            q = A([l*(.05+.03*i),2.92+.02*i,.05-.03*i]); b.cap(q, q+A([l*rng.uniform(0,.07),rng.uniform(.12,.36),rng.uniform(-.1,.05)]), .032, .003, f, 'casca' if i%2 else 'lasca', .025)
        for i in range(12): # dentes de lasca na fenda
            y = 2.29+i*.046; g = rng.uniform(.65,1.25); xc = np.interp(y,[2.26,2.5,2.76],[.03,.066,.08]); zc = np.interp(y,[2.26,2.5,2.76],[.12,.155,.125]); rc = np.interp(y,[2.26,2.5,2.76],[.055,.07,.055]); q = A([l*(xc-rc*.62),y,zc+rc*.68]); b.cap(q, q+A([-l*.05*g,rng.uniform(-.035,.012),.05*g]), .0155*g, .0013, f, 'lasca', .005)
        # nós da madeira: olhos
        for (x,y,z,r) in ((.135,2.62,.17,.034),(.15,2.5,.15,.02)): b.elip((l*x,y,z), (r*1.5,r*1.6,r*1.2), f, 'casca', k=.02); b.elip((l*(x+.012),y,z+.03), (r,r*1.15,r*1.4), f, 'fundo', k=.008, op=1)
    b.elip((0,2.6,.22), (.03,.33,.13), 'cabeca', 'fundo', k=.01, op=1)
    def musgo(V, N, C, W, m):
        k = np.clip(N[:,1]*1.4+ruido(V,(7,7,7),5,3)*1.6-.35,0,1)[:,None]*W[:,[m.index('casca')]]*.75; C[:,:3] = C[:,:3]*(1-k)+np.array([.045,.06,.02])*k; return C
    b.esculpe(.0115, 10500, {'cabeca': (.0055, 7000, .02)}, pinta=musgo)

# =================== RASTRO: anda de costas. Pés virados, cabelo de raiz ===================
def rastro():
    b = Bicho('rastro')
    b.cor('barro', (.075,.058,.044), .85, carne); b.cor('raiz', (.05,.036,.024), .9, raiz); b.cor('pele', (.36,.3,.24), .55, pele); b.cor('musgo', (.05,.075,.028), .95, casca); b.cor('dente', (.62,.54,.38), .35); b.cor('fundo', (.03,.006,.005), .4); b.cor('unha', (.09,.07,.05), .4)
    b.junta('raiz', None, (0,1.2,0)); b.junta('peito', 'raiz', (0,1.62,.0)); b.junta('pescoco', 'peito', (0,2.02,.08)); b.junta('cabeca', 'pescoco', (0,2.2,.17)); b.junta('queixo', 'cabeca', (0,2.2,.2))
    b.tubo([(0,1.16,.0),(0,1.4,.03),(0,1.72,.0),(0,1.98,.05)], [.125,.1,.15,.1], ['raiz','peito','peito'], 'barro', .08)
    for l in (1,-1):
        b.elip((l*.1,1.78,.05), (.12,.17,.12), 'peito', 'barro', k=.06); b.cap((0,1.96,.03), (l*.25,1.95,.03), .07, .066, 'peito', 'barro', .07)
        b.tubo([(l*.045,1.9,-.12),(l*.17,1.72,-.13),(l*.12,1.55,-.1)], [.03,.035,.02], 'peito', 'barro', .05) # escápula
        for i in range(6): y = 1.76-i*.062; b.tubo([(l*.03,y+.03,-.12),(l*.15,y,-.075),(l*.165,y-.035,.05)], [.015,.018,.012], 'peito', 'barro', .022)
    for i in range(11): y = 1.2+i*.076; b.elip((0,y,-.105-.035*math.sin(i/10*math.pi)+.05*(i/10)**3), (.02,.022,.034), 'raiz' if i < 4 else 'peito', 'barro', k=.025) # espinha
    b.elip((0,1.13,-.02), (.15,.11,.12), 'raiz', 'barro', k=.08)
    for l,n in ((1,'E'),(-1,'D')):
        o,c,p = esp((.27,1.95,.03),l),esp((.35,1.27,-.06),l),esp((.33,.62,.06),l)
        b.junta('braco'+n,'peito',o); b.junta('ante'+n,'braco'+n,c); b.junta('mao'+n,'ante'+n,p)
        b.tubo([o,(o+c)/2+A([l*.01,0,.01]),c], [.062,.046,.04], 'braco'+n, 'barro', .05); b.elip(c, (.046,.05,.048), 'ante'+n, 'barro', k=.03)
        b.tubo([c,c+(p-c)*.35,p], [.042,.044,.028], 'ante'+n, 'barro', .03)
        b.elip(p+A([0,-.05,.01]), (.045,.075,.025), 'mao'+n, 'pele', k=.03)
        dedos(b, p+A([0,-.1,.01]), [(l*.28,-1,.05),(l*.1,-1,.08),(-l*.06,-1,.08),(-l*.22,-1,.05)], .33, .0145, 'mao'+n, 'pele', 'unha', curva=(0,0,.12), k=.014)
        dedos(b, p+A([-l*.03,-.03,.02]), [(-l*.7,-1,.35)], .2, .015, 'mao'+n, 'pele', 'unha', curva=(0,0,.12), k=.014)
        o,c,p = esp((.115,1.12,0),l),esp((.15,.61,-.05),l),esp((.145,.09,.03),l) # joelho e pé ao contrário
        b.junta('coxa'+n,'raiz',o); b.junta('canela'+n,'coxa'+n,c); b.junta('pe'+n,'canela'+n,p)
        b.tubo([o,(o+c)/2,c], [.09,.066,.05], 'coxa'+n, 'barro', .06); b.elip(c+A([0,0,-.02]), (.05,.06,.05), 'canela'+n, 'barro', k=.03)
        b.tubo([c,c+(p-c)*.3+A([0,0,.03]),p], [.046,.05,.032], 'canela'+n, 'barro', .03)
        b.tubo([p+A([0,-.02,.05]),p+A([0,-.03,-.06]),p+A([l*.015,-.055,-.2])], [.04,.042,.03], 'pe'+n, 'barro', .03)
        for i in range(5): x = l*(.045-.022*i); b.cap(p+A([x*.8,-.055,-.18]), p+A([x*1.3,-.07,-.27-.012*(2-abs(i-2))]), .016, .011, 'pe'+n, 'pele', .012)
    # cabeça: rosto liso, sem olhos, boca de gente
    b.agora = 'cabeca'
    b.tubo([(0,1.98,.05),(0,2.12,.14),(0,2.2,.17)], [.062,.055,.06], 'pescoco', 'barro', .04)
    b.elip((0,2.33,.17), (.098,.135,.12), 'cabeca', 'pele', k=.03); b.elip((0,2.23,.235), (.066,.07,.06), 'cabeca', 'pele', k=.05)
    for l in (1,-1): b.elip((l*.042,2.35,.29), (.026,.02,.03), 'cabeca', 'pele', k=.04, op=1); b.elip((l*.058,2.28,.24), (.03,.025,.03), 'cabeca', 'pele', k=.03)
    b.cap((0,2.36,.28), (0,2.3,.298), .008, .013, 'cabeca', 'pele', .03)
    b.tubo([(-.05,2.17,.2),(-.035,2.135,.255),(0,2.125,.275),(.035,2.135,.255),(.05,2.17,.2)], [.024,.027,.028,.027,.024], 'queixo', 'pele', .02)
    b.elip((0,2.21,.27), (.058,.032,.075), 'cabeca', 'fundo', k=.008, op=1)
    for i in range(8): x = -.04+i*.0114; z = .281-x*x*13; b.elip((x,2.226,z), (.0062,.013,.006), 'cabeca', 'dente', k=.003); b.elip((x,2.196,z-.004), (.006,.012,.006), 'queixo', 'dente', k=.003)
    # cabelo de raízes, folhas e musgo
    for i in range(130):
        a = rng.uniform(0, 2*math.pi); f = math.cos(a); s = math.sin(a); frente = f > .5
        if (f > .82 and rng.random() < .93) or (frente and rng.random() < .6): continue
        h = rng.uniform(.35,.95)*(1. if f < .2 else .7); r0 = rng.uniform(.012,.024)
        p0 = A([.05*s*rng.uniform(0,1),2.475-rng.uniform(0,.02),.16+.06*f*rng.uniform(0,1)]); p1 = A([.115*s,2.33,.17+.135*f]); p2 = A([(.13+rng.uniform(0,.07))*s,2.33-h*.45,.12+(.15+rng.uniform(0,.05))*f]); p3 = A([(.15+rng.uniform(0,.13))*s+rng.uniform(-.03,.03),2.33-h,.06+(.17+rng.uniform(0,.08))*f])
        b.tubo([p0,p1,p2,p3], [r0,r0*1.1,r0*.85,.003], ['cabeca','cabeca','pescoco' if h < .5 else 'peito'], 'musgo' if rng.random() < .22 else 'raiz', .012)
    b.agora = 'corpo'
    for i in range(34): # trapos de folhas nas costas e quadril
        a = rng.uniform(0,2*math.pi); y = rng.choice([1.9,1.84,1.2,1.15]); r = .17 if y > 1.5 else .13; p = A([math.sin(a)*r,y,math.cos(a)*r*.62]); L = rng.uniform(.25,.6)
        b.tubo([p, p+A([math.sin(a)*.03,-L*.5,math.cos(a)*.03]), p+A([math.sin(a)*.02,-L,math.cos(a)*.03])], [.03,.022,.004], 'peito' if y > 1.5 else 'raiz', 'musgo' if i%2 else 'raiz', .02)
    b.esculpe(.0098, 11500, {'cabeca': (.0052, 9000, .012)})

# =================== GUARÁ-CEGO: caça pelo som ===================
def guara():
    b = Bicho('guara')
    b.cor('pelo', (.13,.055,.026), .9, pelo); b.cor('preto', (.018,.014,.013), .8, pelo); b.cor('crina', (.02,.015,.014), .9, pelo_longo); b.cor('osso', (.34,.28,.2), .45, pele); b.cor('claro', (.2,.16,.115), .9, pelo); b.cor('gengiva', (.24,.035,.03), .3, carne); b.cor('dente', (.62,.55,.38), .3); b.cor('fundo', (.02,.004,.004), .4)
    b.junta('raiz', None, (0,1.5,-.35)); b.junta('peito', 'raiz', (0,1.56,.2)); b.junta('pescoco', 'peito', (0,1.68,.45)); b.junta('cabeca', 'pescoco', (0,2.02,.78)); b.junta('queixo', 'cabeca', (0,1.98,.86)); b.junta('rabo', 'raiz', (0,1.5,-.62))
    b.junta('orelhaE','cabeca',(.075,2.13,.74)); b.junta('orelhaD','cabeca',(-.075,2.13,.74))
    b.tubo([(0,1.5,-.55),(0,1.47,-.2),(0,1.46,.1),(0,1.55,.38)], [.15,.125,.185,.15], ['raiz','raiz','peito'], 'pelo', .1)
    b.elip((0,1.34,.2), (.12,.2,.24), 'peito', 'pelo', k=.1)
    for i in range(8):
        z = .32-i*.075
        for l in (1,-1): b.tubo([(l*.05,1.63,z-.03),(l*.165,1.5,z),(l*.15,1.32,z+.03),(l*.06,1.2,z+.05)], [.014,.017,.016,.01], 'peito' if i < 5 else 'raiz', 'pelo', .025)
    for i in range(13): z = .42-i*.08; b.elip((0,1.64-.0*i+.02*math.sin(i*.5),z), (.022,.035,.028), 'peito' if i < 6 else 'raiz', 'crina', k=.03)
    for i in range(46): # crina
        t = rng.random(); z = .74-t*.95; y = 1.68+.42*max(0,(z-.15)/.6)**1.1; b.cap((rng.uniform(-.04,.04),y-.02,z), (rng.uniform(-.09,.09),y+rng.uniform(.08,.2),z-rng.uniform(.08,.2)), .026, .003, 'pescoco' if z > .32 else 'peito', 'crina', .025)
    b.tubo([(0,1.56,.36),(0,1.75,.54),(0,1.98,.74)], [.135,.105,.09], ['peito','pescoco'], 'pelo', .08); b.tubo([(0,1.62,.52),(0,1.86,.72)], [.07,.06], 'pescoco', 'claro', .05)
    b.tubo([(0,1.55,-.55),(0,1.45,-.8),(0,1.15,-.98),(0,.92,-1.02)], [.06,.075,.08,.03], 'rabo', 'pelo', .05); b.cap((0,1.02,-1.01),(0,.8,-1.02),.06,.012,'rabo','claro',.04)
    # cabeça: crânio puxado, pele em cima dos olhos
    b.agora = 'cabeca'
    b.cap((0,1.86,.66), (0,1.98,.74), .1, .092, 'pescoco', 'pelo', .05)
    b.elip((0,2.055,.79), (.086,.088,.115), 'cabeca', 'pelo', k=.05); b.elip((0,2.09,.87), (.05,.035,.06), 'cabeca', 'osso', k=.03)
    b.tubo([(0,2.095,.89),(0,2.062,1.02),(0,2.03,1.18),(0,2.018,1.29)], [.033,.02,.0145,.0135], 'cabeca', 'osso', .03) # osso do nariz
    b.elip((0,2.02,1.325), (.0125,.019,.035), 'cabeca', 'fundo', k=.006, op=1); b.cap((0,2.0,1.29), (0,2.022,1.3), .0022, .002, 'cabeca', 'osso', .003)
    for l,n in ((1,'E'),(-1,'D')):
        b.tubo([(l*.052,2.03,.93),(l*.034,2.008,1.08),(l*.0225,1.999,1.2),(l*.021,1.997,1.292)], [.032,.0225,.0165,.015], 'cabeca', 'osso', .022) # maxila
        b.cap((l*.05,2.055,1.0), (l*.034,2.024,1.22), .0075, .004, 'cabeca', 'osso', .014, op=1); b.elip((l*.056,2.02,1.035), (.009,.007,.012), 'cabeca', 'fundo', k=.006, op=1)
        b.tubo([(l*.058,2.035,.965),(l*.098,2.018,.9),(l*.108,2.022,.83),(l*.085,2.04,.755)], [.017,.0115,.0105,.014], 'cabeca', 'osso', .018) # arco da face
        b.elip((l*.062,2.078,.925), (.03,.0245,.034), 'cabeca', 'fundo', R=rot(0,l*.45,0), k=.01, op=1); b.tubo([(l*.03,2.108,.945),(l*.062,2.112,.915),(l*.092,2.09,.885)], [.009,.011,.007], 'cabeca', 'osso', .015) # órbita funda
        R = rot(-.22,l*.35,-l*.42); c = A([l*.13,2.28,.7]); b.elip(c, (.066,.175,.026), 'orelha'+n, 'pelo', R=R, k=.03); b.elip(c+R@A([0,-.01,.03]), (.045,.14,.022), 'orelha'+n, 'gengiva', R=R, k=.02, op=1); b.cap((l*.065,2.12,.76),(l*.1,2.18,.73),.035,.04,'orelha'+n,'pelo',.03)
        for (x,y,w) in ((.17,2.4,.03),(.075,2.36,.024)): b.elip((l*x,y,.7), (w,w*.8,.06), 'orelha'+n, 'gengiva', k=.01, op=1) # orelha rasgada
        b.tubo([(l*.062,1.99,.83),(l*.053,1.958,.95),(l*.031,1.945,1.12),(l*.0125,1.95,1.265)], [.019,.0155,.0115,.0105], 'queixo', 'osso', .012); b.cap((l*.062,1.985,.85), (l*.066,2.035,.875), .015, .008, 'queixo', 'osso', .015)
        for i in range(3): b.cap((l*(.062-.004*i),2.005,.9+.024*i), (l*(.055-.003*i),1.962,.9+.03*i), .0052, .004, 'queixo', 'gengiva', .008) # tendões
        for (z0,g,r) in ((.985,.017,.0095),(1.02,.026,.0115),(1.058,.021,.0095),(1.094,.017,.0082),(1.128,.012,.007),(1.162,.014,.007),(1.2,.009,.006)):
            x = l*(.047-(z0-.98)*.095); j = rng.uniform(-.004,.004); b.cap((x,1.99,z0), (x*1.04,1.984-g,z0+j), r, .0016, 'cabeca', 'dente', .003); b.cap((x*.86,1.955,z0+.018), (x*.9,1.962+g*.75,z0+.018-j), r*.85, .0015, 'queixo', 'dente', .003)
        b.tubo([(l*.0235,1.99,1.27),(l*.029,1.958,1.285),(l*.0295,1.915,1.277)], [.0095,.0075,.0014], 'cabeca', 'dente', .004); b.tubo([(l*.0155,1.952,1.243),(l*.0245,1.975,1.256),(l*.0265,2.004,1.25)], [.0085,.0065,.0014], 'queixo', 'dente', .004)
        for i in range(3): x = l*(.0045+.0062*i); b.cap((x,1.988,1.308-.004*i), (x*1.05,1.972-.002*i,1.312-.004*i), .0036, .0018, 'cabeca', 'dente', .002); b.cap((x*.7,1.955,1.27), (x*.75,1.968,1.274), .003, .0014, 'queixo', 'dente', .002)
        for i in range(24): # pele que acaba em farrapos sobre o osso
            t = rng.random(); a = .25+t*1.9; p = A([l*.082*math.sin(a),2.055+.082*math.cos(a),.835+rng.uniform(-.02,.03)]); q = p+A([l*rng.uniform(-.004,.014),-.012-rng.random()*.03*t,rng.uniform(.035,.1)*(1-.35*t)]); b.cap(p, q, .013, .0018, 'cabeca', 'pelo' if rng.random() < .7 else 'preto', .014)
    b.elip((0,1.962,1.06), (.021,.0075,.15), 'queixo', 'gengiva', k=.008); b.elip((0,1.988,1.1), (.021,.012,.17), 'cabeca', 'fundo', k=.005, op=1)
    # pernas de pau
    b.agora = 'corpo'
    for l,n in ((1,'E'),(-1,'D')):
        for par,(o,c,p,q) in {'f':((.12,1.46,.3),(.125,.92,.18),(.12,.36,.27),(.12,.05,.27)),'t':((.11,1.46,-.48),(.13,.98,-.36),(.12,.42,-.62),(.12,.05,-.56))}.items():
            o,c,p,q = (esp(v,l) for v in (o,c,p,q)); t = par+n
            b.junta('coxa'+t,'peito' if par=='f' else 'raiz',o); b.junta('canela'+t,'coxa'+t,c); b.junta('pe'+t,'canela'+t,p)
            b.elip(o+A([0,-.03,0]), (.062,.17,.12 if par=='t' else .095), 'coxa'+t, 'pelo', k=.08)
            b.tubo([o+A([0,-.1,0]),(o+c)/2,c], [.075,.047,.036], 'coxa'+t, 'pelo', .05); b.elip(c, (.038,.045,.042), 'canela'+t, 'preto', k=.03)
            b.tubo([c,(c+p)/2,p], [.036,.027,.024], 'canela'+t, 'preto', .025); b.elip(p, (.028,.034,.032), 'pe'+t, 'preto', k=.02)
            b.tubo([p,q+A([0,.02,0])], [.024,.026], 'pe'+t, 'preto', .02)
            for i in range(3): x = (i-1)*.026; b.cap(q+A([x*.6,.0,.02]), q+A([x,-.028,.1]), .022, .013, 'pe'+t, 'preto', .015); b.cap(q+A([x,-.026,.1]), q+A([x,-.045,.135]), .008, .002, 'pe'+t, 'dente', .005)
    b.esculpe(.0105, 11000, {'cabeca': (.0038, 13000, .008)})

# =================== OLHEIRA: urutau gigante, parece tronco até abrir os olhos ===================
def olheira():
    b = Bicho('olheira')
    b.cor('pena', (.105,.088,.07), .95, pena); b.cor('escura', (.03,.025,.022), .95, pena); b.cor('clara', (.23,.2,.165), .95, pena); b.cor('bico', (.05,.045,.04), .35); b.cor('boca', (.38,.06,.055), .3, carne); b.cor('fundo', (.05,.006,.008), .4); b.cor('garra', (.04,.035,.03), .4, casca)
    b.junta('raiz', None, (0,.9,-.1)); b.junta('peito', 'raiz', (0,1.5,0)); b.junta('cabeca', 'peito', (0,2.15,.05)); b.junta('queixo', 'cabeca', (0,2.24,.05)); b.junta('asaE','peito',(.4,1.85,-.05)); b.junta('asaD','peito',(-.4,1.85,-.05)); b.junta('olhoE','cabeca',(.27,2.44,.27)); b.junta('olhoD','cabeca',(-.27,2.44,.27)); b.junta('cauda','raiz',(0,.7,-.2))
    b.tubo([(0,.45,-.12),(0,1.1,-.02),(0,1.65,.0),(0,1.96,.0)], [.17,.27,.33,.3], ['raiz','peito','peito'], 'pena', .15)
    # cabeça larga e chata
    b.agora = 'cabeca'
    b.elip((0,2.42,.04), (.43,.27,.36), 'cabeca', 'pena', k=.12); b.elip((0,2.3,.17), (.4,.13,.33), 'cabeca', 'pena', k=.08)
    for l,n in ((1,'E'),(-1,'D')):
        b.elip((l*.25,2.47,.23), (.2,.19,.17), 'cabeca', 'pena', k=.06); b.elip((l*.27,2.44,.3), (.142,.142,.16), 'cabeca', 'escura', k=.015, op=1) # órbita
        b.tubo([(l*.1,2.6,.36),(l*.24,2.655,.33),(l*.4,2.6,.18)], [.03,.045,.03], 'cabeca', 'clara', .04) # sobrancelha
        for i in range(6): a = i/5; b.cap((l*(.12+.24*a),2.62,.26-.2*a), (l*(.13+.28*a),2.72+.05*math.sin(a*3),.1-.22*a), .035, .004, 'cabeca', 'escura' if i%2 else 'pena', .03) # tufos
    b.tubo([(0,2.44,.38),(0,2.4,.46),(0,2.33,.485)], [.05,.034,.01], 'cabeca', 'bico', .02)
    # goela enorme: a cabeça é cortada embaixo e o queixo é uma concha solta
    b.caixa((0,2.1,.05), (.7,.176,.7), 'cabeca', 'boca', r=.01, k=.012, op=1)
    b.elip((0,2.195,.115), (.4,.098,.36), 'queixo', 'pena', k=.004)
    b.elip((0,2.315,.14), (.35,.105,.3), 'queixo', 'boca', k=.012, op=1); b.elip((0,2.24,-.02), (.17,.13,.15), 'queixo', 'fundo', k=.05, op=1)
    b.elip((0,2.21,.24), (.07,.022,.17), 'queixo', 'boca', k=.03) # língua
    for i in range(11): x = (i-5)*.058; q = math.sqrt(max(0,1-(x/.36)**2)); L = rng.uniform(.03,.055); b.cap((x,2.285,.115+.305*q), (x*.96,2.27-L,.115+.29*q), .014, .0025, 'cabeca', 'garra', .008) # serrilha do bico
    # penas em camadas
    b.agora = 'corpo'
    for fila in range(13):
        y = 2.12-fila*.115; n = 17; rr = .345 if y > 1.6 else .345-(1.6-y)*.14
        for i in range(n):
            a = (i+.5*(fila%2))/n*2*math.pi+rng.uniform(-.07,.07); s,c = math.sin(a),math.cos(a); p = A([s*rr*1.02,y,c*rr*.95-.02]); q = p+A([s*.012,-.2-rng.random()*.06,c*.02]); m = rng.choice(['pena','pena','clara','escura'])
            b.elip((p+q)/2, (.062,.15,.018), 'peito' if y > 1.3 else 'raiz', m, R=rot(-.12,a,0), k=.012)
    for l,n in ((1,'E'),(-1,'D')): # asas fechadas com pontas compridas
        b.elip((l*.35,1.55,-.06), (.08,.5,.22), 'asa'+n, 'pena', R=rot(.1,0,l*.06), k=.06)
        for fila in range(4):
            for i in range(6):
                z = .15-i*.075; y = 1.95-fila*.24-i*.05; L = .3+fila*.05+i*.03; b.elip((l*(.425-.012*fila),y-L*.6,z-.03), (.016,L*.72,.05), 'asa'+n, rng.choice(['pena','clara','escura']), R=rot(.12+.03*i,0,l*.05), k=.012)
        for i in range(5): b.elip((l*(.34-.05*i),.62-.05*i,-.24-.02*i), (.016,.5,.052), 'asa'+n, 'escura' if i%2 else 'pena', R=rot(.12,0,-l*.12), k=.012)
        for i in range(3): b.tubo([(l*.16,.42,.12),(l*(.1+.07*i),.33,.26),(l*(.09+.08*i),.22,.34),(l*(.09+.08*i),.12,.32)], [.05,.042,.035,.006], 'raiz', 'garra', .02)
    for i in range(7): x = (i-3)*.06; b.elip((x,-.1-.05*abs(i-3)*-1,-.3), (.052,.78,.016), 'cauda', 'escura' if i%2 else 'pena', R=rot(.08,0,x*.5), k=.012)
    b.elip((0,2.3,.1), (.27,.2,.25), 'peito', 'fundo', k=.04, op=1)
    b.esculpe(.0145, 13000, {'cabeca': (.0085, 7000, .02)}, dureza=.06)

# =================== GENTE: o Tião de verdade e o Compadre, que só parece gente ===================
def gente(nome, falso):
    b = Bicho(nome); f = falso
    b.cor('jaqueta', (.075,.082,.05), .9, pano); b.cor('calca', (.085,.07,.05), .92, pano); b.cor('couro', (.05,.03,.018), .5, pele); b.cor('bota', (.03,.02,.014), .5, pele)
    b.cor('pele', (.36,.27,.21) if f else (.33,.18,.115), .6, pele); b.cor('chapeu', (.13,.095,.055), .9, pele); b.cor('cabelo', (.02,.016,.013), .8, pelo); b.cor('metal', (.45,.36,.16), .3); b.cor('boca', (.16,.02,.02), .3); b.cor('dente', (.6,.53,.38), .35); b.cor('fundo', (.02,.003,.003), .5); b.cor('radio', (.02,.02,.02), .45); b.cor('camisa', (.3,.27,.2), .9, pano)
    e = .1 if f else 0 # esticado
    b.junta('raiz', None, (0,.95,0)); b.junta('peito', 'raiz', (0,1.18,0)); b.junta('pescoco', 'peito', (0,1.46+e*.2,-.01)); b.junta('cabeca', 'pescoco', (0,1.56+e,.01)); b.junta('queixo', 'cabeca', (0,1.6+e,.03))
    # tronco com jaqueta
    b.tubo([(0,.96,0),(0,1.12,.005),(0,1.32,.005)], [.132,.13,.128], ['raiz','peito'], 'jaqueta', .1)
    for l in (1,-1): b.caixa((l*.07,1.3,.0), (.095,.13,.098), 'peito', 'jaqueta', r=.08, k=.09); b.cap((l*.03,1.45,-.02), (l*.165,1.405,-.012), .062, .068, 'peito', 'jaqueta', .06); b.elip((l*.1,.93,0), (.1,.11,.115), 'raiz', 'calca', k=.06)
    b.caixa((0,.9,0), (.165,.05,.11), 'raiz', 'jaqueta', r=.05, k=.05)
    b.caixa((0,.965,0), (.158,.02,.12), 'raiz', 'couro', r=.02, k=.008); b.caixa((0,.965,.118), (.022,.018,.008), 'raiz', 'metal', r=.004, k=.004)
    b.tubo([(.0,1.43,.112),(.008,1.2,.137),(.0,.9,.118)], [.007,.007,.007], ['peito','raiz'], 'couro', .008) # abertura
    for i in range(4): b.elip((.024+(.022 if f and i%2 else 0),1.36-i*.11,.13), (.009,.009,.006), 'peito', 'couro', k=.003)
    for l in (1,-1): b.caixa((l*.082,1.31,.118), (.042,.044,.01), 'peito', 'jaqueta', R=rot(-.1,l*.22,0), r=.008, k=.008); b.caixa((l*.082,1.345,.126), (.045,.014,.008), 'peito', 'jaqueta', R=rot(-.1,l*.22,0), r=.006, k=.004); b.caixa((l*.1,1.0,.1), (.055,.05,.012), 'raiz', 'jaqueta', R=rot(0,l*.35,0), r=.01, k=.01)
    b.elip((-.09,1.385,.125), (.02,.024,.008), 'peito', 'metal', k=.004)
    for l in (1,-1): b.tubo([(l*.02,1.475,-.085),(l*.078,1.475,-.02),(l*.06,1.44,.075),(l*.018,1.39,.118)], [.022,.02,.019,.01], 'peito', 'jaqueta', .02) # gola
    b.caixa((.165,.95,.02), (.02,.06,.032), 'raiz', 'radio', r=.008, k=.006); b.cap((.165,1.0,.035), (.165,1.14,.035), .006, .004, 'raiz', 'radio', .004)
    for l,n in ((1,'E'),(-1,'D')):
        k = 1.33 if f else 1. ; o = esp((.185,1.4,-.012),l); c = o+A([l*.075,-.265*k,-.02]); p = c+A([l*.045,-.235*k,.055])
        b.junta('braco'+n,'peito',o); b.junta('ante'+n,'braco'+n,c); b.junta('mao'+n,'ante'+n,p)
        b.tubo([o,(o+c)/2,c], [.068,.057,.05], 'braco'+n, 'jaqueta', .04); b.tubo([c,(c+p)/2,p+A([0,.03,0])], [.05,.047,.041], 'ante'+n, 'jaqueta', .03); b.cap(p+A([-l*.003,.045,-.006]), p+A([0,.018,0]), .044, .045, 'ante'+n, 'jaqueta', .006)
        d = (p-c)/np.linalg.norm(p-c); m = p+d*.045; b.cap(p, m, .024, .027, 'mao'+n, 'pele', .015); b.elip(m+d*.02, (.018,.045,.038), 'mao'+n, 'pele', k=.015)
        kk = 1.75 if f else 1
        for i in range(4): z = (i-1.5)*.0175; b.tubo([m+d*.045+A([0,0,z]), m+d*(.045+.038*kk)+A([-l*.004,0,z*1.12]), m+d*(.045+.07*kk)+A([-l*.018,0,z*1.1])], [.0092,.0085,.0055 if f else .0072], 'mao'+n, 'pele', .006)
        b.tubo([m+A([0,0,.03]), m+d*.035+A([-l*.01,0,.052]), m+d*.066*kk+A([-l*.02,0,.055])], [.0115,.0105,.0075], 'mao'+n, 'pele', .01)
        o,c,p = esp((.095,.9,0),l),esp((.108,.49,.012),l),esp((.112,.09,-.012),l)
        b.junta('coxa'+n,'raiz',o); b.junta('canela'+n,'coxa'+n,c); b.junta('pe'+n,'canela'+n,p)
        b.tubo([o,(o+c)/2,c], [.098,.08,.064], 'coxa'+n, 'calca', .04); b.tubo([c,c+(p-c)*.35,p+A([0,.12,0])], [.063,.064,.056], 'canela'+n, 'calca', .03)
        b.tubo([p+A([0,.2,0]),p+A([0,.05,0]),p+A([0,-.03,0])], [.053,.05,.052], 'pe'+n, 'bota', .012); b.tubo([p+A([0,-.03,.0]),p+A([l*.006,-.036,.1]),p+A([l*.012,-.045,.17])], [.05,.047,.038], 'pe'+n, 'bota', .02); b.caixa(p+A([l*.005,-.078,.055]), (.048,.013,.145), 'pe'+n, 'radio', r=.012, k=.006)
    # pescoço e cabeça
    b.agora = 'cabeca'
    b.tubo([(0,1.42,-.02),(0,1.5+e*.6,-.012),(0,1.57+e,.0)], [.06,.051 if not f else .042,.052], 'pescoco', 'pele', .02)
    if f:
        for l in (1,-1): b.cap((l*.04,1.44,.02),(l*.03,1.58+e,-.02),.012,.01,'pescoco','pele',.02)
    y = 1.68+e; h = lambda dx,dy,dz: (dx,y+dy,.02+dz)
    b.elip(h(0,.03,-.012), (.077,.098,.095), 'cabeca', 'pele', k=.02); b.elip(h(0,-.02,.03), (.062,.07,.062), 'cabeca', 'pele', k=.04)
    b.tubo([h(-.05,.026,.068),h(0,.03,.087),h(.05,.026,.068)], [.013,.014,.013], 'cabeca', 'pele', .02) # testa
    b.tubo([h(0,.022,.088),h(0,-.004,.103),h(0,-.015,.109)], [.0085,.0105,.0135], 'cabeca', 'pele', .014) # nariz
    for l in (1,-1):
        b.elip(h(l*.012,-.017,.1), (.009,.008,.011), 'cabeca', 'pele', k=.008); b.elip(h(l*.0065,-.0235,.106), (.0045,.004,.006), 'cabeca', 'fundo', k=.003, op=1)
        b.elip(h(l*.031,.007,.09), (.02 if f else .0155,.0135 if f else .0095,.02), 'cabeca', 'pele', k=.012, op=1); b.elip(h(l*.031,.007,.068), (.0135,.0135,.0135), 'cabeca', 'fundo' if f else 'dente', k=.004) # olho
        b.tubo([h(l*.016,.0145,.083),h(l*.031,.0185,.0835),h(l*.045,.013,.075)], [.004,.0045,.004], 'cabeca', 'pele', .006); b.tubo([h(l*.016,.001,.082),h(l*.031,-.004,.082),h(l*.045,.001,.074)], [.003,.0035,.003], 'cabeca', 'pele', .006)
        b.elip(h(l*.046,-.016,.066), (.02,.015,.018), 'cabeca', 'pele', k=.02); b.elip(h(l*.079,.004,-.005), (.009,.03,.018), 'cabeca', 'pele', R=rot(0,l*.35,0), k=.008); b.elip(h(l*.086,.004,.002), (.006,.018,.009), 'cabeca', 'pele', k=.005, op=1)
        if not f: b.tubo([h(l*.022,.032,.09),h(l*.046,.034,.079)], [.0045,.0035], 'cabeca', 'cabelo', .005)
        b.tubo([h(l*.062,-.03,.008),h(l*.05,-.074,.035),h(l*.018,-.093,.07)], [.018,.018,.019], 'queixo', 'pele', .025)
    b.elip(h(0,-.09,.072), (.022,.017,.018), 'queixo', 'pele', k=.02); b.elip(h(0,-.075,.04), (.05,.02,.045), 'queixo', 'pele', k=.025)
    if f: # sorriso largo demais, com garganta de verdade
        b.elip(h(0,-.052,.066), (.056,.013,.05), 'cabeca', 'fundo', k=.004, op=1); b.elip(h(0,-.068,.052), (.042,.008,.036), 'queixo', 'boca', k=.006)
        b.tubo([h(-.055,-.034,.052),h(-.03,-.045,.082),h(0,-.047,.09),h(.03,-.045,.082),h(.055,-.034,.052)], [.004,.0055,.006,.0055,.004], 'cabeca', 'pele', .006)
        for i in range(14):
            x = -.045+i*.00692; z = .083-x*x*13; b.elip(h(x,-.0505,z), (.0034,.0088,.0038), 'cabeca', 'dente', k=.0015); b.elip(h(x,-.0655,z-.004), (.0033,.008,.0038), 'queixo', 'dente', k=.0015)
    else:
        b.tubo([h(-.025,-.046,.083),h(0,-.0435,.0935),h(.025,-.046,.083)], [.0045,.0065,.0045], 'cabeca', 'pele', .006); b.tubo([h(-.022,-.055,.082),h(0,-.057,.0915),h(.022,-.055,.082)], [.0045,.007,.0045], 'queixo', 'pele', .006)
        for i in range(26): x = rng.uniform(-.036,.036); b.cap(h(x,-.03+rng.uniform(-.004,.004),.097-x*x*9), h(x*1.25,-.045-abs(x)*.25,.0985-x*x*10), .0048, .002, 'cabeca', 'cabelo', .006) # bigode
        for i in range(40): a = rng.uniform(1.0,5.3); b.cap(h(.074*math.sin(a),.03,.0+.09*math.cos(a)-.01), h(.08*math.sin(a),-.045+rng.uniform(-.01,.02),.0+.088*math.cos(a)-.012), .011, .005, 'cabeca', 'cabelo', .01)
    # chapéu de aba
    R = rot(.09 if not f else .2,0,.03 if not f else -.09); hc = A(h(0,.078,-.01))
    b.elip(hc, (.158,.011,.168), 'cabeca', 'chapeu', R=R, k=.01); b.elip(hc+R@A([0,.012,0]), (.15,.008,.155), 'cabeca', 'chapeu', R=R, k=.02)
    b.tubo([hc+R@A([0,.005,0]),hc+R@A([0,.07,-.004])], [.092,.076], 'cabeca', 'chapeu', .012); b.elip(hc+R@A([0,.15,.01]), (.018,.03,.09), 'cabeca', 'chapeu', R=R, k=.03, op=1); b.caixa(hc+R@A([0,.022,0]), (.088,.013,.092), 'cabeca', 'couro', R=R, r=.086, k=.004)
    b.esculpe(.0068, 11500, {'cabeca': (.0031, 9500, .0055)}, macio=.012, dureza=.035)

if __name__ == '__main__':
    T = dict(escora=escora, rastro=rastro, guara=guara, olheira=olheira, compadre=lambda: gente('compadre', True), tiao=lambda: gente('tiao', False))
    for n in (sys.argv[1:] or T): T[n]()
