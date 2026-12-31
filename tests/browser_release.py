#!/usr/bin/env python3
"""Independent release regression for DDL19-3D-Lab using Playwright.

This is software-only QA. "Android" profiles below are Chromium mobile/touch
emulation on the QA host, not physical Android hardware or a mobile browser
from that vendor. No test connects to electrical equipment.

Requirements (not needed to run the delivered web app):
    pip install playwright
    a locally installed Chrome or Chromium executable passed with --browser

Examples:
    python tests/browser_release.py --browser "C:/path/chrome.exe" --out qa-out
    python tests/browser_release.py --browser "C:/path/chrome.exe" \
        --url "file:///C:/path/DDL19-Offline.html" --offline --out qa-offline
    python tests/browser_release.py --browser "C:/path/chrome.exe" \
        --url "https://USER.github.io/DDL19-3D-Lab/" --out qa-public

Without --url, the script serves this project through its parent directory at
http://127.0.0.1:<ephemeral>/DDL19-3D-Lab/index.html, including a subpath, to
exercise the same relative resource paths used by GitHub Pages.
"""
from __future__ import annotations

import argparse
import contextlib
from datetime import datetime, timezone
from functools import partial
import hashlib
import http.server
from importlib.metadata import version as package_version
import json
from pathlib import Path
import platform
import sys
import threading
import traceback
from urllib.parse import unquote, urlsplit

import playwright
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
WAIT_READY = "window.lab && window.lab.stats && window.lab.stats.frames > 0 && window.lab.stats.webgl"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


@contextlib.contextmanager
def local_source_server():
    handler = partial(QuietHandler, directory=str(ROOT.parent))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_port}/{ROOT.name}/index.html"
    finally:
        server.shutdown()
        server.server_close()


STATE_JS = r"""
() => {
  const s = lab.sim.getState();
  const checked = lab.sim.check();
  let tubeCount = 0;
  // V1 used TubeGeometry; V2 R2 renders insulated wire plugs as named variable-radius
  // BufferGeometry meshes. Count both so the regression covers the shipped geometry.
  lab.scene.traverse(o => { if (o.geometry && (o.geometry.type === 'TubeGeometry' || (o.name || '').startsWith('仿真导线｜'))) tubeCount++; });
  const result = document.getElementById('result');
  return {
    exercise: lab.exerciseId, mode: lab.mode, ...s,
    wires: lab.sim.wires.map(w => ({a: w.a, b: w.b, color: w.color})),
    wireCount: lab.sim.wires.length, tubeCount,
    score: checked.score, complete: checked.complete, issues: checked.issues,
    stats: lab.stats,
    resultVisible: !result.hidden, resultText: result.textContent,
    k1Text: document.getElementById('k1state').textContent,
    k2Text: document.getElementById('k2state').textContent,
    motorText: document.getElementById('motorstate').textContent,
    powerText: document.getElementById('powerBtn').textContent.trim(),
    pointerTypes: [...new Set(window.__qaPointerTypes || [])],
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    viewport: [window.innerWidth, window.innerHeight],
    dpr: window.devicePixelRatio
  };
}
"""


def vec_distance(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b, strict=True)) ** 0.5


class PageAudit:
    def __init__(self, context, page, target):
        self.context = context
        self.page = page
        self.target = target
        self.console_errors = []
        self.page_errors = []
        self.failed_requests = []
        self.bad_responses = []
        self.requests = []
        self.external = []
        page.on("console", self._console)
        page.on("pageerror", lambda exc: self.page_errors.append(str(exc)))
        page.on("request", self._request)
        page.on("requestfailed", lambda req: self.failed_requests.append({"url": req.url, "failure": req.failure}))
        page.on("response", self._response)

    def _console(self, msg):
        if msg.type == "error":
            self.console_errors.append(msg.text)

    def _allowed_request(self, url):
        parsed = urlsplit(url)
        if parsed.scheme in ("file", "data", "blob"):
            return True
        if parsed.scheme in ("http", "https") and self.target.startswith(parsed.scheme + "://" + parsed.netloc):
            return True
        return False

    def _request(self, req):
        self.requests.append(req.url)
        if not self._allowed_request(req.url):
            self.external.append(req.url)

    def _response(self, response):
        if response.status >= 400:
            self.bad_responses.append({"url": response.url, "status": response.status})

    def state(self):
        return self.page.evaluate(STATE_JS)

    def camera(self):
        return self.page.evaluate("() => lab.camera.position.toArray()")

    def network_clean(self):
        assert not self.external, f"external requests: {self.external}"
        assert not self.failed_requests, f"failed requests: {self.failed_requests}"
        assert not self.bad_responses, f"HTTP errors: {self.bad_responses}"
        assert not self.console_errors, f"console errors: {self.console_errors}"
        assert not self.page_errors, f"page errors: {self.page_errors}"


