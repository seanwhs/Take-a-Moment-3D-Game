/**
 * Safety Academy cheat sheet as a real PDF, drawn on-device with src/lib/pdf.ts.
 * A4 portrait, large print, base-14 Helvetica — no libraries, no fonts to download,
 * nothing leaves the browser. Layout: masthead + three-rule band, then flowing
 * two-column section cards, then the module rules box, then the helpline box.
 * A card never splits mid-item; when both columns are full the sheet continues
 * on a new page under a condensed header.
 */
import { Pdf, PAGE_W, PAGE_H, hex, wrapText, textWidth } from './pdf'
import { siteConfig } from '@/site.config'
import type { Pathway } from '@/modules/data'

const M = 36
const COL_GAP = 14
const COL_W = (PAGE_W - M * 2 - COL_GAP) / 2
const FLOOR = M + 34 // last usable baseline

const INK = hex('#17242e')
const MUTED = hex('#41525f')
const GO = hex('#13734a')
const STOP = hex('#b3301f')
const PAUSE = hex('#8a6414')
const LINE = hex('#c9d4de')
const CARD_BG = hex('#f7f5f0')
const GO_BG = hex('#eef7f1')
const PAUSE_BG = hex('#fbf3dd')

export function cheatPdfBlob(p: Pathway): Blob {
  const pdf = new Pdf()
  pdf.newPage()

  /* ---- headers ---- */
  const drawMasthead = (): number => {
    let y = PAGE_H - M
    pdf.text(`${siteConfig.name.toUpperCase()}  ·  SAFETY ACADEMY CHEAT SHEET`, M, y - 8, 8, GO, 'F2')
    y -= 26
    for (const ln of wrapText(p.title, 20, true, PAGE_W - M * 2)) { pdf.text(ln, M, y, 20, INK, 'F2'); y -= 24 }
    for (const ln of wrapText(p.cheat.intro, 10.5, false, PAGE_W - M * 2)) { pdf.text(ln, M, y, 10.5, MUTED, 'F1'); y -= 14 }
    y -= 12
    // three-rule band
    let x = M
    const band: [string, ReturnType<typeof hex>][] = [['Don’t give.', STOP], ['Don’t click.', PAUSE], ['Verify.', GO]]
    for (const [label, c] of band) {
      const w = textWidth(label, 11, true) + 24
      pdf.rect(x, y - 18, w, 24, undefined, c, 1.6)
      pdf.text(label, x + 12, y - 10, 11, c, 'F2')
      x += w + 12
    }
    y -= 40
    pdf.line(M, y, PAGE_W - M, y, INK, 2)
    return y - 16
  }
  const drawTopNote = (): number => {
    let y = PAGE_H - M
    pdf.text(`${p.title}  ·  continued`, M, y - 7, 8.5, GO, 'F2')
    pdf.line(M, y - 14, PAGE_W - M, y - 14, INK, 1.4)
    return y - 30
  }

  /* ---- two-column section cards ---- */
  const BODY_SIZE = 9.8
  const BODY_LH = 13
  const ITEM_GAP = 4
  const PAD = 12

  const cardHeight = (items: string[]): number => {
    let h = PAD + 14 + 4 + PAD // top pad + heading + gap + bottom pad
    for (const it of items) h += wrapText(it, BODY_SIZE, false, COL_W - 34).length * BODY_LH + ITEM_GAP
    return h
  }

  const resetColumns = (firstPage: boolean): { ys: [number, number] } => {
    const top = firstPage ? drawMasthead() : drawTopNote()
    return { ys: [top, top] }
  }
  let { ys } = resetColumns(true)
  const colX = [M, M + COL_W + COL_GAP]

  const section = (h: string, items: string[]) => {
    const height = cardHeight(items)
    let c = ys[0] - height >= FLOOR ? 0 : ys[1] - height >= FLOOR ? 1 : -1
    if (c === -1) {
      pdf.newPage()
      ;({ ys } = resetColumns(false))
      c = 0
    }
    const x = colX[c]
    const top = ys[c]
    pdf.rect(x, top - height, COL_W, height, CARD_BG, LINE, 1)
    let y = top - PAD - 8
    pdf.text(h, x + 12, y, 12, STOP, 'F2')
    y -= 10 + 4
    for (const it of items) {
      const lines = wrapText(it, BODY_SIZE, false, COL_W - 34)
      pdf.text('•', x + 12, y - 2, BODY_SIZE + 1, STOP, 'F1')
      lines.forEach((ln, i) => pdf.text(ln, x + 24, y - 2 - i * BODY_LH, BODY_SIZE, INK, 'F1'))
      y -= lines.length * BODY_LH + ITEM_GAP
    }
    ys[c] = top - height - 12
  }

  for (const g of p.cheat.groups) section(g.h, g.items)

  /* ---- full-width boxes ---- */
  const afterColumns = () => Math.min(ys[0], ys[1])
  let y = afterColumns()

  const ensureRoom = (need: number): void => {
    if (y - need >= FLOOR) return
    pdf.newPage()
    y = drawTopNote()
  }

  // module rules
  {
    const RULE_LH = 13.5
    const innerW = PAGE_W - M * 2 - 44
    const body = p.summary.rules.flatMap((r) => wrapText(r, 10.6, false, innerW).length * RULE_LH + 4)
    const need = 12 + 16 + 6 + body.reduce((a, b) => a + b, 0) + 12
    ensureRoom(need)
    pdf.rect(M, y - need, PAGE_W - M * 2, need, GO_BG, LINE, 1)
    let ry = y - 24
    pdf.text(`THIS MODULE IN ${p.summary.rules.length} RULES`, M + 14, ry, 10.5, GO, 'F2')
    ry -= 18
    let i = 0
    for (const r of p.summary.rules) {
      const lines = wrapText(r, 10.6, false, innerW)
      pdf.text(`${i + 1}.`, M + 14, ry, 10.6, GO, 'F2')
      lines.forEach((ln, j) => pdf.text(ln, M + 38, ry - j * RULE_LH, 10.6, INK, 'F1'))
      ry -= lines.length * RULE_LH + 4
      i++
    }
    y = y - need - 16
  }

  // helplines
  {
    const innerW = PAGE_W - M * 2 - 40
    const rows = siteConfig.helplines.map((hlp) => 14 + wrapText(hlp.note, 9.3, false, innerW).length * 11 + 5)
    const need = 12 + 16 + 8 + rows.reduce((a, b) => a + b, 0) + 12
    ensureRoom(need)
    pdf.rect(M, y - need, PAGE_W - M * 2, need, PAUSE_BG, LINE, 1)
    let hy = y - 24
    pdf.text('WHO TO RING', M + 14, hy, 10.5, PAUSE, 'F2')
    hy -= 20
    for (const hlp of siteConfig.helplines) {
      pdf.text(`${hlp.name}${hlp.number ? ':  ' + hlp.number : ''}`, M + 14, hy, 10.6, INK, 'F2')
      hy -= 14
      const nl = wrapText(hlp.note, 9.3, false, innerW)
      nl.forEach((ln, j) => pdf.text(ln, M + 14, hy - j * 11, 9.3, MUTED, 'F1'))
      hy -= nl.length * 11 + 5
    }
    y = y - need - 16
  }

  // closing line
  {
    const close = `All amounts and calls in this sheet are generic advice. ${siteConfig.name} — ${siteConfig.tagline}. Keep it where you can reach it.`
    const lines = wrapText(close, 9, false, PAGE_W - M * 2)
    ensureRoom(lines.length * 12 + 14)
    lines.forEach((ln, i) => pdf.text(ln, M, y - i * 12, 9, MUTED, 'F1'))
    y -= lines.length * 12 + 20
  }

  return pdf.finish()
}
