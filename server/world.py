"""Unattended world host. Requires Python 3, Playwright, and its Chromium browser."""
import os
import re
import signal
import time
from playwright.sync_api import sync_playwright

code = os.environ.pop("VSZS_ROOM", "").strip().upper()
if not re.fullmatch("[A-F0-9]{24}", code):
    raise SystemExit("VSZS_ROOM muss den privaten 24-stelligen Dauerwelt-Code enthalten.")
stopping = False

def stop(*_):
    global stopping
    stopping = True

signal.signal(signal.SIGTERM, stop)
signal.signal(signal.SIGINT, stop)
with sync_playwright() as pw:
    while not stopping:
        browser = None
        try:
            browser = pw.chromium.launch(headless=True, args=[
                "--disable-background-timer-throttling", "--enable-unsafe-swiftshader",
                "--disable-renderer-backgrounding", "--mute-audio"])
            page = browser.new_page(viewport={"width": 640, "height": 360})
            page.add_init_script("globalThis.__vszsDedicated=true")
            page.goto("https://from-stone-to-stars.vercel.app/", wait_until="domcontentloaded")
            page.wait_for_function("!!window.__host37", timeout=120000)
            page.evaluate("code => window.__host37.open(code)", code)
            print("Stadtserver aktiv", flush=True)
            while not stopping and page.evaluate("window.__host37.online()"):
                page.wait_for_timeout(2000)
            if stopping:
                page.evaluate("window.__host37.stop()")
        except Exception:
            print("Raum belegt oder nicht verfügbar. Neuer Versuch in 40 Sekunden.", flush=True)
        finally:
            if browser:
                browser.close()
        for _ in range(40):
            if stopping:
                break
            time.sleep(1)
