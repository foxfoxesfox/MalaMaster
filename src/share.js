// The shift as a receipt-style picture for the group chat. Drawn on a canvas, then handed to the phone's
// share sheet, or downloaded where sharing files isn't supported.
const INK = '#26211e'
const DIM = '#6f6762'
const CHILI = '#b3201c'
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace'

export async function shareShift(shift) {
  const W = 1080
  const rows = shift.served.slice(0, 10)
  const H = 880 + rows.length * 56 + (shift.served.length > rows.length ? 56 : 0) // header, bowls, then room for the footer
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const x = c.getContext('2d')
  const day = new Date(`${shift.day}T12:00:00`).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' })

  x.fillStyle = '#b3201c'
  x.fillRect(0, 0, W, H)
  // the paper slip
  const px = 90
  const pw = W - px * 2
  x.fillStyle = '#fbfaf6'
  x.fillRect(px, 60, pw, H - 120)
  const center = (text, y, font, color = INK) => {
    x.font = font
    x.fillStyle = color
    x.textAlign = 'center'
    x.fillText(text, W / 2, y)
  }
  const row = (left, right, y, font = `500 34px ${MONO}`, color = INK) => {
    x.font = font
    x.fillStyle = color
    x.textAlign = 'left'
    x.fillText(left, px + 56, y)
    x.textAlign = 'right'
    x.fillText(right, px + pw - 56, y)
  }
  const rule = (y) => {
    x.strokeStyle = '#8c8480'
    x.setLineDash([10, 8])
    x.lineWidth = 2
    x.beginPath()
    x.moveTo(px + 56, y)
    x.lineTo(px + pw - 56, y)
    x.stroke()
  }

  center('MALAMASTER', 150, `800 56px ${MONO}`)
  center(`DAILY SHIFT · ${day.toUpperCase()}`, 205, `500 32px ${MONO}`, DIM)
  center(String(shift.points), 340, `900 128px "Archivo Variable", system-ui, sans-serif`, CHILI)
  center('POINTS', 390, `600 30px ${MONO}`, DIM)
  rule(430)
  const spotOn = shift.served.filter((s) => s.r.verdict === 'Spot on').length
  row('BOWLS SERVED', String(shift.served.length), 490)
  row('SPOT ON', String(spotOn), 540)
  row('BEST STREAK', String(shift.best), 590)
  rule(630)
  rows.forEach(({ order, r }, i) => row(order.customer, `${r.accuracy}%  +${r.points}`, 690 + i * 56))
  if (shift.served.length > rows.length) row(`+${shift.served.length - rows.length} more`, '', 690 + rows.length * 56, `500 30px ${MONO}`, DIM)
  center('Can you beat it? mala.foxesvx.dev', H - 110, `500 30px ${MONO}`, DIM)

  const blob = await new Promise((res) => c.toBlob(res, 'image/png'))
  const file = new File([blob], `malamaster-${shift.day}.png`, { type: 'image/png' })
  const text = `${shift.points} points on today's MalaMaster shift`
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text })
      return
    } catch (e) {
      if (e.name === 'AbortError') return // the player closed the share sheet
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
