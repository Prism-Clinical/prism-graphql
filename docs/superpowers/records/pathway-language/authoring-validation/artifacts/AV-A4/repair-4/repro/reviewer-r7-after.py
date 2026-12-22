# reviewer-r7.py with one change: the accounting module is repair-4/account4.py (the Repair 4 'after' run).
import runpy
root = 'artifacts/AV-A4/repair-3/'
named = runpy.run_path(root+'world.py')['named']
account = runpy.run_path('artifacts/AV-A4/repair-4/account4.py')['account']
for pair in [(True,1), (False,0), ([True],[1]), (True,False)]:
    b,k,o,rs = named('R4-07')
    for r,v in zip(rs,pair):
        c = next(c for c in r['report']['cases'] if c['caseId']=='c2')
        next(f for i in c['items'] for f in i['fields'] if f['path']=='/urgency')['actual'] = v
    t = account(b,k,o,rs)['retry']
    print(pair,t['measure']['score'],t['measure']['withheld'])
