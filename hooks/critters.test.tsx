import { expect, mock, test } from 'claude-code/testing'

const PANE = {
  plugin: 'critter-meadow',
  component: 'Pane',
  requestId: 'workshop',
  props: {
    title: 'Claude Workshop',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

test('the workshop opens, a tool call puts Claude to work, and a finished reply counts', async ($, on) => {
  mock.store(on)
  const clock = mock.clock(on, { now: 1_000 })
  let opened = 0
  on('command.register', () => ({ value: { command: 'critters' } }))
  on('session.id', () => ({ value: 'test-session' }))
  on('ui.close', () => ({ value: undefined }))
  on('ui.open', () => {
    opened++
    return { value: { isPlaced: true } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  // While the tool runs, Claude's desk says what it is reading.
  let during = ''
  let isPeeking = true
  on('tool.call', async () => {
    if (!isPeeking) return { result: {} }
    await clock.advance(3_000) // the pane redraws a moment after a change, not at once
    const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
    during = JSON.stringify(await ui.drawn())
    await ui.unmount()
    return { result: {} }
  })

  await $.session.start({ cwd: '/home/me/my-app', surface: 'desktop', isInteractive: true })
  expect(opened).toBe(1)
  await $.tool.call({ tool: 'Read', file_path: '/x/notes.md' })
  expect(during).toContain('reading notes.md')
  expect(during).toContain('my-app')

  // On the desktop: the masthead and one room, drawn as pixel art.
  await clock.advance(3_000)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const tree = JSON.stringify(await ui.drawn())
  expect(tree).toContain('CLAUDE WORKSHOP')
  expect(tree).toContain('crispEdges')
  expect(tree).toContain('thinking…') // back to thinking once the read is done
  await ui.unmount()

  // A burst of tool calls redraws the pane once, not once per call.
  isPeeking = false
  let draws = 0
  const counted = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const before = JSON.stringify(await counted.drawn())
  for (const file of ['a.ts', 'b.ts', 'c.ts', 'd.ts', 'e.ts']) await $.tool.call({ tool: 'Read', file_path: `/x/${file}` })
  if (JSON.stringify(await counted.drawn()) !== before) draws++
  expect(draws).toBe(0) // nothing yet: the redraw waits for the burst to settle
  await clock.advance(3_000)
  // Every read had finished, so Claude is back to thinking: the burst ended where it began and never redrew.
  expect(JSON.stringify(await counted.drawn())).toBe(before)
  await counted.unmount()

  // In the session rail the widget shows the whole workshop, two desks to a floor.
  const rail = await $.ui.mount({ ...PANE, props: { ...PANE.props, placement: 'widget', anchoredEdges: [] }, surface: 'desktop' })
  const railTree = JSON.stringify(await rail.drawn())
  expect(railTree).toContain('thinking…')
  expect(railTree).toContain('viewBox=\\"0 0 236 ') // roomWidth(2) * 2
  expect(railTree).toMatch(/"height":(\d{3})/) // every drawing asks for its full height, not the frame's default 150
  await rail.unmount()

  // Floating in a corner of the chat, it shows the counts alone.
  const corner = await $.ui.mount({ ...PANE, props: { ...PANE.props, placement: 'widget', anchoredEdges: ['bottom', 'right'] }, surface: 'desktop' })
  const cornerTree = JSON.stringify(await corner.drawn())
  expect(cornerTree).toContain('CLAUDE WORKSHOP')
  expect(cornerTree).not.toContain('thinking…')
  await corner.unmount()
})
