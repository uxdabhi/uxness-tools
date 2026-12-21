from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
from collections import Counter
import json, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent.parent
class Parser(HTMLParser):
 def __init__(self):super().__init__();self.tags=[];self.structured=[];self.json=False
 def handle_starttag(self,t,a):
  d=dict(a);self.tags.append((t,d))
  if t=='script' and d.get('type')=='application/ld+json':self.json=True
 def handle_endtag(self,t):
  if t=='script':self.json=False
 def handle_data(self,d):
  if self.json:self.structured.append(d)
pages=list(root.rglob('index.html'))
assert len(pages)==8
for p in pages:
 s=Parser();s.feed(p.read_text());tags=s.tags
 assert sum(t=='h1' for t,a in tags)==1,p
 assert any(t=='meta' and a.get('name')=='description' and a.get('content') for t,a in tags)
 assert any(t=='link' and a.get('rel')=='canonical' and a.get('href','').startswith('https://tools.uxness.in/') for t,a in tags)
 assert sum(t=='img' and a.get('alt')=='UXness' and a.get('src','').endswith('assets/uxness-logo.webp') for t,a in tags)==2,p
 ids=[a['id'] for t,a in tags if 'id' in a];assert len(set(ids))==len(ids),p
 assert all(a['for'] in ids for t,a in tags if t=='label' and 'for' in a),p
 for j in s.structured:json.loads(j)
 for t,a in tags:
  if t not in ('a','link','script','img'):continue
  l=a.get('href') or a.get('src')
  if not l or l.startswith(('https://','http://','#')):continue
  target=(p.parent/urlsplit(l).path).resolve()
  if target.is_dir():target=target/'index.html'
  assert target.exists(),(p,l,target)
 if any(t=='form' for t,a in tags):
  assert sum(t=='aside' and a.get('class')=='side' for t,a in tags)==1
ET.parse(root/'sitemap.xml')
print('Verified 8 static pages: unique H1, metadata, labels, valid JSON-LD, internal links, sitemap XML.')
