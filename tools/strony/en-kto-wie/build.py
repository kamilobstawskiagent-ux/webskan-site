#!/usr/bin/env python3
# Buduje wpis EN „Who knows…”. Podgląd: build.py preview <hash>; publikacja: build.py publish "3 December 2026" 2026-12-03
import sys, json, os
site=os.path.expanduser('~/projects/site/public'); here=os.path.dirname(os.path.abspath(__file__))
mode=sys.argv[1]
T="Who knows you are browsing an online shop? In 6 shops out of 10, Google or Facebook, before you click anything"
DESC="We opened 526 small Polish online shops and clicked nothing. From 318 of them, word of the visit went to Google or Facebook, in 200 with no sign that the customer had agreed to anything yet. What exactly goes out and what you can do today."
if mode=='preview':
    h=sys.argv[2]; url=f"https://webskan.com/podglad/who-knows-{h}/"; out=f"{site}/podglad/who-knows-{h}"
    og=f"/podglad/who-knows-{h}/og.png"; tel=f"/podglad/who-knows-{h}/tel.png"; date="2 December 2026"; iso="2026-12-02"
    extra='<meta name="robots" content="noindex,nofollow">\n'
else:
    date, iso = sys.argv[2], sys.argv[3]
    url="https://webskan.com/en/blog/who-knows-you-are-browsing-an-online-shop/"; out=f"{site}/en/blog/who-knows-you-are-browsing-an-online-shop"
    og=f"/og-who-knows-{iso}.png"; tel=f"/who-knows-tel-{iso}.png"
    extra=f'<link rel="alternate" hreflang="en" href="{url}">\n<link rel="alternate" hreflang="pl" href="https://webskan.com/blog/kto-wie-ze-ogladasz-sklep-internetowy/">\n'
ld={"@context":"https://schema.org","@type":"Article","headline":T,"description":DESC,"datePublished":iso,"dateModified":iso,"inLanguage":"en","image":"https://webskan.com"+og,"author":{"@type":"Organization","name":"Webskan","url":"https://webskan.com/"},"publisher":{"@type":"Organization","name":"Webskan","url":"https://webskan.com/"},"mainEntityOfPage":url}
body=open(f"{here}/body.html").read().replace('__DATE__',date).replace('__OG__',og).replace('__TEL__',tel)
html=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{T} – Webskan</title>
<meta name="description" content="{DESC}">
<link rel="canonical" href="{url}">
{extra}<meta property="og:title" content="{T}">
<meta property="og:description" content="{DESC}">
<meta property="og:type" content="article">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://webskan.com{og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#0E3B43">
<script type="application/ld+json">{json.dumps(ld)}</script>
<link rel="alternate" type="application/rss+xml" title="Webskan – blog (RSS)" href="/en/blog/feed.xml">
<link rel="stylesheet" href="/style.css">
</head>
<body>
<div class="wrap">
<header><a class="logo" href="/en/">web<span>skan</span></a><nav><a href="/en/blog/">Blog</a><a class="m-hide" href="/developers/">For developers</a><a href="/en/#pricing">Pricing</a><a href="/blog/kto-wie-ze-ogladasz-sklep-internetowy/" hreflang="pl">PL</a></nav></header>
{body}<footer>© 2026 Webskan · <a href="/en/blog/">Blog</a> · <a href="/en/blog/feed.xml">RSS</a> · <a href="/en/research/list/">Research</a> · <a href="/en/terms/">Terms</a> · <a href="/en/privacy/">Privacy policy</a> · <a href="/developers/">For developers</a> · <a href="https://www.linkedin.com/company/webskan-com/" rel="noopener">LinkedIn</a> · contact: <a href="mailto:kontakt@webskan.com">kontakt@webskan.com</a></footer>
</div>
</body>
</html>
'''
os.makedirs(out,exist_ok=True); open(out+'/index.html','w').write(html); print(out, url)
