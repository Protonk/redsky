"""Run with safaridriver --port 8618 and the static site on port 8617."""
import json
from time import sleep
from urllib import request, error

def driver(path, body=None, method="POST"):
    data = None if body is None else json.dumps(body).encode()
    req = request.Request("http://127.0.0.1:8618" + path, data=data, method=method,
                          headers={"Content-Type":"application/json"})
    try:
        with request.urlopen(req, timeout=60) as response:
            return json.load(response)["value"]
    except error.HTTPError as e:
        raise SystemExit(e.read().decode()) from e

session = driver("/session", {"capabilities":{"alwaysMatch":{"browserName":"safari"}}})
print(session["capabilities"])
root = "/session/" + session["sessionId"]
try:
    driver(root+"/window/rect", {"width":1280, "height":850})
    driver(root+"/url", {"url":"http://127.0.0.1:8617/firline/?dev"})
    def run(script):
        return driver(root+"/execute/sync",{"script":script, "args":[]})
    for _ in range(60):
        if run("return !!window.redsky"):
            break
        sleep(.25)
    print(run("return [innerWidth,innerHeight,redsky.gpu.gl.canvas.width,redsky.gpu.gl.canvas.height,!!navigator.gpu]"))
    first = run("return [performance.now(),redsky.stats().frames]")
    sleep(10)
    end = run("return [performance.now(),redsky.stats(),redsky.gpu.gl.getError()]")
    print(end)
    print("Painted frames per second",1000*(end[1]["frames"]-first[1])/(end[0]-first[0]))
finally:
    driver(root,method="DELETE")