class Runner:
    def __init__(self, report, profile):
        self.report = report
        self.profile = profile

    def case(self, name, fn):
        try:
            observation = fn()
            self.report["cases"].append({"profile": self.profile, "case": name, "result": "PASS", "observation": observation})
            print(f"PASS [{self.profile}] {name}", flush=True)
        except Exception as exc:  # preserve the failing step and continue with later cases
            self.report["cases"].append({
                "profile": self.profile,
                "case": name,
                "result": "FAIL",
                "error": f"{type(exc).__name__}: {exc}",
                "traceback": traceback.format_exc(),
            })
            print(f"FAIL [{self.profile}] {name}: {exc}", flush=True)


def open_page(browser, target, profile, viewport, *, mobile=False, offline=False):
    mobile_profile = mobile
    context_args = {
        "viewport": {"width": viewport[0], "height": viewport[1]},
        "screen": {"width": viewport[0], "height": viewport[1]},
        "device_scale_factor": 2 if mobile_profile else 1,
        "is_mobile": mobile_profile,
        "has_touch": mobile_profile,
    }
    if mobile_profile:
        context_args["user_agent"] = (
            "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 "
            "(KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36"
        )
    context = browser.new_context(**context_args)
    if offline:
        context.set_offline(True)
    page = context.new_page()
    page.add_init_script(
        "window.__qaPointerTypes = [];"
        "window.addEventListener('pointerdown', e => { window.__qaPointerTypes.push(e.pointerType || 'unknown'); }, true);"
    )
    audit = PageAudit(context, page, target)
    page.goto(target, wait_until="load", timeout=60000)
    page.wait_for_function(WAIT_READY, timeout=30000)
    page.wait_for_timeout(250)
    return context, page, audit


def click_like(page, selector, touch=False):
    loc = page.locator(selector)
    if touch:
        loc.tap(timeout=15000)
    else:
        loc.click(timeout=15000)


def wire_reference_with_picker(page, touch=False):
    steps = page.evaluate("() => lab.sim.exercise.steps.map(s => ({a:s.a, b:s.b}))")
    for step in steps:
        click_like(page, "#terminalPick", touch)
        click_like(page, f'#dialogBody button[data-term="{step["a"]}"]', touch)
        click_like(page, f'#dialogBody button[data-term="{step["b"]}"]', touch)
    return len(steps)


def mouse_hold(page, selector, during=None, hold_ms=180):
    loc = page.locator(selector)
    loc.scroll_into_view_if_needed()
    page.wait_for_timeout(100)
    loc.hover()
    page.mouse.down()
    page.wait_for_timeout(hold_ms)
    held = during() if during else None
    page.mouse.up()
    page.wait_for_timeout(hold_ms)
    return held


def touch_points(points):
    return [{"x": float(x), "y": float(y), "id": i, "radiusX": 6.0, "radiusY": 6.0, "force": 1.0}
            for i, (x, y) in enumerate(points)]


def touch_gesture(cdp, start, end, steps=6):
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": touch_points(start)})
    for i in range(1, steps + 1):
        t = i / steps
        points = [(sx + (ex - sx) * t, sy + (ey - sy) * t) for (sx, sy), (ex, ey) in zip(start, end, strict=True)]
        cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": touch_points(points)})
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})


def touch_hold(page, cdp, selector, during=None, hold_ms=180):
    loc = page.locator(selector)
    loc.scroll_into_view_if_needed()
    page.wait_for_timeout(100)
    box = loc.bounding_box()
    assert box, f"no bounding box for {selector}"
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": touch_points([(x, y)])})
    page.wait_for_timeout(hold_ms)
    held = during() if during else None
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    page.wait_for_timeout(hold_ms)
    return held


