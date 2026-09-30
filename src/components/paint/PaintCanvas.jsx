import { useRef, useLayoutEffect, useImperativeHandle, forwardRef, useState } from 'react'

// The image sits at the top-left of the grey workspace with three resize
// handles (right, bottom, corner), like XP Paint. Its size is fixed when
// Paint opens — resizing the window doesn't resize the picture.
const PaintCanvas = forwardRef(({
  backgroundColor,
  cursor = 'crosshair',
  onDrawingStart,
  onDrawing,
  onDrawingEnd
}, ref) => {
  const canvasRef = useRef(null)
  const workspaceRef = useRef(null)
  const [size, setSize] = useState(null)

  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current,
    clear: () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = backgroundColor || '#FFFFFF'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
  }))

  // Pick a starting size that fits the workspace.
  useLayoutEffect(() => {
    const workspace = workspaceRef.current
    if (!workspace) return
    setSize({
      width: Math.max(200, Math.min(800, workspace.clientWidth - 24)),
      height: Math.max(150, Math.min(600, workspace.clientHeight - 24))
    })
  }, [])

  // Fill the fresh image with white once it has a size.
  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !size) return
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [size])

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    }
  }

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.button !== 2) return
    e.currentTarget.setPointerCapture(e.pointerId)
    onDrawingStart(getPos(e), canvasRef.current, e.button === 2)
  }

  const handlePointerMove = (e) => {
    onDrawing(getPos(e), canvasRef.current)
  }

  const handlePointerUp = () => {
    onDrawingEnd(canvasRef.current)
  }

  return (
    <div ref={workspaceRef} className="xp-paint-workspace">
      {size && (
        <div className="xp-paint-image" style={{ width: size.width, height: size.height }}>
          <canvas
            ref={canvasRef}
            width={size.width}
            height={size.height}
            style={{ display: 'block', cursor, touchAction: 'none' }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onContextMenu={(e) => e.preventDefault()}
          />
          <span className="xp-paint-handle" style={{ left: '100%', top: '50%' }} />
          <span className="xp-paint-handle" style={{ left: '50%', top: '100%' }} />
          <span className="xp-paint-handle" style={{ left: '100%', top: '100%' }} />
        </div>
      )}
    </div>
  )
})

PaintCanvas.displayName = 'PaintCanvas'

export default PaintCanvas
