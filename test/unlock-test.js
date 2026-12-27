// Paste into the browser console with the app open in a private window (served over http).
// Asserts that a page is never exported unless it was shown, also when a key is
// activated while a long file is open. Gumroad's answer is simulated: no real key needed.
// Ends with "all N checks passed", or throws an error that names every failed check.
(async () => {
  const failed = []; let n = 0;
  const check = (ok, msg) => { n++; if (!ok){ failed.push(msg); console.error('FAILED: ' + msg); } };
  const $ = s => document.querySelector(s), { state, load, exportPdf } = window.__blackline;
  if (localStorage.getItem('blackline_licensed')) throw new Error('already licensed here: use a private window');

  const open = async pages => {
    const d = await PDFLib.PDFDocument.create();
    for (let i = 1; i <= pages; i++) d.addPage([300, 200]).drawText('page ' + i, { x: 20, y: 150 });
    await load(new File([await d.save()], pages + '-pages.pdf', { type: 'application/pdf' }));
  };
  const shown = () => document.querySelectorAll('.page').length;
  const saved = async () => (await PDFLib.PDFDocument.load(await (await exportPdf()).arrayBuffer())).getPageCount();
  const realFetch = window.fetch;
  const activate = async answer => {
    window.fetch = answer;
    $('#key').value = 'placeholder'; $('#keymsg').textContent = ''; $('#activate').click();
    for (let i = 0; i < 100 && !/Activated|not recognised|Could not/.test($('#keymsg').textContent); i++) await new Promise(r => setTimeout(r, 20));
    window.fetch = realFetch;
  };
  const drag = (ov, type, x, y) => { const r = ov.getBoundingClientRect();
    ov.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX: r.left + x, clientY: r.top + y })); };

  try {
    await open(2);
    check(shown() === 2 && await saved() === 2, 'free: a 2-page file shows 2 and saves 2');
    await open(5);
    check(shown() === 3 && await saved() === 3, 'free: a 5-page file shows 3 and saves 3');
    check(!$('#limit').hidden, 'free: the page limit note is visible on a long file');

    await activate(async () => new Response('{"success":false}', { status: 404 }));
    check(shown() === 3 && await saved() === 3, 'wrong key: still 3 pages');
    await activate(async () => { throw new TypeError('offline'); });
    check(shown() === 3 && await saved() === 3, 'no internet: a new key does not unlock');

    const ov = $('.overlay'); ov.setPointerCapture = () => {};
    drag(ov, 'pointerdown', 20, 20); drag(ov, 'pointermove', 120, 60); drag(ov, 'pointerup', 120, 60);
    const firstPage = $('.page');
    await activate(async () => new Response('{"success":true}'));
    // the key is accepted, the new pages are still being drawn: saving must be refused
    if (shown() < 5){
      let refused = false; try { await exportPdf(); } catch { refused = true; }
      check(refused, 'export must be refused while pages are missing from the screen');
    }
    for (let i = 0; i < 250 && (shown() < 5 || $('#export').disabled); i++) await new Promise(r => setTimeout(r, 20));
    check(shown() === 5 && await saved() === 5, 'after a key: all 5 pages shown, then 5 saved');
    check([...document.querySelectorAll('.page')].map(p => p.dataset.idx).join() === '0,1,2,3,4', 'pages are in order, none twice');
    check($('.page') === firstPage && document.querySelectorAll('.page .rect').length === 1 && state.rects.length === 1, 'the box drawn before the key is still there');
    check($('#limit').hidden, 'the page limit note is gone');

    document.querySelectorAll('.page')[4].remove();
    let refused = false; try { await exportPdf(); } catch { refused = true; }
    check(refused, 'export must be refused when a page is not shown');
  } finally { window.fetch = realFetch; localStorage.removeItem('blackline_licensed'); }

  if (failed.length) throw new Error(failed.length + ' of ' + n + ' checks FAILED: ' + failed.join(' | '));
  console.log('all ' + n + ' checks passed');
})();
