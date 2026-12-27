// Turns a Fitelo smart-scale PDF into a FitVolt-branded PDF, entirely in the browser.
// The file is never uploaded or stored anywhere: it is read from the visitor's device,
// changed in memory, and handed straight back as a download.
import { PDFDocument, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { site } from '@/config/site';

const HEADER = 114;   // height of the original Fitelo header band (pt)
const FOOT = 40;      // our footer band
const GAP = 16;       // white space above our footer
const DARK = rgb(0.078, 0.086, 0.102), ORANGE = rgb(1, 0.478, 0.102), WHITE = rgb(1, 1, 1), GREY = rgb(0.75, 0.73, 0.69);

let assets;
async function loadAssets() {
  if (!assets) {
    const get = p => fetch(p).then(r => { if (!r.ok) throw new Error('Could not load ' + p); return r.arrayBuffer(); });
    assets = Promise.all(['/report/Anton_400Regular.ttf', '/report/Poppins_500Medium.ttf', '/report/Poppins_600SemiBold.ttf', '/report/logo.png'].map(get))
      .catch(e => { assets = null; throw e; });
  }
  return assets;
}

let pdfjs;
async function loadPdfjs() {
  if (!pdfjs) {
    pdfjs = await import('pdfjs-dist/build/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = '/report/pdf.worker.min.mjs';
  }
  return pdfjs;
}

// Finds where the "Transform your body ... with Fitelo" block starts on each page.
async function findCut(bytes) {
  const lib = await loadPdfjs();
  const doc = await lib.getDocument({ data: bytes.slice(0), isEvalSupported: false }).promise;
  const pages = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const { items } = await page.getTextContent();
      const text = items.map(t => t.str).join(' ');
      const hit = items.find(t => /TRANSFORM YOUR BODY/i.test(t.str)) || items.find(t => /^TRANSFORM/i.test(t.str.trim()));
      pages.push({ text, transformBaseline: hit ? hit.transform[5] : null, transformSize: hit ? Math.abs(hit.transform[3]) || 17 : 0 });
    }
  } finally { doc.destroy(); }
  return pages;
}

export async function convertReport(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (String.fromCharCode(...bytes.slice(0, 5)) !== '%PDF-') throw new Error('This file is not a PDF.');
  // (PDFDocument.load below also rejects broken files)

  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });

  let info;
  try { info = await findCut(bytes); } catch (e) {
    // Older browsers can't read the text. The report layout is fixed, so use its known position:
    // the "Transform your body" block always starts ~312pt above the bottom of the last page.
    console.warn('Text reader unavailable, using the standard layout', e);
    info = src.getPages().map((_, i, a) => ({ text: 'smart scale weight report', transformBaseline: i === a.length - 1 ? 312 - 17 * 1.25 - 20 : null, transformSize: 17 }));
  }
  const all = info.map(p => p.text).join(' ');
  if (!/smart\s*scale/i.test(all) || !/weight report|body composition/i.test(all)) {
    throw new Error('This does not look like a smart scale weight report. Please upload the report PDF.');
  }
  const cutPage = info.findIndex(p => p.transformBaseline != null);

  const out = await PDFDocument.create();
  out.registerFontkit(fontkit);
  const [antonB, popMB, popSB, logoB] = await loadAssets();
  const anton = await out.embedFont(antonB, { subset: true });
  const popM = await out.embedFont(popMB, { subset: true });
  const popS = await out.embedFont(popSB, { subset: true });
  const logo = await out.embedPng(logoB);

  const srcPages = src.getPages();
  const lastIndex = cutPage >= 0 ? cutPage : srcPages.length - 1;

  for (let i = 0; i <= lastIndex; i++) {
    const sp = srcPages[i];
    const { width: W, height: H } = sp.getSize();
    const first = i === 0, last = i === lastIndex;
    const top = first ? H - HEADER : H;                              // drop the Fitelo header
    let bottom = 0;
    if (last && cutPage === i) {
      const p = info[i];
      bottom = p.transformBaseline + p.transformSize * 1.25 + 20;    // drop "Transform your body ..." to the end
      bottom = Math.min(Math.max(bottom, 0), top - 50);
    }
    const ch = top - bottom;
    const head = first ? HEADER : 0;
    const foot = last ? FOOT + GAP : 0;
    const NH = head + ch + foot;
    const page = out.addPage([W, NH]);
    const emb = await out.embedPage(sp, { left: 0, right: W, bottom, top });
    page.drawPage(emb, { x: 0, y: foot, width: W, height: ch });

    if (first) {
      const y0 = NH - HEADER;
      page.drawRectangle({ x: 0, y: y0, width: W, height: HEADER, color: DARK });
      page.drawRectangle({ x: 0, y: y0, width: W, height: 5, color: ORANGE });
      const L = 72;
      page.drawImage(logo, { x: 24, y: y0 + (HEADER - L) / 2 + 2, width: L, height: L });
      page.drawText('FITVOLT GYM', { x: 108, y: y0 + 58, size: 28, font: anton, color: WHITE });
      page.drawText('Kanakpura, Jaipur  ·  Open 7 days, 5 AM – 11 PM', { x: 109, y: y0 + 38, size: 9.5, font: popM, color: GREY });
      page.drawText(site.phone, { x: 109, y: y0 + 24, size: 9.5, font: popM, color: GREY });
      const r1 = 'SMART SCALE', r2 = 'WEIGHT REPORT';
      page.drawText(r1, { x: W - 28 - anton.widthOfTextAtSize(r1, 20), y: y0 + 62, size: 20, font: anton, color: ORANGE });
      page.drawText(r2, { x: W - 28 - anton.widthOfTextAtSize(r2, 20), y: y0 + 36, size: 20, font: anton, color: WHITE });
    }
    if (last) {
      page.drawRectangle({ x: 0, y: 0, width: W, height: FOOT, color: DARK });
      const parts = ['FitVolt Gym', site.phone, 'www.fitvoltgym.com', 'Kanakpura, Jaipur'];
      const sep = '   •   ';
      const line = parts.join(sep);
      const size = 8.5;
      let x = (W - popS.widthOfTextAtSize(line, size)) / 2;
      parts.forEach((t, k) => {
        page.drawText(t, { x, y: 15, size, font: popS, color: WHITE });
        x += popS.widthOfTextAtSize(t, size);
        if (k < parts.length - 1) {
          page.drawText(sep, { x, y: 15, size, font: popS, color: ORANGE });
          x += popS.widthOfTextAtSize(sep, size);
        }
      });
    }
  }

  out.setTitle('FitVolt Gym - Smart Scale Weight Report');
  out.setAuthor('FitVolt Gym');
  out.setCreator('FitVolt Gym');
  out.setProducer('FitVolt Gym');
  const outBytes = await out.save();
  const base = file.name.replace(/\.pdf$/i, '').replace(/[^\w-]+/g, '_').slice(0, 60) || 'report';
  return { blob: new Blob([outBytes], { type: 'application/pdf' }), name: `FitVolt_${base}.pdf`, trimmed: cutPage >= 0 };
}
