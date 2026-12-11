# Regenerates the placeholder SVG scenes in public/images. Not needed once real photos are in.
import os
os.makedirs('public/images',exist_ok=True)
def out(n,sky,body):
    open(f'public/images/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sky[0]}"/><stop offset="1" stop-color="{sky[1]}"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#g)"/>{body}</svg>')
def hills(c=('#9CC4A4','#6FA67F','#3F7F55')):
    return f'<path d="M0 560C300 480 600 600 900 540S1400 480 1600 540V1000H0Z" fill="{c[0]}"/><path d="M0 680C350 600 700 740 1050 670S1450 620 1600 660V1000H0Z" fill="{c[1]}"/><path d="M0 820C400 760 800 880 1200 820S1500 790 1600 810V1000H0Z" fill="{c[2]}"/>'
sun='<circle cx="1250" cy="220" r="90" fill="#FFF3C4"/>'
def tent(x,y=520,w=420,c='#F8FAF9'):
    return f'<polygon points="{x},{y} {x+w/2},{y-150} {x+w},{y}" fill="{c}" stroke="#53655D" stroke-width="4"/><rect x="{x}" y="{y}" width="{w}" height="120" fill="{c}" stroke="#53655D" stroke-width="4"/><rect x="{x+w/2-40}" y="{y+30}" width="80" height="90" fill="#9FB3A8"/>'
def chairs(x,y,rows=4,cols=6,c='#F8FAF9'):
    return ''.join(f'<rect x="{x+i*60}" y="{y+j*45}" width="34" height="30" rx="5" fill="{c}" stroke="#53655D" stroke-width="2"/>' for j in range(rows) for i in range(cols))
def arch(x,y=420):
    f=''.join(f'<circle cx="{x+30+i*22}" cy="{y+20+abs(i-6)*-3+((i-6)**2)*-1.2+60}" r="18" fill="{["#F4B6C2","#FFFFFF","#F6D58E"][i%3]}"/>' for i in range(13))
    return f'<path d="M{x} {y+320}V{y+100}Q{x+150} {y-80} {x+300} {y+100}V{y+320}" fill="none" stroke="#F8FAF9" stroke-width="16"/>{f}'
def tree(x,y,r=90):
    return f'<rect x="{x-10}" y="{y}" width="20" height="{r}" fill="#5C4A36"/><circle cx="{x}" cy="{y}" r="{r}" fill="#2F6B45"/><circle cx="{x-50}" cy="{y+30}" r="{r*.6}" fill="#3F7F55"/>'
def dove(x,y):
    return f'<g transform="translate({x} {y}) scale(1.6)"><path d="M0 40C20 20 50 22 70 36C84 20 104 14 124 18C108 28 100 40 96 52C80 60 50 62 30 54C16 52 6 48 0 40Z" fill="#F8FAF9" stroke="#1B2B25" stroke-width="2"/><path d="M70 36C74 8 96-6 120-8C106 8 100 22 96 40Z" fill="#F8FAF9" stroke="#1B2B25" stroke-width="2"/></g>'
def room(beds):
    b=''.join(f'<rect x="{300+i*520}" y="560" width="480" height="220" rx="14" fill="#F8FAF9" stroke="#53655D" stroke-width="4"/><rect x="{300+i*520}" y="520" width="480" height="70" rx="14" fill="#9CC4A4"/><rect x="{330+i*520}" y="590" width="150" height="60" rx="12" fill="#E1E7E4"/>' for i in range(beds))
    return f'<rect y="0" width="1600" height="780" fill="#DCE5E0"/><rect y="780" width="1600" height="220" fill="#B7A58B"/><rect x="560" y="140" width="480" height="320" fill="#BFE0F0" stroke="#F8FAF9" stroke-width="18"/><path d="M800 140V460M560 300H1040" stroke="#F8FAF9" stroke-width="10"/>{b}<rect x="140" y="560" width="90" height="220" fill="#8A6F4E"/><circle cx="185" cy="520" r="45" fill="#F6D58E"/>'
def car(x,y,c):
    return f'<rect x="{x}" y="{y}" width="260" height="70" rx="22" fill="{c}"/><rect x="{x+50}" y="{y-45}" width="150" height="55" rx="18" fill="{c}"/><circle cx="{x+60}" cy="{y+72}" r="24" fill="#1B2B25"/><circle cx="{x+200}" cy="{y+72}" r="24" fill="#1B2B25"/>'
out('hero-lawn',('#CFE6F2','#F4F1E4'),sun+hills()+tent(240,540)+dove(850,150))
out('about-garden',('#CFE6F2','#EEF1EF'),sun+hills()+tree(300,430)+tree(1250,450,110)+tree(1450,480,70))
out('event-wedding',('#D6E9F4','#F4F1E4'),sun+hills()+arch(650)+chairs(300,780,3,5)+chairs(1000,780,3,5))
out('event-party',('#D6E9F4','#F4F1E4'),sun+hills()+tent(500,560,600)+''.join(f'<circle cx="{200+i*90}" cy="{250+(i%2)*20}" r="14" fill="{["#F4B6C2","#F6D58E","#9CC4A4"][i%3]}"/>' for i in range(16)))
out('room-single',('#DCE5E0','#DCE5E0'),room(1))
out('room-double',('#DCE5E0','#DCE5E0'),room(2))
out('facilities-parking',('#CFE6F2','#EEF1EF'),sun+hills()+car(200,720,'#B24A3C')+car(620,760,'#2F4B6B')+car(1040,720,'#E3B23C'))
out('gallery-evening',('#1B2A4A','#4A5A7A'),'<circle cx="1250" cy="200" r="70" fill="#F4F1E4"/>'+hills(('#27452F','#1E3328','#162620'))+tent(500,560,600,'#E8EFEA')+'<path d="M100 330Q800 480 1500 330" fill="none" stroke="#53655D" stroke-width="4"/>'+''.join(f'<circle cx="{100+i*100}" cy="{330+120*(1-((i-7)/7)**2)*0.9}" r="12" fill="#FFE9A8"/>' for i in range(15)))
