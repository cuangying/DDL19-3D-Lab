"""Build a single offline HTML file from the editable Three.js sources.
Requires a local esbuild executable (pass --esbuild or set ESBUILD).
The prebuilt DDL19-Offline.html does not require Python, Node or esbuild.
"""
from pathlib import Path
import argparse, os, re, shutil, subprocess, tempfile
root=Path(__file__).resolve().parent
ap=argparse.ArgumentParser()
local_esbuild = root / "node_modules" / ".bin" / ("esbuild.cmd" if os.name == "nt" else "esbuild")
ap.add_argument("--esbuild",default=os.environ.get("ESBUILD") or shutil.which("esbuild") or (str(local_esbuild) if local_esbuild.is_file() else None))
args=ap.parse_args()
if not args.esbuild:
    raise SystemExit("需要本机 esbuild（指定 --esbuild 路径）；无需重建即可使用 DDL19-Offline.html。")
# Keep intermediate output beside the project: this also works when the system
# temp directory is unavailable to a sandboxed or managed Windows account.
with tempfile.TemporaryDirectory(prefix=".ddl19-build-", dir=root) as td:
    output=Path(td)/"bundle.js"
    subprocess.run([str(Path(args.esbuild).resolve()),str(root/"app.mjs"),"--bundle","--minify",
                    "--format=iife","--platform=browser","--target=es2020","--legal-comments=inline",
                    "--alias:three="+str(root/"vendor/three.module.js"),"--outfile="+str(output)],
                    cwd=root,check=True)
    js=output.read_text(encoding="utf-8")
    html=(root/"index.html").read_text(encoding="utf-8")
    # Inline only local CSS, resolving relative paths against source directory.
    def css(m):
        p=(root/m.group(1)).resolve()
        if root not in p.parents or not p.is_file():raise ValueError("invalid local CSS path")
        return "<style>\n"+p.read_text(encoding="utf-8")+"</style>"
    html=re.sub(r'<link\b[^>]*?href=["\']([^"\'?]+\.css)(?:\?[^"\']*)?["\'][^>]*>',css,html,flags=re.I)
    html=re.sub(r'<script\b[^>]*type=["\']importmap["\'][^>]*>.*?</script>','',html,flags=re.S|re.I)
    pattern=r'<script\b[^>]*src=["\'](?:\./)?app\.mjs(?:\?[^"\']*)?["\'][^>]*>\s*</script>'
    html,n=re.subn(pattern,lambda _: '<script>\n'+re.sub(r'</script',lambda m:r'<\/script',js,flags=re.I)+'\n</script>',html,flags=re.I)
    if n!=1:raise ValueError("Expected one app.mjs script; matched "+str(n))
    if re.search(r'<script[^>]*src=|<link[^>]*href=["\'](?:https?:)?//', html,re.I):
        raise ValueError("External or remaining script reference")
    dest=root/"DDL19-Offline.html"
    # Explicit LF makes the frozen single-file build byte-reproducible on Windows too.
    dest.write_text(html,encoding="utf-8",newline="\n")
    print(dest.name,dest.stat().st_size,"bytes")
