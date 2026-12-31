import re
u=open('themes.css').read();m=re.search(r'\[data-theme=cream\]\{(.*?)\}\n',u,re.S).group(1)
def pal(id,**k):
    s=m
    for a,b in k.items():
        a=a.replace('_','-');s,n=re.subn(r'--%s:[^;]*?(;|$)'%a,lambda q:'--%s:%s%s'%(a,b,q.group(1)),s);assert n==1,(id,a,n)
    return '[data-theme=%s]{%s}\n'%(id,s)
def make(id,bar,dock,pan,tile,well,tx,ti,sub,hr,inp,r,line,page,head,**x):
    return pal(id,bar=bar,barim=f'inset 0 -3px 0 {r},0 4px 10px #5b2a1033',bartx=tx,dock=dock,dockrim=f'inset 0 -4px 0 {r},0 8px 20px #5b2a1040',docktx=sub,dockon=ti,bubrim=f'0 0 0 5px {bar},0 6px 10px #5b2a1038,inset 0 2px 0 #fff9',pan=pan,panrim=f'inset 0 0 0 1.5px #ffffff80,inset 0 -5px 0 {line},0 10px 24px #5b2a1038',tx=tx,ti=ti,sub=sub,tile=tile,tilerim=f'inset 0 -3px 0 {r}',well=well,in_=inp,hr=hr,inrim=f'inset 0 0 0 2px {line}',page=page,head=head,**x) if False else pal(id,**{'bar':bar,'barim':f'inset 0 -3px 0 {r},0 4px 10px #5b2a1033','bartx':tx,'dock':dock,'dockrim':f'inset 0 -4px 0 {r},0 8px 20px #5b2a1040','docktx':sub,'dockon':ti,'bubrim':f'0 0 0 5px {bar},0 6px 10px #5b2a1038,inset 0 2px 0 #fff9','pan':pan,'panrim':f'inset 0 0 0 1.5px #ffffff80,inset 0 -5px 0 {line},0 10px 24px #5b2a1038','tx':tx,'ti':ti,'sub':sub,'tile':tile,'tilerim':f'inset 0 -3px 0 {r}','well':well,'in':inp,'hr':hr,'inrim':f'inset 0 0 0 2px {line}','page':page,'head':head,**x})
o=make('honey','#ffe8bb','#ffe5b3f2','#f8dba6','#fff1d3','#e9c78a','#4a2410','#a12e0a','#66401f','#e0b973','#fff9ea','#e8c078','#d9a352','linear-gradient(#ffd99a,#ffe9c2 50%,#f3cf8e) fixed #f3cf8e','#ffd99a')
o+=make('rose','#ffe1da','#ffddd5f2','#fbcfc8','#ffebe5','#eeb3ac','#4a1f22','#a31d45','#6b3a3c','#eaaba5','#fff6f3','#efb9b1','#dd928e','linear-gradient(#ffc2c2,#ffe0d8 50%,#fbc9bd) fixed #fbc9bd','#ffc2c2',main='linear-gradient(#cb3560,#b92652)',mainrim='inset 0 2px 0 #fff6,inset 0 -5px 0 #951a40')
o+=make('sage','#ebf1cf','#e7efc8f2','#d3e1ab','#f0f5da','#b9cc8b','#37381a','#35631a','#4a5629','#b5c985','#fafcef','#cbd9a0','#9db767','linear-gradient(#c3dfb0,#e2edc4 50%,#c5d999) fixed #c5d999','#c3dfb0',main='linear-gradient(#437b26,#386a1f)',mainrim='inset 0 2px 0 #fff6,inset 0 -5px 0 #2b5316')
open('themes.css','a').write('\n'+o)
