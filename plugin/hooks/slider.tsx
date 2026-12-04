import type { ClientModule } from 'claude-code'

type SliderProps = { value: number; min: number; max: number; step: number; cells: number; rev: string; disabled: boolean; note: string; labels: string[]; lo: string; hi: string }

type SliderState = { drag: number; held: boolean; rev: string }

const KNOB = 2

const Slider: ClientModule<SliderProps, SliderState> = (raw, surface) => {
  const { Box, Text } = surface.elements
  const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d)
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const p = (raw !== null && typeof raw === 'object' ? raw : {}) as Partial<SliderProps>
  const min = num(p.min, 0)
  const max = Math.max(min + 1, num(p.max, min + 1))
  const step = Math.max(1, num(p.step, 1))
  const span = max - min
  const rev = str(p.rev)
  const isOff = p.disabled === true
  const labels = Array.isArray(p.labels) ? p.labels : []
  const cells = Math.max(KNOB + 4, Math.round(surface.columns > 0 ? surface.columns : num(p.cells, 40)))
  const run = cells - KNOB
  const clamp = (v: number) => Math.min(max, Math.max(min, v))
  const snap = (v: number) => clamp(min + Math.round((v - min) / step) * step)
  const st = surface.state
  const isHeld = st !== undefined && st.held === true
  const local = st !== undefined && (isHeld || st.rev === rev) ? num(st.drag, NaN) : NaN
  const hasLocal = Number.isFinite(local)
  const shown = hasLocal ? clamp(local) : clamp(num(p.value, min))
  const valueAt = (x: number) => snap(min + Math.min(1, Math.max(0, (x - KNOB / 2) / run)) * span)
  surface.onPointer(e => {
    if (isOff) return
    if (e.button !== undefined && e.button !== 'left') return
    const x = e.fine?.x ?? e.x + 0.5
    if (e.type === 'down') {
      const v = valueAt(x)
      surface.setState({ drag: v, held: true, rev })
      if (v !== shown) surface.post({ slide: v, held: true })
    } else if (e.type === 'move' && isHeld && e.button === 'left') {
      const v = valueAt(x)
      if (v !== st.drag) {
        surface.setState({ drag: v, held: true, rev })
        surface.post({ slide: v, held: true })
      }
    } else if (e.type === 'up') {
      const v = valueAt(x)
      surface.setState({ drag: v, held: false, rev })
      surface.post({ slide: v })
    }
  })
  surface.onKey(e => {
    if (isOff) return
    const by = e.key === 'left' ? -step : e.key === 'right' ? step : 0
    if (by === 0) return
    const v = snap(shown + by)
    surface.setState({ drag: v, held: false, rev })
    surface.post({ slide: v })
  })
  const at = Math.min(run, Math.max(0, Math.round(((shown - min) / span) * run)))
  const fill = isOff ? 'rgba(128,128,128,0.55)' : '#2a78d6'
  const rest = 'rgba(128,128,128,0.35)'
  const text = hasLocal ? str(labels[Math.round((shown - min) / step)]) || str(p.note) : str(p.note)
  const wide = (t: string) => [...t].reduce((n, ch) => n + ((ch.codePointAt(0) ?? 0) > 0x2e7f ? 2 : 1), 0)
  const hasEnds = text === '' || wide(str(p.lo)) + wide(str(p.hi)) + wide(text) + 2 <= cells
  return (
    <Box flexDirection="column" width={cells}>
      <Box width={cells} height={1} alignItems="center">
        {at > 0 ? <Box width={at} height={0.3} backgroundColor={fill} /> : null}
        <Box width={KNOB} height={1} justifyContent="center" alignItems="center">
          <Text color={fill}>⬤</Text>
        </Box>
        {run - at > 0 ? <Box width={run - at} height={0.3} backgroundColor={rest} /> : null}
      </Box>
      <Box width={cells} height={1} justifyContent={hasEnds ? 'space-between' : 'center'}>
        {hasEnds ? <Text dimColor>{str(p.lo)}</Text> : null}
        {text !== '' ? <Text wrap="truncate">{text}</Text> : null}
        {hasEnds ? <Text dimColor>{str(p.hi)}</Text> : null}
      </Box>
    </Box>
  )
}

export default Slider
