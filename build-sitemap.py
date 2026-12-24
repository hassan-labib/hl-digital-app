"""Regenerate sitemap-pages.xml from the pages that actually exist.

Every English page and its Arabic twin are paired so the hreflang alternates are
correct: the English URL is declared as 'en' and the Arabic one as 'ar'.
"""
import os, re, datetime
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = 'https://hassanlabibdigital.xyz'
TODAY = datetime.date.today().isoformat()
SITEMAP_PATH = os.path.join(ROOT, 'sitemap-pages.xml')
NS = '{http://www.sitemaps.org/schemas/sitemap/0.9}'

# Keep existing lastmod values for pages that were not changed. New URLs get
# today's date. This avoids marking every page as fresh on each sitemap build.
PREVIOUS_LASTMOD = {}
if os.path.exists(SITEMAP_PATH):
    try:
        old_root = ET.parse(SITEMAP_PATH).getroot()
        for old_url in old_root.findall(f'{NS}url'):
            loc = old_url.findtext(f'{NS}loc')
            lastmod = old_url.findtext(f'{NS}lastmod')
            if loc and lastmod:
                PREVIOUS_LASTMOD[loc] = lastmod
    except ET.ParseError:
        pass

def lastmod_for(url):
    return PREVIOUS_LASTMOD.get(url, TODAY)

# (path, changefreq, priority)
EN_PAGES = [
    ('/', 'weekly', '1.0'),
    ('/about/', 'monthly', '0.7'),
    ('/work/', 'monthly', '0.9'),
    ('/services/', 'monthly', '0.9'),
    ('/services/ai-video/', 'monthly', '0.8'),
    ('/services/social-media/', 'monthly', '0.8'),
    ('/services/website-development/', 'monthly', '0.8'),
    ('/services/mobile-app-development/', 'monthly', '0.7'),
    ('/services/design-branding/', 'monthly', '0.7'),
    ('/services/coloring-book-design/', 'monthly', '0.7'),
    ('/services/marketing-automation/', 'monthly', '0.7'),
    ('/books/', 'weekly', '0.8'),
    ('/buy/', 'weekly', '0.9'),
    ('/shuayla/', 'monthly', '0.8'),
    ('/gallery/', 'monthly', '0.6'),
    ('/quote/', 'monthly', '0.9'),
    ('/support/', 'monthly', '0.7'),
    ('/contact/', 'monthly', '0.7'),
    ('/privacy/', 'yearly', '0.3'),
    ('/terms/', 'yearly', '0.3'),
    ('/hisn-al-muslim/privacy/', 'yearly', '0.3'),
]

AR_PAGES = [
    ('/ar/', 'weekly', '0.9'),
    ('/ar/about/', 'monthly', '0.6'),
    ('/ar/work/', 'monthly', '0.8'),
    ('/ar/services/', 'monthly', '0.8'),
    ('/ar/services/ai-video/', 'monthly', '0.7'),
    ('/ar/services/social-media/', 'monthly', '0.7'),
    ('/ar/services/website-development/', 'monthly', '0.7'),
    ('/ar/services/mobile-app-development/', 'monthly', '0.6'),
    ('/ar/services/design-branding/', 'monthly', '0.6'),
    ('/ar/services/coloring-book-design/', 'monthly', '0.6'),
    ('/ar/services/marketing-automation/', 'monthly', '0.6'),
    ('/ar/books/', 'weekly', '0.7'),
    ('/ar/buy/', 'weekly', '0.8'),
    ('/ar/shuayla/', 'monthly', '0.7'),
    ('/ar/gallery/', 'monthly', '0.5'),
    ('/ar/quote/', 'monthly', '0.8'),
    ('/ar/support/', 'monthly', '0.6'),
    ('/ar/contact/', 'monthly', '0.6'),
    ('/ar/privacy/', 'yearly', '0.3'),
    ('/ar/terms/', 'yearly', '0.3'),
]

PAIR = {
    '/': '/ar/',
    '/about/': '/ar/about/',
    '/work/': '/ar/work/',
    '/services/': '/ar/services/',
    '/services/ai-video/': '/ar/services/ai-video/',
    '/services/social-media/': '/ar/services/social-media/',
    '/services/website-development/': '/ar/services/website-development/',
    '/services/mobile-app-development/': '/ar/services/mobile-app-development/',
    '/services/design-branding/': '/ar/services/design-branding/',
    '/services/coloring-book-design/': '/ar/services/coloring-book-design/',
    '/services/marketing-automation/': '/ar/services/marketing-automation/',
    '/books/': '/ar/books/',
    '/buy/': '/ar/buy/',
    '/shuayla/': '/ar/shuayla/',
    '/gallery/': '/ar/gallery/',
    '/quote/': '/ar/quote/',
    '/support/': '/ar/support/',
    '/contact/': '/ar/contact/',
    '/privacy/': '/ar/privacy/',
    '/terms/': '/ar/terms/',
}

lines = ['<?xml version="1.0" encoding="UTF-8"?>',
         '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']


def block(path, freq, prio, alt_path=None):
    url = SITE + path
    out = ['  <url>', f'    <loc>{url}</loc>', f'    <lastmod>{lastmod_for(url)}</lastmod>',
           f'    <changefreq>{freq}</changefreq>', f'    <priority>{prio}</priority>']
    if alt_path:
        out.append(f'    <xhtml:link rel="alternate" hreflang="en" href="{SITE}{path}"/>')
        out.append(f'    <xhtml:link rel="alternate" hreflang="ar" href="{SITE}{alt_path}"/>')
        out.append(f'    <xhtml:link rel="alternate" hreflang="x-default" href="{SITE}{path}"/>')
    out.append('  </url>')
    return out


for path, freq, prio in EN_PAGES:
    lines += block(path, freq, prio, PAIR.get(path))

for path, freq, prio in AR_PAGES:
    # find the English twin for this Arabic page
    en = next((k for k, v in PAIR.items() if v == path), None)
    url = SITE + path
    out = ['  <url>', f'    <loc>{url}</loc>', f'    <lastmod>{lastmod_for(url)}</lastmod>',
           f'    <changefreq>{freq}</changefreq>', f'    <priority>{prio}</priority>']
    if en:
        out.append(f'    <xhtml:link rel="alternate" hreflang="en" href="{SITE}{en}"/>')
        out.append(f'    <xhtml:link rel="alternate" hreflang="ar" href="{url}"/>')
        out.append(f'    <xhtml:link rel="alternate" hreflang="x-default" href="{SITE}{en}"/>')
    out.append('  </url>')
    lines += out

lines.append('</urlset>')
open(os.path.join(ROOT, 'sitemap-pages.xml'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
idx = open(os.path.join(ROOT, 'sitemap.xml'), encoding='utf-8').read()
idx = re.sub(r'<lastmod>[^<]*</lastmod>', f'<lastmod>{TODAY}</lastmod>', idx)
open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(idx)
print('sitemap-pages.xml written:', len(EN_PAGES) + len(AR_PAGES), 'urls')
