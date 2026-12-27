// Paste into the browser console with the app open (served over http).
// Asserts that redacted text is unrecoverable from the exported PDF.
// Ends with "all N checks passed", or throws an error that names every failed check.
(async () => {
  const failed = []; let n = 0;
  const check = (ok, msg) => { n++; if (!ok){ failed.push(msg); console.error('FAILED: ' + msg); } };

  const canary = 'SECRET-CANARY-12345';
  const bytes = await (await fetch('test/blackline-test.pdf')).arrayBuffer();
  check(new TextDecoder('latin1').decode(new Uint8Array(bytes)).includes(canary),
    'input pdf must contain the canary as plain text');

  const pdfjsLib = await import(new URL('vendor/pdf.min.mjs', location.href));
  const box = { page: 0, x: 0.10, y: 0.085, w: 0.42, h: 0.045 };
  const exportWith = async rects => {
    await window.__blackline.load(new File([bytes], 'case-notes.pdf', { type: 'application/pdf' }));
    window.__blackline.state.rects.push(...rects);
    const out = new Uint8Array(await (await window.__blackline.exportPdf()).arrayBuffer());
    const doc = await pdfjsLib.getDocument({ data: out.slice(0) }).promise;
    const page = await doc.getPage(1), vp = page.getViewport({ scale: 1.5 });
    const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
    const ctx = c.getContext('2d');
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    return { out, doc, c, ctx };
  };
  // Every pixel inside the box (4px in: the edge itself is blended with the page)
  // must be black. Brave shifts canvas
  // readings by 1 out of 255 to stop tracking, so 1 is allowed and nothing more.
  const isBlack = ({ c, ctx }) => {
    const x = Math.ceil(box.x * c.width) + 4, y = Math.ceil(box.y * c.height) + 4;
    const d = ctx.getImageData(x, y, Math.floor(box.w * c.width) - 8, Math.floor(box.h * c.height) - 8).data;
    for (let i = 0; i < d.length; i += 4) if (Math.max(d[i], d[i + 1], d[i + 2]) > 1) return false;
    return true;
  };

  check(!isBlack(await exportWith([])), 'the black check must fail when nothing was redacted');

  const r = await exportWith([box]);
  check(!new TextDecoder('latin1').decode(r.out).includes(canary), 'canary must be gone from the bytes');
  let text = '';
  for (let i = 1; i <= r.doc.numPages; i++) text += (await (await r.doc.getPage(i)).getTextContent()).items.map(t => t.str).join('');
  check(text === '', 'output must have no text layer at all, got: ' + text);
  check(isBlack(r), 'redacted area must be solid black');

  const band = r.ctx.getImageData(0, Math.round(0.155 * r.c.height), r.c.width, Math.round(0.03 * r.c.height)).data;
  let dark = 0; for (let i = 0; i < band.length; i += 4) if (band[i] < 100) dark++;
  check(dark > 100, 'uncovered text must still be visible — page was blanked');

  const md = (await r.doc.getMetadata()).info;
  check(!md.Producer && !md.Title && !md.Author, 'metadata must be stripped');

  if (failed.length) throw new Error(failed.length + ' of ' + n + ' checks FAILED: ' + failed.join(' | '));
  console.log('all ' + n + ' checks passed');
})();
