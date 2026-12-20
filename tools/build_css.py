#!/usr/bin/env python3
"""index.html içindeki Tailwind sınıflarından CSS üretir ve <style id="tw-compiled"> bloğunu günceller.
Yeni Tailwind sınıfı eklediğin her değişiklikten sonra çalıştır:  python3 tools/build_css.py
Gereksinim: npm i tailwindcss@3.4.17  (tools/ klasöründe veya genelde)"""
import re, subprocess, sys, os, tempfile
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html = os.path.join(root, 'index.html')
out = os.path.join(tempfile.gettempdir(), 'tw-out.css')
cmd = ['npx', '--yes', 'tailwindcss@3.4.17', '-c', os.path.join(root, 'tools', 'tailwind.config.js'),
       '-i', os.path.join(root, 'tools', 'tw-in.css'), '-o', out, '--minify']
r = subprocess.run(cmd, cwd=root, capture_output=True, text=True)
if r.returncode: sys.exit(r.stderr)
css = open(out, encoding='utf-8').read().strip()
s = open(html, encoding='utf-8').read()
new, n = re.subn(r'/\*TW-START\*/.*?/\*TW-END\*/', lambda m: '/*TW-START*/' + css + '/*TW-END*/', s, flags=re.S)
if n != 1: sys.exit('TW işaretleri bulunamadı')
if new != s: open(html, 'w', encoding='utf-8').write(new); print('CSS güncellendi (%d bayt)' % len(css))
else: print('CSS zaten güncel')
