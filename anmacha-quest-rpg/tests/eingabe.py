# Eingabetest mit echter Bildschleife: Tastatur, Finger, Controller (nachgebildet). python3 tests/eingabe.py [port]
import sys; sys.path.insert(0,'/home/claude/work')
from shot import *
P=lambda pg:pg.evaluate("AE.X?[AE.X.id,+AE.X.p.x.toFixed(2),+AE.X.p.z.toFixed(2),AE.nav.st.length,!!AE.ui.weiter,AE.mode,AE.input.dev,AE.X.sperre]:[AE.mode,AE.nav.st.length,AE.nav.top&&AE.nav.top.f&&AE.nav.top.f.textContent]")
def page(b,touch=False,w=480,h=270):
    cx=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch); pg=cx.new_page(); pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    pg.add_init_script("localStorage.setItem('anmachaQuest-aetherion-cfg',JSON.stringify({q:'low',text:3}));window.PAD=null;navigator.getGamepads=()=>[window.PAD];window.pad=(b,ax)=>{window.PAD={connected:true,index:0,id:'Test',mapping:'standard',axes:ax||[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:b.includes(i),value:b.includes(i)?1:0}))}}")
    pg.goto('http://localhost:8099/anmacha-quest-rpg/index.html'); pg.wait_for_function('window.AE_READY',timeout=90000); pg.wait_for_timeout(1500); return pg
ZUST="""async()=>{AE.nav.pop();const S=AE.L.newState();for(const h of ['aren','mira'])AE.L.join(S,h,9);for(const f of ['morgen','auftrag','grotte1','tp_kampf','grotte','prolog'])S.flags[f]=1;S.tools=['bogen','bombe'];S.tool='bogen';S.wx=90;S.wy=248;AE.noSave=1;await AE.start(S,()=>AE.X.go('hafenau',{ohne:1}))}"""
with sync_playwright() as p:
    b=browser(p)
    pg=page(b); print('Titel',P(pg)); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(300); print('rechts',P(pg)); pg.keyboard.press('ArrowLeft'); pg.keyboard.press('Enter'); pg.wait_for_timeout(5000)
    for i in range(30): pg.keyboard.press('Enter'); pg.wait_for_timeout(450)
    print('nach Intro',P(pg)); pg.keyboard.press('Escape'); pg.wait_for_timeout(700); print('Frage',P(pg)); 
    pg.evaluate(ZUST); pg.wait_for_timeout(1200); a=P(pg); pg.keyboard.down('KeyW'); pg.wait_for_timeout(1500); pg.keyboard.up('KeyW'); print('Tasten laufen',a,P(pg)); pg.keyboard.press('KeyM'); pg.wait_for_timeout(500); print('Menü',P(pg)); pg.keyboard.press('KeyE'); pg.wait_for_timeout(400); print(pg.evaluate("AE.ui.cur")); pg.keyboard.press('Escape'); pg.wait_for_timeout(500); print('zu',P(pg))
    # Controller
    a=P(pg); pg.evaluate("pad([],[1,0,0,0])"); pg.wait_for_timeout(1500); pg.evaluate("pad([])"); print('Stick',a,P(pg)); pg.evaluate("pad([3])"); pg.wait_for_timeout(300); pg.evaluate("pad([])"); pg.wait_for_timeout(500); print('Y Menü',P(pg)); pg.evaluate("pad([5])"); pg.wait_for_timeout(300); pg.evaluate("pad([])"); pg.wait_for_timeout(300); print(pg.evaluate("AE.ui.cur")); pg.evaluate("pad([1])"); pg.wait_for_timeout(300); pg.evaluate("pad([])"); pg.wait_for_timeout(300); print('B',P(pg)); pg.context.close()
    # Kampf mit Tasten, Takt
    pg=page(b); pg.evaluate(ZUST); pg.evaluate("AE.kampf(['schleim','krabbe'],{th:'k_wiese'}).then(r=>{window.ERG=r;AE.fade(0)});1"); n=0
    for i in range(260):
        s=pg.evaluate("[AE.mode,AE.nav.open,AE.V&&!!AE.V.ring,AE.V&&AE.V.ring&&!AE.V.ring.done?AE.V.ring.d-AE.V.ring.t:9,window.ERG]")
        if s[4]: print('Kampf',s[4],'Takte',pg.evaluate("AE.S.st.takt"),'Tipps',n); break
        if s[1]: pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        elif s[3]<0.25: pg.keyboard.press('Enter'); n+=1
        pg.wait_for_timeout(60)
    else: print('Kampf dauert', s)
    pg.context.close()
    # Finger
    pg=page(b,True,390,760); print('Titel',P(pg)); pg.evaluate(ZUST); pg.wait_for_timeout(1200); a=P(pg); cdp=pg.context.new_cdp_session(pg); T=lambda t,pts:cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':pts})
    T('touchStart',[{'x':90,'y':560}]); T('touchMove',[{'x':90,'y':500}]); pg.wait_for_timeout(1500); T('touchEnd',[]); print('Finger laufen',a,P(pg)); pg.tap('#touch .menu'); pg.wait_for_timeout(600); print('Menü',P(pg)); pg.tap('.zu'); pg.wait_for_timeout(500); print('zu',P(pg)); pg.evaluate("AE.X.go('g1',{von:'S',ohne:1})"); pg.wait_for_timeout(1500); pg.tap('#touch .tool'); pg.wait_for_timeout(250); print('Werkzeug',pg.evaluate("[AE.X.hieb,AE.X.pro.length,AE.S.tool]")); pg.tap('#touch .tr'); pg.wait_for_timeout(250); print(pg.evaluate("AE.S.tool")); b.close()
