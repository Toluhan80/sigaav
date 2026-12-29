#!/usr/bin/env bash
# Bütün testleri GitHub'da 8 makinede çalıştırır (yaklaşık 2 dk 10 sn). Depo köküne göre: bash tools/test_bulut.sh
# Kaydedilmemiş değişiklikler de denenir; dal ve dosyalar yerinde kalır, main'e dokunulmaz.
# Dikkat: depo herkese açık. Henüz yayınlanmayacak bir işi buraya gönderme.
set -e
cd "$(dirname "$0")/.."
git add -A
agac=$(git write-tree); git reset -q
sha=$(git commit-tree "$agac" -p HEAD -m "Test")
dal="test/gecici-$(date +%s)"
git push -q origin "$sha:refs/heads/$dal"
trap 'git push -q origin --delete "$dal"' EXIT
for i in $(seq 40); do id=$(gh api "repos/Toluhan80/sigaav/actions/runs?head_sha=$sha&per_page=5" --jq '[.workflow_runs[]|select(.name=="Testler")][0].id'); [ -n "$id" ] && [ "$id" != null ] && break; sleep 3; done
[ -n "$id" ] && [ "$id" != null ] || { echo "Koşu başlamadı"; exit 1; }
while [ "$(gh api repos/Toluhan80/sigaav/actions/runs/$id --jq .status)" != completed ]; do sleep 10; done
gh api repos/Toluhan80/sigaav/actions/runs/$id --jq '"SONUC "+.conclusion+" "+.created_at+" "+.updated_at'
rm -f /tmp/ci-ann.txt
for j in $(gh api repos/Toluhan80/sigaav/actions/runs/$id/jobs --jq '.jobs[].id'); do gh api repos/Toluhan80/sigaav/check-runs/$j/annotations >> /tmp/ci-ann.txt; echo >> /tmp/ci-ann.txt; done
python3 - <<'P'
import json,re
S={}; top=0; sure=[]
for l in open('/tmp/ci-ann.txt'):
    if not l.strip(): continue
    for a in json.loads(l):
        t=a.get('title') or ''
        if t.startswith('sonuc'):
            m=a['message']; print(t,m.replace('\n',' | ')[:900]); n=re.search(r'(\d+) test geçti, (\d+) bölüm kaldı • (\d+)',m)
            if n: top+=int(n[1]); sure.append(int(n[3]))
        if t.startswith('sure'): S.update(json.loads(a['message']))
print('TOPLAM',top,'test,',len(sure),'/ 8 parça')
if S: json.dump(S,open('/tmp/ci-sure.json','w'),ensure_ascii=False)
if len(sure)!=8: raise SystemExit('EKSİK PARÇA VAR')
P
[ "$(gh api repos/Toluhan80/sigaav/actions/runs/$id --jq .conclusion)" = success ]
