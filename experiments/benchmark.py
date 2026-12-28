"""One-shot local visitor benchmark without browser automation."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json
import time

port = 8619
page = b"""<!doctype html><style>body{margin:0;background:#19212e}iframe{border:0;width:100vw;height:100vh;display:block}</style>
<iframe src="/firline/?dev"></iframe>
<script>
const child=document.querySelector('iframe')
child.onload=async()=>{
  const w=child.contentWindow
  while (!w.redsky) await new Promise(r=>setTimeout(r,100))
  const r=w.redsky, canvas=r.gpu.gl.canvas
  const stats=()=>({time:performance.now(),hidden:document.hidden, ...r.stats()})
  const first=stats()
  await new Promise(r=>setTimeout(r,12000))
  const last=stats()
  const result={width:canvas.width,height:canvas.height, webgpu:!!navigator.gpu,
    fps:1000*(last.frames-first.frames)/(last.time-first.time),
    first,last,glError:r.gpu.gl.getError()}
  await fetch('/report',{method:'POST',body:JSON.stringify(result)})
}
</script>"""

class Bench(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args,directory=str(Path(__file__).resolve().parent.parent/'site'),**kwargs)

    def log_message(self, fmt, *args):
        pass

    def do_GET(self):
        if self.path!='/bench':
            return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type','text/html')
        self.end_headers()
        self.wfile.write(page)

    def do_POST(self):
        if self.path!='/report' or self.headers.get('Origin')!=f'http://127.0.0.1:{port}':
            self.send_error(400)
            return
        data=self.rfile.read(min(8192,int(self.headers['Content-Length'])))
        print(json.dumps(json.loads(data),indent=2),flush=True)
        self.send_response(204)
        self.end_headers()
        self.server.done=True

with ThreadingHTTPServer(('127.0.0.1',port),Bench) as server:
    print(f'Open http://127.0.0.1:{port}/bench',flush=True)
    server.timeout=.5
    server.done=False
    end=time.monotonic()+120
    while not server.done and time.monotonic()<end:
        server.handle_request()