def screenshot(page, shots, name):
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(300)
    path = shots / name
    page.screenshot(path=str(path), full_page=False, type="png")
    return str(path)


def desktop_suite(browser, target, report, shots, *, offline=False):
    runner = Runner(report, "windows-desktop-headless")
    context, page, audit = open_page(browser, target, "desktop", (1440, 1000), offline=offline)
    try:
        def overview():
            state = audit.state()
            assert state["stats"]["terminals"] == 50
            assert state["stats"]["triangles"] > 50000
            assert state["overflow"] <= 1, f"horizontal overflow {state['overflow']}px"
            audit.network_clean()
            return {
                "stats": state["stats"], "viewport": state["viewport"], "dpr": state["dpr"],
                "requests": len(audit.requests), "externalRequests": audit.external,
                "consoleErrors": audit.console_errors, "screenshot": screenshot(page, shots, "desktop-overview.png"),
            }
        runner.case("3D scene initializes; no overflow/errors/external requests", overview)

        def orbit():
            canvas = page.locator("#viewport canvas")
            box = canvas.bounding_box()
            assert box
            x, y = box["x"] + box["width"] * 0.42, box["y"] + box["height"] * 0.50
            before = audit.camera()
            page.mouse.move(x, y)
            page.mouse.down()
            page.mouse.move(x + 75, y + 22, steps=8)
            page.mouse.up()
            page.wait_for_timeout(250)
            rotated = audit.camera()
            assert vec_distance(before, rotated) > 0.05, "camera did not rotate"
            page.mouse.move(x, y)
            page.mouse.wheel(0, -360)
            page.wait_for_timeout(250)
            zoomed = audit.camera()
            assert vec_distance(rotated, zoomed) > 0.05, "wheel did not zoom"
            page.locator("#home").click()
            page.wait_for_timeout(200)
            restored = audit.camera()
            assert vec_distance(before, restored) > 0.0001 or vec_distance(restored, zoomed) > 0.05
            return {"before": before, "afterRotate": rotated, "afterWheelZoom": zoomed, "afterHome": restored,
                    "pointerTypes": audit.state()["pointerTypes"]}
        runner.case("Desktop mouse drag rotates and wheel zooms the 3D camera", orbit)

        def direct_pick():
            page.locator("#view").select_option("M")
            page.wait_for_timeout(350)
            p1 = page.evaluate("() => lab.terminalScreen('M.A')")
            p2 = page.evaluate("() => lab.terminalScreen('M.Z')")
            assert p1 and p2 and p1["visible"] and p2["visible"]
            page.mouse.click(p1["x"], p1["y"])
            page.mouse.click(p2["x"], p2["y"])
            page.wait_for_timeout(250)
            state = audit.state()
            assert state["wireCount"] == 1, f"expected one raycast wire, got {state['wireCount']}"
            assert {state["wires"][0]["a"], state["wires"][0]["b"]} == {"M.A", "M.Z"}
            assert state["tubeCount"] == 1, f"expected one rendered wire tube, got {state['tubeCount']}"
            page.locator("#undo").click()
            page.wait_for_timeout(200)
            undone = audit.state()
            assert undone["wireCount"] == 0 and undone["tubeCount"] == 0
            page.locator("#home").click()
            return {"wire": state["wires"][0], "tubeCountAfterConnect": state["tubeCount"],
                    "tubeCountAfterUndo": undone["tubeCount"], "screenPoints": [p1, p2]}
        runner.case("Direct 3D terminal picking creates a real wire mesh; undo removes it", direct_pick)

        def jog_flow():
            page.locator("#exercise").select_option("jog")
            page.wait_for_function("lab.exerciseId === 'jog'")
            expected = wire_reference_with_picker(page, touch=False)
            before_power = audit.state()
            assert before_power["wireCount"] == expected == 12 and before_power["tubeCount"] == expected
            assert before_power["score"] == 100 and before_power["complete"]
            page.locator("#check").click()
            check = audit.state()
            assert "100 / 100" in check["resultText"]
            page.locator("#powerBtn").click()
            page.wait_for_timeout(150)
            off = audit.state()
            assert off["power"] and not off["coils"][0] and not off["motor"]
            held = mouse_hold(page, '#buttonsBar .push[data-b="0"]', audit.state)
            assert held["pressed"][0] and held["coils"][0] and held["motor"]
            released = audit.state()
            assert not released["pressed"][0] and not released["coils"][0] and not released["motor"]
            assert released["power"]
            return {"connectedWires": expected, "score": check["score"], "result": check["resultText"],
                    "poweredIdle": {"coils": off["coils"], "motor": off["motor"]},
                    "held": {"pressed": held["pressed"], "coils": held["coils"], "motor": held["motor"],
                             "k1Text": held["k1Text"], "pointerTypes": held["pointerTypes"]},
                    "afterRelease": {"pressed": released["pressed"], "coils": released["coils"],
                                     "motor": released["motor"], "k1Text": released["k1Text"]}}
        runner.case("Jog: 12 UI-connected wires, SB1 hold starts, release stops", jog_flow)
    finally:
        context.close()

    # Fresh desktop page for the contactor self-hold exercise and motion screenshots.
    context, page, audit = open_page(browser, target, "desktop-hold", (1440, 1000), offline=offline)
    try:
        def hold_flow():
            page.locator("#exercise").select_option("hold")
            page.wait_for_function("lab.exerciseId === 'hold'")
            expected = wire_reference_with_picker(page, touch=False)
            wired = audit.state()
            assert wired["wireCount"] == expected == 15 and wired["tubeCount"] == 15
            assert wired["complete"] and wired["score"] == 100
            wired_shot = screenshot(page, shots, "desktop-wired.png")
            page.locator("#check").click()
            page.locator("#powerBtn").click()
            page.wait_for_timeout(160)
            idle = audit.state()
            assert idle["power"] and not idle["coils"][0] and not idle["motor"]
            button = '#buttonsBar .push[data-b="0"]'
            held = mouse_hold(page, button, audit.state)
            assert held["pressed"][0] and held["coils"][0] and held["motor"] and not held["coils"][1]
            page.wait_for_timeout(220)
            released = audit.state()
            assert not any(released["pressed"]) and released["power"]
            assert released["coils"][0] and released["motor"] and "吸合" in released["k1Text"]
            assert "正转" in released["motorText"] or "反转" in released["motorText"]
            running_shot = screenshot(page, shots, "desktop-selflock-running.png")
            stopped_held = mouse_hold(page, '#buttonsBar .push[data-b="1"]', audit.state)
            assert stopped_held["pressed"][1] and not stopped_held["coils"][0] and not stopped_held["motor"]
            stopped = audit.state()
            assert not any(stopped["pressed"]) and not stopped["coils"][0] and not stopped["motor"]
            assert stopped["power"] and "释放" in stopped["k1Text"]
            stopped_shot = screenshot(page, shots, "desktop-selflock-stopped.png")
            # Turning the virtual supply off and back on must not resume the motor.
            page.locator("#powerBtn").click()
            page.wait_for_timeout(150)
            power_off = audit.state()
            assert not power_off["power"] and not power_off["coils"][0] and not power_off["motor"]
            page.locator("#powerBtn").click()
            page.wait_for_timeout(180)
            repowered = audit.state()
            assert repowered["power"] and not repowered["coils"][0] and not repowered["motor"]
            audit.network_clean()
            return {
                "connectedWires": expected, "score": wired["score"], "wiredScreenshot": wired_shot,
                "poweredIdle": {"coils": idle["coils"], "motor": idle["motor"]},
                "startHeld": {"pressed": held["pressed"], "coils": held["coils"], "motor": held["motor"],
                              "k1Text": held["k1Text"], "pointerTypes": held["pointerTypes"]},
                "startReleased": {"pressed": released["pressed"], "coils": released["coils"], "motor": released["motor"],
                                  "k1Text": released["k1Text"], "motorText": released["motorText"],
                                  "screenshot": running_shot},
                "stopHeld": {"pressed": stopped_held["pressed"], "coils": stopped_held["coils"],
                             "motor": stopped_held["motor"]},
                "stopReleased": {"pressed": stopped["pressed"], "coils": stopped["coils"], "motor": stopped["motor"],
                                 "k1Text": stopped["k1Text"], "motorText": stopped["motorText"],
                                 "screenshot": stopped_shot},
                "powerCycled": {"power": repowered["power"], "coils": repowered["coils"], "motor": repowered["motor"]},
            }
        runner.case("Self-hold: 15 wires, starts on SB1, stays on after release, stops on SB2", hold_flow)
        runner.case("Desktop flow finishes with zero JS/console/page/resource errors", lambda: (
            audit.network_clean() or {"consoleErrors": 0, "pageErrors": 0, "failedRequests": 0,
                                      "badResponses": 0, "externalRequests": len(audit.external)}
        ))
    finally:
        context.close()


