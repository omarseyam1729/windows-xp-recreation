import { useState, useRef } from 'react'
import MenuBar from '../components/MenuBar'
import Toolbox from '../components/paint/Toolbox'
import ColorPalette from '../components/paint/ColorPalette'
import PaintCanvas from '../components/paint/PaintCanvas'

// Paint's default palette, row by row (14 x 2).
const PALETTE = [
  '#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080',
  '#800080', '#808040', '#004040', '#0080FF', '#004080', '#8000FF', '#804000',
  '#FFFFFF', '#C0C0C0', '#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF',
  '#FF00FF', '#FFFF80', '#00FF80', '#80FFFF', '#8080FF', '#FF0080', '#FF8040'
]

const FREEHAND_TOOLS = ['pencil', 'brush', 'eraser']
const SHAPE_TOOLS = ['line', 'rectangle', 'ellipse', 'rounded']
const UNDO_LEVELS = 3

const toHex = (r, g, b) =>
  '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase()

const Paint = ({ onClose }) => {
  const canvasComponentRef = useRef(null)
  // The stroke in progress: { tool, color, width, start, last, snapshot }
  const strokeRef = useRef(null)
  const undoStack = useRef([])
  const [currentTool, setCurrentTool] = useState('pencil')
  const [foregroundColor, setForegroundColor] = useState('#000000')
  const [backgroundColor, setBackgroundColor] = useState('#FFFFFF')
  const [brushSize, setBrushSize] = useState(1)
  const [cursorPos, setCursorPos] = useState(null)

  const getCanvas = () => canvasComponentRef.current?.getCanvas()

  const pushUndo = (canvas) => {
    const ctx = canvas.getContext('2d')
    undoStack.current = [
      ...undoStack.current.slice(-(UNDO_LEVELS - 1)),
      ctx.getImageData(0, 0, canvas.width, canvas.height)
    ]
  }

  const handleUndo = () => {
    const canvas = getCanvas()
    const snapshot = undoStack.current.pop()
    if (canvas && snapshot) canvas.getContext('2d').putImageData(snapshot, 0, 0)
  }

  const clearCanvas = () => {
    const canvas = getCanvas()
    if (canvas) pushUndo(canvas)
    canvasComponentRef.current?.clear()
  }

  const handleNew = () => {
    if (confirm('Do you want to save changes to untitled?')) {
      handleSave()
    }
    undoStack.current = []
    canvasComponentRef.current?.clear()
  }

  const handleSave = () => {
    const canvas = getCanvas()
    if (!canvas) return
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `paint-${new Date().toISOString().split('T')[0]}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    })
  }

  const invertColors = () => {
    const canvas = getCanvas()
    if (!canvas) return
    pushUndo(canvas)
    const ctx = canvas.getContext('2d')
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
    for (let i = 0; i < image.data.length; i += 4) {
      image.data[i] = 255 - image.data[i]
      image.data[i + 1] = 255 - image.data[i + 1]
      image.data[i + 2] = 255 - image.data[i + 2]
    }
    ctx.putImageData(image, 0, 0)
  }

  const floodFill = (canvas, startX, startY, fillColor) => {
    const ctx = canvas.getContext('2d')
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data
    const width = canvas.width
    const height = canvas.height

    const startPos = (startY * width + startX) * 4
    const targetColor = {
      r: data[startPos],
      g: data[startPos + 1],
      b: data[startPos + 2],
      a: data[startPos + 3]
    }

    const fillColorRgb = {
      r: parseInt(fillColor.slice(1, 3), 16),
      g: parseInt(fillColor.slice(3, 5), 16),
      b: parseInt(fillColor.slice(5, 7), 16)
    }

    // If clicking on the same color, don't fill
    if (targetColor.r === fillColorRgb.r &&
        targetColor.g === fillColorRgb.g &&
        targetColor.b === fillColorRgb.b) {
      return
    }

    const stack = [[startX, startY]]

    while (stack.length > 0) {
      const [x, y] = stack.pop()
      const pos = (y * width + x) * 4

      if (x < 0 || x >= width || y < 0 || y >= height) continue
      if (data[pos] !== targetColor.r ||
          data[pos + 1] !== targetColor.g ||
          data[pos + 2] !== targetColor.b ||
          data[pos + 3] !== targetColor.a) continue

      data[pos] = fillColorRgb.r
      data[pos + 1] = fillColorRgb.g
      data[pos + 2] = fillColorRgb.b

      stack.push([x + 1, y])
      stack.push([x - 1, y])
      stack.push([x, y + 1])
      stack.push([x, y - 1])
    }

    ctx.putImageData(imageData, 0, 0)
  }

  // Paint draws aliased pixels (GDI style), not anti-aliased strokes: every
  // tool stamps whole pixels along a Bresenham line.
  const stampFor = (ctx, stroke) => {
    ctx.fillStyle = stroke.color
    const size = stroke.width
    if (size <= 1) return (x, y) => ctx.fillRect(x, y, 1, 1)
    if (stroke.tool === 'eraser') {
      const half = Math.floor(size / 2)
      return (x, y) => ctx.fillRect(x - half, y - half, size, size)
    }
    // Round pen: one fillRect per scanline of the disc.
    const r = (size - 1) / 2
    return (x, y) => {
      for (let dy = -Math.floor(r); dy <= Math.ceil(r); dy++) {
        const w = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)))
        ctx.fillRect(x - w, y + dy, w * 2 + 1, 1)
      }
    }
  }

  const plotLine = (from, to, plot) => {
    let x0 = Math.floor(from.x)
    let y0 = Math.floor(from.y)
    const x1 = Math.floor(to.x)
    const y1 = Math.floor(to.y)
    const dx = Math.abs(x1 - x0)
    const dy = -Math.abs(y1 - y0)
    const sx = x0 < x1 ? 1 : -1
    const sy = y0 < y1 ? 1 : -1
    let err = dx + dy
    for (;;) {
      plot(x0, y0)
      if (x0 === x1 && y0 === y1) break
      const e2 = 2 * err
      if (e2 >= dy) { err += dy; x0 += sx }
      if (e2 <= dx) { err += dx; y0 += sy }
    }
  }

  const plotPolyline = (points, plot) => {
    for (let i = 1; i < points.length; i++) plotLine(points[i - 1], points[i], plot)
  }

  // Points around an ellipse (or a corner arc of one), fine enough to join up.
  const arcPoints = (cx, cy, rx, ry, from = 0, to = Math.PI * 2) => {
    const steps = Math.max(8, Math.ceil(Math.max(rx, ry) * Math.abs(to - from)))
    return Array.from({ length: steps + 1 }, (_, i) => {
      const t = from + ((to - from) * i) / steps
      return { x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) }
    })
  }

  const strokeSegment = (ctx, stroke, from, to) => {
    plotLine(from, to, stampFor(ctx, stroke))
  }

  const spray = (ctx, stroke, pos) => {
    const radius = stroke.width / 2
    ctx.fillStyle = stroke.color
    for (let i = 0; i < stroke.width * 2; i++) {
      const angle = Math.random() * 2 * Math.PI
      const r = Math.random() * radius
      ctx.fillRect(Math.round(pos.x + r * Math.cos(angle)), Math.round(pos.y + r * Math.sin(angle)), 1, 1)
    }
  }

  // Shapes are re-drawn over a snapshot on every move, so the preview never
  // leaves trails behind.
  const drawShape = (ctx, stroke, pos) => {
    ctx.putImageData(stroke.snapshot, 0, 0)
    const plot = stampFor(ctx, stroke)
    const { start } = stroke
    const x0 = Math.floor(Math.min(start.x, pos.x))
    const y0 = Math.floor(Math.min(start.y, pos.y))
    const x1 = Math.floor(Math.max(start.x, pos.x))
    const y1 = Math.floor(Math.max(start.y, pos.y))

    if (stroke.tool === 'line') {
      plotLine(start, pos, plot)
    } else if (stroke.tool === 'rectangle') {
      plotPolyline([
        { x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }, { x: x0, y: y0 }
      ], plot)
    } else if (stroke.tool === 'ellipse') {
      const rx = (x1 - x0) / 2
      const ry = (y1 - y0) / 2
      plotPolyline(arcPoints(x0 + rx, y0 + ry, rx, ry), plot)
    } else if (stroke.tool === 'rounded') {
      const r = Math.min(8, (x1 - x0) / 2, (y1 - y0) / 2)
      plotPolyline([
        ...arcPoints(x1 - r, y0 + r, r, r, -Math.PI / 2, 0),
        ...arcPoints(x1 - r, y1 - r, r, r, 0, Math.PI / 2),
        ...arcPoints(x0 + r, y1 - r, r, r, Math.PI / 2, Math.PI),
        ...arcPoints(x0 + r, y0 + r, r, r, Math.PI, Math.PI * 1.5),
        { x: x1 - r, y: y0 }
      ], plot)
    }
  }

  const handleDrawingStart = (pos, canvas, secondary) => {
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const x = Math.floor(pos.x)
    const y = Math.floor(pos.y)
    // Left button paints with the foreground colour, right with the background.
    const color = secondary ? backgroundColor : foregroundColor

    if (currentTool === 'fill') {
      pushUndo(canvas)
      floodFill(canvas, x, y, color)
      return
    }

    if (currentTool === 'pick') {
      const [r, g, b] = ctx.getImageData(x, y, 1, 1).data
      if (secondary) setBackgroundColor(toHex(r, g, b))
      else setForegroundColor(toHex(r, g, b))
      return
    }

    if (![...FREEHAND_TOOLS, ...SHAPE_TOOLS, 'airbrush'].includes(currentTool)) return

    pushUndo(canvas)
    const stroke = {
      tool: currentTool,
      // The eraser paints with the background colour.
      color: currentTool === 'eraser' ? (secondary ? foregroundColor : backgroundColor) : color,
      width: currentTool === 'pencil' ? 1 : brushSize,
      start: pos,
      last: pos,
      snapshot: SHAPE_TOOLS.includes(currentTool)
        ? ctx.getImageData(0, 0, canvas.width, canvas.height)
        : null
    }
    strokeRef.current = stroke

    // A click without moving still leaves a mark.
    if (FREEHAND_TOOLS.includes(currentTool)) strokeSegment(ctx, stroke, pos, pos)
    if (currentTool === 'airbrush') spray(ctx, stroke, pos)
  }

  const handleDrawing = (pos, canvas) => {
    if (!canvas) return
    setCursorPos({ x: Math.max(0, Math.floor(pos.x)), y: Math.max(0, Math.floor(pos.y)) })
    const stroke = strokeRef.current
    if (!stroke) return

    const ctx = canvas.getContext('2d')
    if (SHAPE_TOOLS.includes(stroke.tool)) {
      drawShape(ctx, stroke, pos)
    } else if (stroke.tool === 'airbrush') {
      spray(ctx, stroke, pos)
    } else {
      strokeSegment(ctx, stroke, stroke.last, pos)
    }
    stroke.last = pos
  }

  const handleDrawingEnd = () => {
    strokeRef.current = null
  }

  const menus = [
    {
      label: 'File',
      items: [
        { label: 'New', shortcut: 'Ctrl+N', onClick: handleNew },
        { label: 'Open...', shortcut: 'Ctrl+O', disabled: true },
        { label: 'Save', shortcut: 'Ctrl+S', onClick: handleSave },
        { label: 'Save As...', onClick: handleSave },
        'separator',
        { label: 'From Scanner or Camera...', disabled: true },
        'separator',
        { label: 'Print Preview', disabled: true },
        { label: 'Page Setup...', disabled: true },
        { label: 'Print...', shortcut: 'Ctrl+P', disabled: true },
        'separator',
        { label: 'Send...', disabled: true },
        'separator',
        { label: 'Set As Background (Tiled)', disabled: true },
        { label: 'Set As Background (Centered)', disabled: true },
        'separator',
        { label: 'Exit', shortcut: 'Alt+F4', onClick: onClose }
      ]
    },
    {
      label: 'Edit',
      items: [
        { label: 'Undo', shortcut: 'Ctrl+Z', onClick: handleUndo },
        { label: 'Repeat', shortcut: 'F4', disabled: true },
        'separator',
        { label: 'Cut', shortcut: 'Ctrl+X', disabled: true },
        { label: 'Copy', shortcut: 'Ctrl+C', disabled: true },
        { label: 'Paste', shortcut: 'Ctrl+V', disabled: true },
        { label: 'Clear Selection', shortcut: 'Del', disabled: true },
        { label: 'Select All', shortcut: 'Ctrl+A', disabled: true },
        'separator',
        { label: 'Copy To...', disabled: true },
        { label: 'Paste From...', disabled: true }
      ]
    },
    {
      label: 'View',
      items: [
        { label: 'Tool Box', shortcut: 'Ctrl+T', checked: true },
        { label: 'Color Box', shortcut: 'Ctrl+L', checked: true },
        { label: 'Status Bar', checked: true },
        { label: 'Text Toolbar', disabled: true },
        'separator',
        { label: 'Zoom', submenu: [
          { label: 'Normal Size', shortcut: 'Ctrl+PgUp', checked: true },
          { label: 'Large Size', shortcut: 'Ctrl+PgDn' },
          { label: 'Custom...' }
        ] },
        { label: 'View Bitmap', shortcut: 'Ctrl+F' }
      ]
    },
    {
      label: 'Image',
      items: [
        { label: 'Flip/Rotate...', shortcut: 'Ctrl+R', disabled: true },
        { label: 'Stretch/Skew...', shortcut: 'Ctrl+W', disabled: true },
        { label: 'Invert Colors', shortcut: 'Ctrl+I', onClick: invertColors },
        { label: 'Attributes...', shortcut: 'Ctrl+E', disabled: true },
        { label: 'Clear Image', shortcut: 'Ctrl+Shft+N', onClick: clearCanvas },
        { label: 'Draw Opaque', checked: true }
      ]
    },
    {
      label: 'Colors',
      items: [
        { label: 'Edit Colors...', disabled: true }
      ]
    },
    {
      label: 'Help',
      items: [
        { label: 'Help Topics', disabled: true },
        'separator',
        { label: 'About Paint', onClick: () => alert('Paint\nMicrosoft Windows\nVersion 5.1 (Build 2600.xpsp_sp2_rtm.040803-2158 : Service Pack 2)') }
      ]
    }
  ]

  return (
    <div className="xp-paint">
      <MenuBar menus={menus} />
      <div className="xp-paint-main">
        <Toolbox
          currentTool={currentTool}
          onToolChange={setCurrentTool}
          brushSize={brushSize}
          onBrushSizeChange={setBrushSize}
        />
        <PaintCanvas
          ref={canvasComponentRef}
          backgroundColor={backgroundColor}
          onDrawingStart={handleDrawingStart}
          onDrawing={handleDrawing}
          onDrawingEnd={handleDrawingEnd}
        />
      </div>
      <ColorPalette
        colors={PALETTE}
        foregroundColor={foregroundColor}
        backgroundColor={backgroundColor}
        onForegroundColorChange={setForegroundColor}
        onBackgroundColorChange={setBackgroundColor}
      />
      <div className="xp-statusbar">
        <div className="xp-statusbar-field">For Help, click Help Topics on the Help Menu.</div>
        <div className="xp-statusbar-field" style={{ width: 110 }}>
          {cursorPos ? `${cursorPos.x},${cursorPos.y}` : ''}
        </div>
        <div className="xp-statusbar-field" style={{ width: 110 }} />
      </div>
    </div>
  )
}

export default Paint
