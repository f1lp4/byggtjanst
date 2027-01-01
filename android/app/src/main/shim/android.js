// Körs före programmet i Android-appen. Ersätter det som en WebView saknar jämfört med Chrome.
(() => {
  const A = window.AndroidApp; if (!A) return;
  // Filerna ligger i appen, så ingen service worker. Mappval finns inte i WebView.
  try { delete Navigator.prototype.serviceWorker; } catch (e) {}
  for (const k of ['showDirectoryPicker', 'showSaveFilePicker', 'showOpenFilePicker']) try { delete window[k]; } catch (e) {}

  // Nedladdningar: blob-länkar skickas till Androids "Spara som".
  const blobs = new Map(), mk = URL.createObjectURL.bind(URL), rv = URL.revokeObjectURL.bind(URL);
  URL.createObjectURL = o => { const u = mk(o); if (o instanceof Blob) blobs.set(u, o); return u; };
  URL.revokeObjectURL = u => { blobs.delete(u); rv(u); };
  const click = HTMLElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    const b = this.hasAttribute('download') && blobs.get(this.href);
    if (!b) return click.call(this);
    const r = new FileReader(), namn = this.download || 'fil';
    r.onload = () => A.saveFile(namn, (b.type || 'application/octet-stream').split(';')[0], r.result.slice(r.result.indexOf(',') + 1));
    r.onerror = () => alert('Filen kunde inte läsas.');
    r.readAsDataURL(b);
  };
  window.__saved = namn => { const h = document.getElementById('hint'); if (h) h.textContent = namn ? 'Sparat: ' + namn : 'Inget sparades.'; };

  // Utskrift: Android ritar sidorna efter att print() returnerat, men programmet tar bort
  // sin utskriftsklass direkt. Den läggs därför tillbaka tills utskriften är klar.
  let klar = null;
  window.__printDone = () => { if (klar) { const f = klar; klar = null; f(); } };
  window.print = () => {
    window.__printDone();
    const H = document.documentElement, kl = [...H.classList].filter(c => /(Print|Sheet)$/.test(c)), t = document.title;
    const s = [...document.querySelectorAll('.sheet.pr')].find(e => e.offsetParent), pap = s ? (s.style.page || '') : '';
    window.dispatchEvent(new Event('beforeprint'));
    setTimeout(() => {
      kl.forEach(c => H.classList.add(c));
      klar = () => { kl.forEach(c => H.classList.remove(c)); window.dispatchEvent(new Event('afterprint')); };
      A.print(t, pap);
    }, 0);
  };

  // window.open('') används bara för att skriva ut ett eget dokument: byggs i en dold ram.
  window.open = url => {
    if (url) { A.openUrl(new URL(url, location.href).href); return null; }
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;left:-9999px;top:0;width:800px;height:600px;border:0';
    document.body.append(f);
    const d = f.contentDocument;
    return { document: d, close() { f.remove(); }, focus() {}, print() { A.printHtml(d.title, '<!doctype html>' + d.documentElement.outerHTML); f.remove(); } };
  };

  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => A.copy(String(t)) } });
  navigator.share = async o => A.share(o.title || '', [o.text, o.url].filter(Boolean).join('\n'));
})();
