from carlib import *
# Eigene Karosserien: jede Funktion liefert ein Auto (Verformung + Anbauteile)
TL=('BodyTaillights','BodyTurnsignalsRear'); HL=('BodyHeadlights',)
def slats(c,x0,x1,y0,y1,n,kind='chrome',t=.006):
    for y in np.linspace(y0,y1,n): c.proj(rrect(x0,y-t,x1,y+t,t*.9),'f',kind,.014,.02,.022,False)
def grille(c,poly,kind='dark',m=False,off=.004): c.proj(poly,'f',kind,off,.05,.024,m)
def drl(c,ctrl,w=.016,kind='head',off=.012,ax='f'): c.proj(stroke(curve(ctrl),w,w*.8),ax,kind,off,.012,.012)
def lens(c,x,y,r=.027,kind='head'): c.proj(circle(x,y,r*1.35),'f','chrome',.008,.012,.012); c.proj(circle(x,y,r),'f',kind,.013,.012,.01)
def vael(Car,Warp):      # Mittelmotor-Supersportwagen
    c=Car(Warp(W=.89)); c.splitter(); c.skirt(); c.diffuser(); c.plate(.33); c.exhaust([.10],.47,.05)
    grille(c,rrect(.40,.22,.74,.40,.05,skew=.25),m=True); drl(c,[(-.62,.905),(0,.915),(.62,.905)],.012,'brake',.01,'r'); return c
def gt(Car,Warp):        # klassischer Gran Turismo: lange Haube
    c=Car(Warp(W=.87,front=.16,nose=.02,tail=-.02,cab=(-.05,-.22,-.40,-.62),deck={-2.05:.05,-1.3:.0,0:.0,.9:.03,1.5:.0,2.0:.09,2.45:.12},roof={-2.05:0,-.3:.05,.8:.05,2.45:0}),skip=HL+TL)
    grille(c,rrect(-.42,.30,.42,.56,.09)); slats(c,-.40,.40,.335,.525,6)
    c.proj(stroke(curve([(.50,.60),(.66,.655),(.86,.70)]),.10,.07),'f','gloss',.005,.03); drl(c,[(.50,.63),(.66,.685),(.86,.73)]); lens(c,.60,.61);lens(c,.70,.64)
    grille(c,rrect(.52,.20,.80,.34,.04,skew=.15),m=True)
    c.proj(rrect(-.70,.70,.70,.80,.04),'r','gloss',.004,.03,.022,False)
    for y in(.725,.775): c.proj(rrect(.30,y-.012,.66,y+.012,.01),'r','brake',.01,.012,.012)
    c.fendervents(4); c.splitter(.13,.04); c.skirt(.14,'gloss',.03); c.diffuser(); c.plate(.34); c.exhaust([.44,.55],.25,.042); return c
def hyper(Car,Warp):     # flacher, breiter Hypercar
    c=Car(Warp(W=.92,ws=1,front=-.04,rear=-.10,nose=.05,tail=-.10,cab=(.0,.10,.14,.05),deck={-2.05:.10,-1.5:-.02,-.5:-.03,.6:-.05,2.0:-.03,2.45:-.06},roof={-2.05:-.03,-.3:-.055,.6:-.05,2.45:0},ff=.03,rf=.07,topw=.88,snout=.05),skip=HL+TL)
    c.proj(rrect(.34,.17,.80,.44,.08,skew=.3),'f','dark',.004,.05)
    for i in range(3): drl(c,[(.46+i*.10,.53-i*.0),(.56+i*.10,.62)],.022)
    c.proj(rrect(-.86,.66,.86,.735,.03),'r','gloss',.004,.03,.022,False); c.proj(rrect(-.82,.69,.82,.706,.007),'r','brake',.01,.012,.014,False)
    for x in(.62,.70,.78): c.proj(rrect(x-.018,.50,x+.018,.64,.012,skew=.2),'r','brake',.008,.012,.012)
    grille(c,rrect(-.26,.16,.26,.24,.03)); c.proj(rrect(-.55,.42,.55,.60,.05),'r','dark',.004,.05,.024,False)
    c.splitter(.10,.13,.96); c.skirt(.10,'carbon',.08); c.diffuser(.10,.34,.78,8); c.exhaust([.09],.50,.055); c.plate(.36); c.scoop(1.0,.26,.5,.05,'p2') ; c.wr=.38; return c
