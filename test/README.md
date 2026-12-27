# The redaction test

Claiming "the text is really gone" is worthless without a check, so here is the one this project ships with.

## What it does

1. `make_test_pdf.py` writes a two-page PDF containing the canary string
   `SECRET-CANARY-12345` as real, selectable text. It asserts the canary IS readable
   in the raw bytes of that input file — if it weren't, the test would pass for the
   wrong reason.
2. Serve the repo (`python3 -m http.server 8731`) and open it in a browser.
3. In the browser console, run `test/redact-test.js`. It loads the generated PDF
   through the real app code path, draws a redaction box over the canary, exports,
   and then asserts on the exported file:

   | assertion | why it matters |
   |---|---|
   | the canary appears nowhere in the output bytes | nothing to grep out of the file |
   | `getTextContent()` returns an empty string on every page | nothing to select or copy |
   | every pixel inside the box is black | the box was actually burned in |
   | text you did *not* cover still renders | the page wasn't just blanked |
   | Title / Author / Producer / Creator are empty | metadata was stripped |

It ends with `all 7 checks passed`, or throws an error that names every failed check.
It also exports once with no box, to prove the black check fails when nothing was redacted.

## The unlock test

`test/unlock-test.js` checks that no page is ever exported unless it was shown on screen.
Run it the same way, in a private window. It opens a 2-page and a 5-page file without a key
(the free limit stays at 3 pages), tries a wrong key and no internet, then activates a key while
the 5-page file is open: all 5 pages must appear, boxes already drawn must stay, and export must
be refused while any page is missing from the screen. Gumroad's answer is simulated, so no real
key is needed.

## Last run

Run on 2026-12-27 in Brave (Chromium 156). Result:

```
redact-test.js: all 7 checks passed
unlock-test.js: all 11 checks passed
```

Brave shifts canvas readings by 1 out of 255 to stop tracking, so the black check accepts 0 or 1
and nothing more. It starts 4 pixels inside the box, because the edge is blended with the page.
