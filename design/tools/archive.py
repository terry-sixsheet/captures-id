"""Boards that are no longer in the app move to archive/2026-11-11-mvp (kept, not deleted) — run by build_all.sh after the generators, before layout.py.
11 Nov 2026 (MVP + menu by function): the generators still write some of these, so this step runs every build and moves them again,
then points every link to an archived board at the screen that took over its job."""
import os, re, shutil
from lib import ROOT

# archived board → the board that does its job now
ARCHIVED = {
    'J1-Journey': 'E3-EventOverview',                 # stage builder: removed from the app 2 Nov 2026 (the sidebar + Overview do its job)
    'J5-AISetup': 'J4-CaptureSetup',                  # AI on the phone: removed 2 Nov 2026 (the booth makes the AI image, phase 2)
    'T2a-AI-Detail': 'P6-Moments', 'T2b-AI-Processing': 'P6-Moments', 'T2c-AI-Confirm': 'P6-Moments',
    'J7-ProfileSetup': 'R3-Participants',             # nothing to set: removed 29 Oct 2026
    'E5-EventStatusStates': 'E4-EventSettings',       # removed in the lean admin pass, 28 Oct 2026
    'B1-BoothRegistry': 'B5-CaptureSessions', 'B2-BoothAssignment': 'B5-CaptureSessions', 'B3-OperatorConsole': 'B5-CaptureSessions', 'B4-OperatorStates': 'B5-CaptureSessions',
    'S1-TeamRoles': 'A1-Members', 'S2-ConsentPrivacy': 'E4-EventSettings', 'S3-Integrations': 'J4-CaptureSetup',
    'E6-EventLook': 'E4-EventSettings', 'R2-RegistrationSettings': 'E4-EventSettings',   # merged into Event settings & theme, 29 Oct 2026
}
DEST = os.path.join(ROOT, '..', '..', 'archive', '2026-11-11-mvp', 'project')

def run():
    os.makedirs(DEST, exist_ok=True)
    moved = 0
    for stem in ARCHIVED:
        for s in (stem, stem + '-EN'):
            src = os.path.join(ROOT, s + '.dc.html')
            if os.path.exists(src):
                shutil.move(src, os.path.join(DEST, s + '.dc.html'))
                moved += 1
    pat = re.compile(r'(href=")(%s)(-EN)?(\.dc\.html)' % '|'.join(map(re.escape, ARCHIVED)))
    relinked = 0
    for f in os.listdir(ROOT):
        if not f.endswith('.dc.html'):
            continue
        p = os.path.join(ROOT, f)
        s = open(p, encoding='utf-8').read()
        n = pat.sub(lambda m: m.group(1) + ARCHIVED[m.group(2)] + (m.group(3) or '') + m.group(4), s)
        if n != s:
            open(p, 'w', encoding='utf-8', newline='').write(n)
            relinked += 1
    print('archive: %d boards moved to archive/2026-11-11-mvp · links fixed in %d boards' % (moved, relinked))

if __name__ == '__main__':
    run()