def hatch(Car,Warp):     # Hot Hatch: kurz, steiles Heck
    c=Car(Warp(W=.83,front=-.05,rear=.16,nose=-.20,tail=.04,cab=(-.18,-.12,-.16,-.40),deck={-2.05:.20,-1.3:.10,0:.05,.9:.05,1.5:.03,2.0:.13,2.45:.20},roof={-2.05:.36,-1.4:.30,-.3:.24,.6:.17,1.3:.03,2.45:0},ff=.02,rf=.02,lift=.015,snout=.10,tailw=.08),skip=HL+TL)
    grille(c,rrect(-.62,.225,.62,.40,.05)); 
    for y in(.27,.31,.35): slats(c,-.58,.58,y,y,1,'gloss',.007)
    c.proj(rrect(-.80,.58,.80,.70,.04),'f','gloss',.004,.03,.022,False); lens(c,.66,.64,.034);lens(c,.54,.64,.030); drl(c,[(.46,.60),(.60,.592),(.76,.60)],.012); c.proj(rrect(-.42,.632,.42,.644,.005),'f','accent',.01,.01,.014,False)
    c.proj(rrect(.44,.74,.82,.88,.04),'r','gloss',.004,.03)
    drl(c,[(.48,.77),(.50,.85),(.66,.855),(.78,.845)],.022,'brake',.01,'r'); drl(c,[(.56,.79),(.76,.79)],.018,'turn',.01,'r')
    c.splitter(.13,.05,.84); c.skirt(.14,'gloss',.035); c.diffuser(.15,.27,.5,4); c.plate(.48); c.exhaust([.42,.53],.24,.04); c.wr=.37; return c
def suv(Car,Warp):       # Performance-SUV
    c=Car(Warp(W=.90,front=.05,rear=-.05,nose=-.06,tail=.0,cab=(-.22,-.14,-.10,-.38),deck={-2.05:.28,-1.3:.17,0:.13,.9:.13,1.5:.11,2.0:.20,2.45:.30},roof={-2.05:.36,-1.4:.34,-.3:.29,.6:.22,1.3:.04,2.45:0},ff=.03,rf=.03,lift=.13,snout=.12,tailw=.08),skip=HL+TL)
    grille(c,np.array([(-.44,.46),(-.52,.62),(-.44,.80),(.44,.80),(.52,.62),(.44,.46)])); 
    for x in np.linspace(-.36,.36,9): c.proj(rrect(x-.008,.49,x+.008,.77,.006),'f','chrome',.014,.02,.022,False)
    c.proj(rrect(.56,.74,.90,.83,.03,skew=.5),'f','gloss',.004,.03); drl(c,[(.60,.76),(.74,.785),(.92,.80)],.016); lens(c,.70,.775,.022);lens(c,.80,.785,.022)
    grille(c,rrect(.54,.36,.84,.54,.04),m=True);
    c.proj(rrect(-.86,.93,.86,1.01,.03),'r','gloss',.004,.03,.022,False); c.proj(rrect(-.82,.955,.82,.985,.012),'r','brake',.01,.012,.016,False)
    c.splitter(.26,.02,.62,'alu'); c.skirt(.26,'black',.06,.09); c.diffuser(.26,.38,.6,4,'alu'); c.plate(.60); c.exhaust([.48,.60],.36,.045); c.wr=.425; return c
def brake_(Car,Warp):    # Shooting Brake / Sportkombi
    c=Car(Warp(W=.86,front=.14,rear=-.06,nose=.0,tail=-.02,cab=(-.30,-.24,-.34,-.58),deck={-2.05:.20,-1.3:.08,0:.03,.9:.05,1.5:.02,2.0:.11,2.45:.15},roof={-2.05:.32,-1.4:.26,-.3:.16,.6:.12,1.3:.02,2.45:0},ff=.02,rf=.03,snout=.06,tailw=.05),skip=HL+TL)
    p=np.array([(-.34,.22),(-.50,.42),(-.40,.60),(.40,.60),(.50,.42),(.34,.22)]); grille(c,p)
    for y in np.linspace(.27,.56,5): slats(c,-.40,.40,y,y,1,'gloss',.007)
    c.proj(stroke(curve([(.48,.62),(.66,.66),(.88,.715)]),.075,.05),'f','gloss',.004,.03)
    for i in range(4): c.proj(rrect(.52+i*.085,.625+i*.017,.585+i*.085,.648+i*.017,.008,skew=.4),'f','head',.012,.012,.012)
    grille(c,np.array([(.58,.22),(.84,.22),(.86,.44),(.66,.36)]),m=True)
    c.proj(rrect(-.80,.80,.80,.885,.035),'r','gloss',.004,.03,.022,False); drl(c,[(0,.842),(.4,.842),(.76,.842)],.016,'brake',.01,'r')
    for i in range(5): c.proj(rrect(.44+i*.065,.812,.475+i*.065,.873,.006,skew=.3),'r','brake',.012,.012,.012)
    c.splitter(.12,.05); c.skirt(.13,'gloss',.03); c.diffuser(.12,.28,.6,6,'gloss'); c.plate(.52); c.exhaust([.50,.60],.26,.05,'black'); c.wr=.385; return c
