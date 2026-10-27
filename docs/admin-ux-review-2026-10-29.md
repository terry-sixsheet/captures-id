# Admin journey — UX/UI review (29 Oct 2026)

Senior UX/UI pass over every admin screen at laptop size (1366 px), signed in as CAPTURES staff, in the order an organizer works. Krit asked: review, make it easiest, change it, test it.

## What an organizer is trying to do

1. **Set up** the event before the day — the stages guests walk through, the questions, points and coupons, the event's name, look and link.
2. **Run** it on the day — approve Live Gallery photos, give Play results by QR, check coupon codes, watch booth sessions.
3. **Look at results** after — who came, what they did, exports.

The admin side mixed these three jobs in one flat list of 8 items, and spread single jobs over several places.

## Findings (priority order) and what changed

| # | Finding | Why it hurts | Change |
|---|---|---|---|
| 1 | Sidebar is a flat list of 8 with no order of work | You have to know the system to find things | Sidebar grouped by job: **Set up** (Journey, Points & coupons, Event settings) · **Event day** (Live Gallery, Play Booth staff, Coupon check, Booth sessions) · **Results** (Participants, Reports). Overview on top. |
| 2 | One stage set up in three places: 02 Register under "Registration", 06 Live Gallery under "Booths & Media", the rest under "Journey" | Organizer can't find where a stage is set up | Every stage lives in **Journey** (stage tabs 01–07). "Registration" and "Booths & Media" are no longer menu items. |
| 3 | Same thing in two places: Participants (sidebar + Registration tab), Media gallery (Booths + Reports), pass name/prefix (R2 Pass + Event settings), event name (Look & link + Event settings), link/QR (Look & link + Attract) | Which one is right? Edits in one place look like they did not stick in the other | One place each: Participants in the sidebar; Media gallery under Reports; pass name, prefix, name, link, look in **Event settings** (R2 Pass and E6 Look & link pages merged into it). |
| 4 | 08 Profile setup page (J7) has nothing to set; its field list is out of date | A page that only describes | Removed. Profile is always on; its cards follow the stages switched on in Journey. |
| 5 | Whole sections that only explain rules (Play "Move Type rules", Points "How points come in", Live Gallery "Rules") and black chips that look like buttons but do nothing | Reading instead of doing; false affordances | Cut to one short note line each; non-clickable chips became plain text. |
| 6 | Journey list: the stage on/off switch is cut off on the right at laptop width | The main control of the page is hidden | Row layout fixed; the switch is always visible. |
| 7 | Point rules table: "Comes in when" column cut off | Text unreadable | Column removed (it repeated the stage name); table fits. |
| 8 | Event sidebar scrolls away on long pages | You lose the menu half-way down a long page | The sidebar stays put while the page scrolls, like the rail. (The rail looked cut off in full-page screenshots only — it was already pinned.) |
| 9 | A blank page while the app loads (0.5–4 s) | Looks broken | A small "Loading…" shows instead. |
| 10 | Coupon check lists every code ever given (81 rows, 4,500 px) | Staff at a pickup point can't find anything | Newest 20 first, filter All / Not used / Used, "Show more". The code check box stays on top. |
| 11 | Events list: 8 "Test Event …" rows left by test runs; no way to delete an event; Link column wraps on 3 lines | Clutter; can't tidy up | **Delete event** (CAPTURES staff, only when no guest joined) in Event settings → Danger zone; the tests delete what they create; link shown as the short slug. |
| 12 | Still fixed: the Play quiz (J3), colours / cover (E6), landing headline (J2), AI photo sources (J5) | Krit: every admin menu must be editable | All four are editable now and the guest screens follow: quiz editor (1–6 questions, 2–4 answers, each → Speed / Power / Energy); landing headline + highlighted word + line under it; photo-source switches; three look presets or your own colours, word mark and cover. |
| 13 | "Guest preview" phones on admin screens (incl. the LED preview on Attract) | Not needed now (Krit) | Removed everywhere; "Preview as guest" links stay. |
| 14 | Admin tables had no table / row structure | Screen readers read a wall of text | Tables are marked as tables with rows and column headers. |

## Left as is (on purpose)

- Reports, Participants, Booth sessions and Members are views of data — they read, filter and export; nothing to configure.
- Common profile fields (nickname, phone, email, birth year, gender) belong to CAPTURES ID, not to an event.
- Booth online status needs the real booth software.
