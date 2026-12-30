import json,re,subprocess
from pathlib import Path
root=Path(__file__).resolve().parent
def read(f): return (root/f).read_text()
weeks=[]
for i,title in enumerate(['C++ 基礎語法','陣列與排序','常用 STL','基礎演算法','動態規劃 I','動態規劃 II'],1):
    folder=root.parent/f'week{i:02}'
    lesson=folder/'01-lesson.md'
    sheet=folder/'02-practice.md'
    article=subprocess.check_output(['pandoc','-f','gfm','-t','html','--wrap=none','--syntax-highlighting=none',str(lesson)],text=True) if lesson.exists() else ''
    slides=folder/'slides.md'
    deck=[]
    if slides.exists():
        for slide in slides.read_text().strip().split('\n---\n'):
            deck.append(subprocess.check_output(['pandoc','-f','gfm','-t','html','--wrap=none','--syntax-highlighting=none'],input=slide,text=True))
    tasks=[]
    if sheet.exists():
        for line in sheet.read_text().splitlines():
            if line.startswith('## '): group=line[3:].split('｜')[0]
            if line.startswith('- [ ]'):
                key,name,url,hint=re.fullmatch(r'- \[ \] \[(.+?) · (.*?)\]\((https://[^)]+)\)\s*(.*)',line).groups()
                tasks.append([group,key,name,url])
    assert len({p[1] for p in tasks})==len(tasks)
    weeks.append(dict(date=json.loads(read("dates.json"))[i-1],title=title,article=article,tasks=tasks,deck=deck))
(root/'dist').mkdir(exist_ok=True)
out=read('page.html').replace('/*CSS*/',read('style.css')).replace('/*JS*/',read('main.js')+'\n'+read('class.js')+'\n'+read('poll.js')).replace('/*DATA*/',json.dumps(weeks,ensure_ascii=False).replace('</','<\\/'))
(root/'dist/index.html').write_text(out)
(root/'dist/apple-touch-icon.png').write_bytes((root.parent/'apple-touch-icon.png').read_bytes())
