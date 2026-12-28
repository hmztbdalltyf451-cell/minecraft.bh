#!/usr/bin/env python3
"""يبني jaysi-world.html من scene.json ويسحب فقط الخامات المطلوبة.
python3 build.py [scene.json] [--shots 1,5,9]
python3 build.py --find bed        يبحث عن اسم خامة"""
import base64, difflib, json, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
CACHE = HERE / '.cache'
BLOCKS = 'resource_pack/textures/blocks/'

def git(repo, *args):
    return subprocess.run(['git', '-C', str(repo), *args], check=True, capture_output=True).stdout

def clone(name, url, *extra):
    d = CACHE / name
    if not d.exists():
        CACHE.mkdir(exist_ok=True)
        subprocess.run(['git', 'clone', '-q', '--depth', '1', '--filter=blob:none', '--no-checkout', *extra, url, str(d)], check=True)
    return d

def mojang():
    return clone('mojang', 'https://github.com/Mojang/bedrock-samples.git')

def names():
    out = git(mojang(), 'ls-tree', '-r', '--name-only', 'HEAD', BLOCKS).decode().split()
    return [p[len(BLOCKS):-4] for p in out if p.endswith('.png')]

def url(data):
    return 'data:image/png;base64,' + base64.b64encode(data).decode()

def main():
    args = sys.argv[1:]
    if args[:1] == ['--find']:
        print('\n'.join(n for n in names() if args[1] in n))
        return
    shots = []
    if '--shots' in args:
        i = args.index('--shots')
        shots = [float(x) for x in args[i + 1].split(',')]
        del args[i:i + 2]
    scene = json.loads(Path(args[0] if args else HERE / 'scene.json').read_text(encoding='utf-8'))
    build = scene.get('build', [])
    tx = {}
    for n in sorted({o['n'] for o in build if o['t'] == 'block'} | set(scene.get('textures', []))):
        if n not in names():
            sys.exit(f'لا توجد خامة باسم {n}. القريب: {difflib.get_close_matches(n, names(), 8)}')
        tx[n] = url(git(mojang(), 'show', f'HEAD:{BLOCKS}{n}.png'))
    bed = url(git(mojang(), 'show', 'HEAD:resource_pack/textures/entity/bed/red.png')) if any(o['t'] == 'bed' for o in build) else None
    skins = {}
    for a in scene.get('actors', [{'skin': 'me'}]):
        f = HERE / f"{a['skin']}.png"
        if not f.exists():
            sys.exit(f'ملف السكن غير موجود: {f.name}')
        skins[a['skin']] = url(f.read_bytes())
    three = clone('three', 'https://github.com/mrdoob/three.js.git', '--branch', 'r160')
    lib = git(three, 'show', 'HEAD:build/three.min.js').decode()
    data = {'SKIN': url((HERE / 'me.png').read_bytes()), 'SKINS': skins, 'TX': tx, 'BEDTX': bed, 'SCENE': scene,
            'TEX': None}
    head = ''.join(f'window.{k}={json.dumps(v, ensure_ascii=False)};'.replace('</', '<\\/') for k, v in data.items())
    # خامتا الخشب والصخر تولَّدان بالكود
    head += ("window.TEX=(()=>{const f=c=>{const k=document.createElement('canvas');k.width=k.height=16;const g=k.getContext('2d');"
             "for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.fillStyle=c[(x*7+y*13+x*y)%c.length];g.fillRect(x,y,1,1);}return k.toDataURL();};"
             "return{wood:f(['#b08a50','#a58048','#bb955a']),rock:f(['#7d7d7d','#8a8a8a','#737373'])};})();")
    engine = (HERE / 'engine.js').read_text(encoding='utf-8')
    scripts = ''.join(f'<script>\n{s}\n</script>\n' for s in (lib, head, engine))
    out = HERE / 'jaysi-world.html'
    out.write_text((HERE / 'page.html').read_text(encoding='utf-8').replace('<!--SCRIPTS-->', scripts), encoding='utf-8')
    print('تم:', out)
    if shots:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            opts = {'args': ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}
            if Path('/usr/bin/google-chrome').exists():
                opts['executable_path'] = '/usr/bin/google-chrome'
            b = p.chromium.launch(**opts)
            page = b.new_page(viewport={'width': 400, 'height': 700})
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(out.as_uri())
            page.wait_for_timeout(3000)
            page.evaluate('startFilm()')
            for t in sorted(shots):
                page.evaluate('t=>{while(FILM&&ft<t)filmTick(.05)}', t)
                page.wait_for_timeout(1200)
                page.screenshot(path=str(HERE / f'shot-{t:g}.png'), timeout=120000)
            print('أخطاء:', errors)
            b.close()

if __name__ == '__main__':
    main()