def mobile_suite(browser, target, report, shots, *, portrait=True, offline=False):
    name = "android-chromium-emulation-portrait" if portrait else "android-chromium-emulation-landscape"
    viewport = (412, 915) if portrait else (915, 412)
    runner = Runner(report, name)
    context, page, audit = open_page(browser, target, name, viewport, mobile=True, offline=offline)
    cdp = context.new_cdp_session(page)
    try:
        def overview():
            state = audit.state()
            assert state["stats"]["webgl"] and state["stats"]["terminals"] == 50
            assert state["overflow"] <= 1, f"horizontal overflow {state['overflow']}px at {viewport}"
            audit.network_clean()
            shot_name = "mobile-portrait-overview.png" if portrait else "mobile-landscape-overview.png"
            return {"stats": state["stats"], "viewport": state["viewport"], "dpr": state["dpr"],
                    "overflowPx": state["overflow"], "screenshot": screenshot(page, shots, shot_name),
                    "externalRequests": len(audit.external)}
        runner.case("Mobile emulation initializes and fits viewport without horizontal overflow", overview)

        def gestures():
            canvas = page.locator("#viewport canvas")
            box = canvas.bounding_box()
            assert box
            x, y = box["x"] + box["width"] * 0.5, box["y"] + box["height"] * 0.48
            before = audit.camera()
            touch_gesture(cdp, [(x, y)], [(x + 42, y + 15)])
            page.wait_for_timeout(260)
            rotated = audit.camera()
            assert vec_distance(before, rotated) > 0.05, f"touch rotation too small: {before} -> {rotated}"
            touch_gesture(cdp, [(x - 18, y), (x + 18, y)], [(x - 48, y), (x + 48, y)])
            page.wait_for_timeout(260)
            zoomed = audit.camera()
            assert vec_distance(rotated, zoomed) > 0.05, f"pinch zoom too small: {rotated} -> {zoomed}"
            types = audit.state()["pointerTypes"]
            assert "touch" in types, f"touch was not observed by the page: {types}"
            page.locator("#home").tap()
            page.wait_for_timeout(220)
            return {"before": before, "afterTouchRotate": rotated, "afterPinchZoom": zoomed,
                    "pointerTypes": types}
        runner.case("Real CDP touch events rotate; two-finger pinch zooms", gestures)

        if portrait:
            def mobile_hold():
                page.locator("#exercise").select_option("hold")
                page.wait_for_function("lab.exerciseId === 'hold'")
                expected = wire_reference_with_picker(page, touch=True)
                wired = audit.state()
                assert wired["wireCount"] == expected == 15 and wired["tubeCount"] == 15
                assert wired["score"] == 100 and wired["complete"]
                click_like(page, "#check", True)
                path = screenshot(page, shots, "mobile-portrait-wired.png")
                click_like(page, "#powerBtn", True)
                page.wait_for_timeout(160)
                idle = audit.state()
                assert idle["power"] and not idle["coils"][0] and not idle["motor"]
                button = '#buttonsBar .push[data-b="0"]'
                held = touch_hold(page, cdp, button, audit.state)
                assert held["pressed"][0] and held["coils"][0] and held["motor"]
                assert "touch" in held["pointerTypes"]
                released = audit.state()
                assert not any(released["pressed"]) and released["power"]
                assert released["coils"][0] and released["motor"]
                running_shot = screenshot(page, shots, "mobile-portrait-selflock-running.png")
                stopped_held = touch_hold(page, cdp, '#buttonsBar .push[data-b="1"]', audit.state)
                assert stopped_held["pressed"][1] and not stopped_held["coils"][0] and not stopped_held["motor"]
                stopped = audit.state()
                assert not any(stopped["pressed"]) and not stopped["coils"][0] and not stopped["motor"]
                assert stopped["power"] and "释放" in stopped["k1Text"] and "停止" in stopped["motorText"]
                audit.network_clean()
                return {
                    "connectedWires": expected, "wiredScreenshot": path,
                    "startHeld": {"pressed": held["pressed"], "coils": held["coils"], "motor": held["motor"],
                                  "k1Text": held["k1Text"], "pointerTypes": held["pointerTypes"]},
                    "startReleased": {"pressed": released["pressed"], "coils": released["coils"],
                                      "motor": released["motor"], "k1Text": released["k1Text"],
                                      "motorText": released["motorText"], "screenshot": running_shot},
                    "stopHeld": {"pressed": stopped_held["pressed"], "coils": stopped_held["coils"],
                                 "motor": stopped_held["motor"]},
                    "stopReleased": {"pressed": stopped["pressed"], "coils": stopped["coils"],
                                     "motor": stopped["motor"], "k1Text": stopped["k1Text"]},
                }
            runner.case("Mobile touch UI: 15 picker taps connect wires; touch SB1 holds, touch SB2 stops", mobile_hold)
        runner.case("Mobile emulation flow ends with zero errors and no external requests", lambda: (
            audit.network_clean() or {"consoleErrors": 0, "pageErrors": 0, "failedRequests": 0,
                                      "badResponses": 0, "externalRequests": len(audit.external)}
        ))
    finally:
        context.close()


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--browser", required=True, help="local Chrome/Chromium executable path")
    ap.add_argument("--url", help="target URL; omit to test a locally served source subpath")
    ap.add_argument("--offline", action="store_true", help="launch browser context offline (for file:/// offline HTML)")
    ap.add_argument("--out", default="qa-release", help="directory for JSON report and (unless --shots) screenshots")
    ap.add_argument("--shots", help="screenshot directory; defaults to --out")
    args = ap.parse_args()
    out = Path(args.out).resolve()
    shots = Path(args.shots).resolve() if args.shots else out / "screenshots"
    out.mkdir(parents=True, exist_ok=True)
    shots.mkdir(parents=True, exist_ok=True)
    report = {
        "schema": 1,
        "project": "DDL19-3D-Lab",
        "version": "2.0.1",
        "startedUTC": datetime.now(timezone.utc).isoformat(),
        "host": {
            "system": platform.system(), "release": platform.release(), "platform": platform.platform(),
            "python": platform.python_version(), "playwright": package_version("playwright"),
        },
        "cases": [],
        "scopeNote": "All runs are software browser checks. Android profiles are touch/mobile emulation on this host, not a physical phone.",
    }
    with contextlib.ExitStack() as stack:
        target = args.url
        if not target:
            target = stack.enter_context(local_source_server())
        report["target"] = target
        if target.startswith("file://"):
            file_path = Path(unquote(urlsplit(target).path.lstrip("/"))) if sys.platform == "win32" else Path(unquote(urlsplit(target).path))
            # On Windows /D:/... is converted above; handle the leading slash robustly.
            if not file_path.exists():
                file_path = Path(unquote(urlsplit(target).path[3:])) if sys.platform == "win32" else file_path
            if file_path.exists() and file_path.is_file():
                report["targetSHA256"] = hashlib.sha256(file_path.read_bytes()).hexdigest()
                report["targetBytes"] = file_path.stat().st_size
        with sync_playwright() as pw:
            browser = pw.chromium.launch(
                executable_path=args.browser, headless=True,
                args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
            )
            report["host"]["browserVersion"] = browser.version
            try:
                # Full essential flow on desktop and touch-emulated portrait; gesture-only landscape.
                desktop_suite(browser, target, report, shots, offline=args.offline)
                mobile_suite(browser, target, report, shots, portrait=True, offline=args.offline)
                mobile_suite(browser, target, report, shots, portrait=False, offline=args.offline)
            finally:
                browser.close()
    report["finishedUTC"] = datetime.now(timezone.utc).isoformat()
    report["summary"] = {
        "total": len(report["cases"]),
        "passed": sum(c["result"] == "PASS" for c in report["cases"]),
        "failed": sum(c["result"] == "FAIL" for c in report["cases"]),
    }
    report_path = out / "report.json"
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(report["summary"]), flush=True)
    print(report_path, flush=True)
    return 1 if report["summary"]["failed"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