def muscle(Car,Warp):    # Muscle Car: hohe Haube, breites Heck, Retro-Gesicht
    c=Car(Warp(W=.90,front=.20,rear=.02,nose=-.10,tail=-.12,cab=(.12,-.16,-.50,-.74),deck={-2.05:.22,-1.7:.10,-1.2:.02,0:.04,.9:.09,1.5:.04,2.0:.19,2.45:.30},roof={-2.05:0,-1.2:.02,-.3:.09,.6:.09,1.3:.02,2.45:0},ff=.03,rf=.05,snout=.20,tailw=.14),skip=HL+TL)
    grille(c,rrect(-.84,.52,.84,.70,.03)); slats(c,-.50,.50,.555,.665,4,'black',.008)
    for x in(.60,.74): lens(c,x,.61,.046)
    grille(c,rrect(-.60,.24,.60,.36,.03)); 
    c.proj(rrect(-.84,.70,.84,.84,.03),'r','gloss',.004,.03,.022,False)
    for x in(.36,.52,.68): c.proj(rrect(x-.055,.725,x+.055,.815,.012),'r','brake',.012,.02,.014)
    c.scoop(1.45,.46,.62,.075,'p2'); c.splitter(.13,.07,.94); c.skirt(.13,'black',.03); c.diffuser(.14,.26,.5,4); c.plate(.44); c.exhaust([.50],.24,.055); c.wr=.39; return c
def tuner(Car,Warp):     # Tuner-Coupé
    c=Car(Warp(W=.85,front=.04,rear=.10,nose=-.10,tail=.02,cab=(.0,-.16,-.32,-.55),deck={-2.05:.12,-1.3:.05,0:.03,.9:.05,1.5:.01,2.0:.07,2.45:.12},roof={-2.05:.03,-1.2:.06,-.3:.13,.6:.12,1.3:.02,2.45:0},ff=.045,rf=.05,snout=.05,tailw=.06),skip=HL+TL)
    grille(c,rrect(-.46,.20,.46,.48,.05)); 
    for y in(.25,.30,.35,.40): slats(c,-.42,.42,y,y,1,'alu',.012)
    c.proj(np.array([(.50,.56),(.52,.65),(.86,.72),(.84,.63)]),'f','gloss',.004,.03); lens(c,.60,.618,.026);lens(c,.70,.645,.026); drl(c,[(.53,.585),(.68,.615),(.82,.65)],.012)
    grille(c,rrect(.56,.20,.78,.42,.05,skew=.1),m=True); c.proj(rrect(-.74,.70,.74,.84,.05),'r','gloss',.004,.03,.022,False)
    for x in(.40,.60): c.proj(circle(x,.77,.058),'r','brake',.01,.02,.012); c.proj(circle(x,.77,.036),'r','gloss',.017,.012,.012); c.proj(circle(x,.77,.022),'r','brake',.022,.012,.01)
    c.splitter(.11,.09,.94); c.skirt(.11,'carbon',.06); c.diffuser(.11,.29,.66,7); c.plate(.44); c.exhaust([.50],.25,.062,'alu'); c.fendervents(3); c.wr=.375; return c
def roadster(Car,Warp):  # offener Zweisitzer
    c=Car(Warp(W=.85,front=.08,rear=.10,nose=-.08,tail=.06,cab=(0,-.18,-.34,-.60),deck={-2.05:.06,-1.3:.0,0:.0,.9:.02,1.5:.0,2.0:.06,2.45:.08},roof={-2.05:0,-.3:-.02,.8:.0,2.45:0},ff=.02,rf=.03),skip=HL+TL+('BodyRoofPanel','BodyRearwindow','BodyDoorLWindow','BodyDoorRWindow','BodyWindowsRearSides','BodyTaillightsPanels','InteriorRearHatch'))
    grille(c,rrect(-.34,.26,.34,.46,.09)); lens(c,.66,.62,.05); lens(c,.56,.59,.03); grille(c,rrect(.50,.20,.76,.34,.06),m=True)
    for x in(.52,.64): c.proj(circle(x,.68,.045),'r','brake',.01,.02,.012)
    c.splitter(.13,.03); c.skirt(.14,'gloss',.03); c.plate(.42); c.exhaust([0],.28,.05); c.wr=.365; return c
