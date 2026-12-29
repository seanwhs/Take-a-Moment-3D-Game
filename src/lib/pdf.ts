/**
 * Minimal on-device PDF writer — no libraries, nothing uploaded.
 * Draws vector text using the PDF base-14 Helvetica family (WinAnsi encoding), A4 portrait.
 * This is the file's entire job: page objects, content streams, xref. The cheat-sheet
 * *layout* lives in cheatpdf.ts; this module just knows about coordinates and fonts.
 */
export const PAGE_W = 595, PAGE_H = 842

export type RGB = [number, number, number]
export const hex = (h: string): RGB => {
  const v = parseInt(h.slice(1), 16)
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]
}

/* ---------- WinAnsi text ---------- */

// Codepoints outside Latin-1 that PDF's WinAnsi encoding does have, as single bytes.
const WA: Record<number, number> = {
  0x2018: 0x91, 0x2019: 0x92, 0x201c: 0x93, 0x201d: 0x94,
  0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x20ac: 0x80,
}

/** Convert a JS string to a WinAnsi byte-string; unknown glyphs become safe ASCII. */
export function toWinAnsi(s: string): string {
  let out = ''
  for (const ch of s) {
    const cp = ch.codePointAt(0)!
    if (cp === 0x2192) { out += '>'; continue } // arrow
    if (cp === 0x2260) { out += '='; continue }  // ≠ -> “=”, paired with wording change upstream
    if (cp < 32) { out += ' '; continue }
    if (cp < 256) { out += ch; continue }
    const b = WA[cp]
    out += b !== undefined ? String.fromCharCode(b) : ' '
  }
  return out
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
const latin1 = (s: string): Uint8Array => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0xff; return b }

/* ---------- metrics (base-14 standard widths, per 1000 units) ---------- */

const W_R = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
  1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
  333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
  556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584]
const W_B = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 611,
  975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556,
  333, 556, 556, 500, 556, 556, 333, 556, 611, 278, 278, 556, 278, 889, 611, 611,
  556, 556, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584]
const EXTRA: Record<number, [number, number]> = { // WinAnsi 128+: [regular, bold]
  0x91: [222, 234], 0x92: [222, 234], 0x93: [333, 355], 0x94: [333, 355],
  0x95: [350, 350], 0x96: [556, 556], 0x97: [1000, 1000], 0xb7: [222, 222],
  0x80: [556, 556], 0xe9: [556, 556], 0xe8: [556, 556], 0xe0: [556, 556],
}
const charW = (cp: number, bold: boolean): number => {
  if (cp >= 32 && cp <= 126) return (bold ? W_B : W_R)[cp - 32]
  const e = EXTRA[cp]
  if (e) return bold ? e[1] : e[0]
  return cp >= 0xc0 && cp <= 0xff ? 556 : 500 // accented Latin-1 approximations
}
/** Rendered width of a string in points. */
export const textWidth = (s: string, size: number, bold = false): number =>
  [...toWinAnsi(s)].reduce((n, c) => n + charW(c.charCodeAt(0), bold), 0) * size / 1000

/** Greedy wrap into lines no wider than maxW points. */
export function wrapText(s: string, size: number, bold: boolean, maxW: number): string[] {
  const words = s.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w
    if (textWidth(cand, size, bold) <= maxW) cur = cand
    else { if (cur) lines.push(cur); cur = w }
  }
  if (cur) lines.push(cur)
  return lines.length ? lines : ['']
}

/* ---------- document ---------- */

export type FontName = 'F1' | 'F2' | 'F3' // regular / bold / bold-italic

export class Pdf {
  private streams: string[] = []
  private buf: string[] = []

  /** Open the first (or a new) page buffer. */
  newPage(): void { this.finishPageIfAny(); this.buf = [] }
  private finishPageIfAny(): void { if (this.buf.length) this.streams.push(this.buf.join('')) }
  private emit(op: string): void { this.buf.push(op + '\n') }

  /** Draw one line of text; (x, yBaseline) in points from the bottom-left. */
  text(s: string, x: number, yBaseline: number, size: number, color: RGB = hex('#17242e'), font: FontName = 'F1'): void {
    this.emit(`BT ${cString(color)} /${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${yBaseline.toFixed(2)} Tm (${esc(toWinAnsi(s))}) Tj ET`)
  }
  rect(x: number, y: number, w: number, h: number, fill?: RGB, stroke?: RGB, lw = 1.2): void {
    if (fill) this.emit(`${cString(fill)} ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`)
    if (stroke) this.emit(`${cString(stroke, true)} ${lw} w ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`)
  }
  line(x1: number, y1: number, x2: number, y2: number, c: RGB, w = 1): void {
    this.emit(`${cString(c, true)} ${w} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`)
  }

  finish(): Blob {
    this.finishPageIfAny()
    this.buf = []
    const pages = this.streams.length
    const firstPageObj = 3
    const fontObj = firstPageObj + pages * 2
    const objs: string[] = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      `<< /Type /Pages /Count ${pages} /Kids [${Array.from({ length: pages }, (_, i) => `${firstPageObj + i * 2} 0 R`).join(' ')}] >>`,
    ]
    this.streams.forEach((stream, i) => {
      objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${fontObj} 0 R /F2 ${fontObj + 1} 0 R /F3 ${fontObj + 2} 0 R >> >> /Contents ${firstPageObj + i * 2 + 1} 0 R >>`)
      objs.push(`<< /Length ${latin1(stream).length} >>\nstream\n${stream}\nendstream`)
    })
    objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
    objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
    objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-BoldOblique /Encoding /WinAnsiEncoding >>')

    let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'
    const offsets: number[] = []
    objs.forEach((body, i) => {
      offsets.push(latin1(out).length)
      out += `${i + 1} 0 obj\n${body}\nendobj\n`
    })
    const xref = latin1(out).length
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
    offsets.forEach((o) => { out += String(o).padStart(10, '0') + ' 00000 n \n' })
    out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
    return new Blob([latin1(out) as unknown as BlobPart], { type: 'application/pdf' })
  }
}

const cString = (c: RGB, stroke = false): string =>
  `${c[0].toFixed(3)} ${c[1].toFixed(3)} ${c[2].toFixed(3)} ${stroke ? 'RG' : 'rg'}`
