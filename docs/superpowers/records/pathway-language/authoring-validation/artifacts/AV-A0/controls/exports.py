import re,os,subprocess
L='libs/pathway-language/src/'
idx=open(L+'index.ts').read()
rows=[]
for m in re.finditer(r'export \{([^}]*)\} from \'\./([^\']+)\';',idx,re.S):
    names,mod=m.group(1),m.group(2)
    line=idx[:m.start()].count('\n')+1
    src=open(L+mod+'.ts').read()
    for part in [p.strip() for p in names.split(',') if p.strip()]:
        orig,_,alias=part.partition(' as ')
        alias=alias or orig
        fm=re.search(r'^export (?:async )?function '+re.escape(orig)+r'\s*(<[^>]*>)?\(([^)]*)\)\s*:\s*([^{]+)\{',src,re.M)
        cm=re.search(r'^export class '+re.escape(orig)+r'\b',src,re.M)
        km=re.search(r'^export const '+re.escape(orig)+r'\b[^=]*=\s*([^;\n]+)',src,re.M)
        if fm:
            sl=src[:fm.start()].count('\n')+1
            sig='('+re.sub(r'\s+',' ',fm.group(2)).strip()+') → '+re.sub(r'\s+',' ',fm.group(3)).strip()
            kind='function'
        elif cm: sl=src[:cm.start()].count('\n')+1; sig='class (configuration error)' if 'Error' in orig else 'class'; kind='class'
        elif km: sl=src[:km.start()].count('\n')+1; sig='const = '+km.group(1).strip()[:80]; kind='const'
        else: sl='?'; sig='?'; kind='?'
        rows.append((line,alias,kind,f'src/{mod}.ts:{sl}',sig))
print('| index.ts line | Export | Kind | Defined at | Signature (input → output) |')
print('|---|---|---|---|---|')
for r in rows: print('| %s | `%s` | %s | `%s` | %s |'%(r[0],r[1],r[2],r[3],r[4].replace('|','\\|')))
print(len(rows),'value exports;',sum(1 for r in rows if r[2]=='function'),'functions')