def rally(Car,Warp):     # Rallye-Waffe
    c=Car(Warp(W=.86,front=-.03,rear=.14,nose=-.18,tail=.06,cab=(-.12,-.12,-.18,-.44),deck={-2.05:.16,-1.3:.08,0:.05,.9:.06,1.5:.05,2.0:.13,2.45:.20},roof={-2.05:.24,-1.4:.22,-.3:.21,.6:.16,1.3:.03,2.45:0},ff=.08,rf=.08,lift=.06,snout=.12,tailw=.08),skip=HL+TL)
    grille(c,rrect(-.60,.26,.60,.46,.04)); c.proj(rrect(.48,.58,.84,.73,.05),'f','gloss',.004,.03); lens(c,.60,.655,.04);lens(c,.74,.665,.036)
    for x in(.14,.36): c.proj(circle(x,.56,.085),'f','chrome',.05,.07,.016); c.proj(circle(x,.56,.072),'f','head',.056,.012,.014)
    c.proj(rrect(.50,.72,.80,.86,.03),'r','gloss',.004,.03); c.proj(rrect(.54,.745,.76,.775,.012),'r','brake',.01,.012,.012);c.proj(rrect(.54,.80,.76,.83,.012),'r','brake',.01,.012,.012)
    c.roofscoop(.02); c.splitter(.17,.05,.84,'black'); c.skirt(.18,'black',.05); c.diffuser(.18,.32,.5,4,'black'); c.plate(.50); c.exhaust([.46],.30,.055); c.wr=.375; c.scoop(1.15,.4,.3,.05,'gloss'); return c
def volt(Car,Warp):      # Elektro-Hypersedan, glattes Gesicht mit Lichtband
    c=Car(Warp(W=.88,front=.18,rear=-.16,nose=-.08,tail=-.02,cab=(-.16,-.10,-.06,-.16),deck={-2.05:.12,-1.3:.05,0:.03,.9:.03,1.5:.03,2.0:.06,2.45:.10},roof={-2.05:.06,-1.4:.12,-.3:.15,.6:.12,1.3:.03,2.45:0},ff=.0,rf=.02,snout=.08,tailw=.04),skip=HL+TL)
    c.proj(stroke(curve([(-.90,.655),(-.6,.64),(0,.625),(.6,.64),(.90,.655)],40),.05,.05),'f','gloss',.004,.03,.022,False); c.proj(stroke(curve([(-.88,.655),(-.6,.64),(0,.625),(.6,.64),(.88,.655)],40),.012,.012),'f','head',.011,.012,.012,False)
    for i in range(5): c.proj(rrect(.60+i*.05,.585+i*.004,.635+i*.05,.605+i*.004,.006),'f','drl',.010,.012,.01)
    grille(c,rrect(-.60,.20,.60,.27,.03)); c.proj(rrect(-.86,.765,.86,.815,.022),'r','gloss',.004,.03,.022,False); c.proj(rrect(-.84,.782,.84,.80,.008),'r','brake',.011,.012,.014,False)
    c.splitter(.12,.03,.9,'gloss'); c.skirt(.12,'gloss',.03); c.diffuser(.12,.24,.7,5,'gloss'); c.plate(.40); c.wr=.40; return c
def gt3(Car,Warp):       # Rennwagen
    c=Car(Warp(W=.91,front=.12,rear=-.02,nose=.02,tail=-.04,cab=(-.05,-.18,-.32,-.50),deck={-2.05:.09,-1.3:.0,0:-.01,.9:.0,1.5:-.01,2.0:.03,2.45:.04},roof={-2.05:0,-.3:.03,.8:.03,2.45:0},ff=.09,rf=.10,topw=.95),skip=HL+TL)
    grille(c,rrect(-.50,.18,.50,.50,.08)); c.proj(np.array([(.54,.55),(.58,.66),(.88,.70),(.88,.60)]),'f','gloss',.004,.03); lens(c,.65,.62,.034);lens(c,.77,.64,.034); drl(c,[(.57,.57),(.59,.655),(.86,.69)],.014)
    grille(c,rrect(.60,.20,.86,.46,.05),m=True)
    c.proj(rrect(-.80,.60,.80,.80,.05),'r','dark',.004,.04,.024,False); drl(c,[(.46,.66),(.62,.69),(.80,.76)],.03,'brake',.01,'r')
    for i in range(4): c.proj(rrect(.30,1.55+i*.07,.52,1.58+i*.07,.01),'t','dark',.003,.02)
    c.fendervents(5); c.splitter(.085,.16,.99); c.skirt(.09,'carbon',.10,.05); c.diffuser(.09,.36,.86,9); c.exhaust([.52],.22,.06,'alu'); c.wr=.375; return c
DESIGNS=dict(vael=vael,gt=gt,hyper=hyper,hatch=hatch,suv=suv,brake=brake_,muscle=muscle,tuner=tuner,roadster=roadster,rally=rally,volt=volt,gt3=gt3)
