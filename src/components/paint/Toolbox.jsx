// XP Paint's tool box: 16 tools in two columns of 25x25 buttons, with the
// tool-options box underneath.
const Icon = ({ children }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    {children}
  </svg>
)

const TOOL_ICONS = {
  freeselect: (
    <Icon>
      <path d="M3.5 6.5 7 2.5l5.5 2-1 4.5 2 4-6-1.5-4.5 2z" fill="none" stroke="#000" strokeDasharray="1.5 1" />
    </Icon>
  ),
  select: (
    <Icon>
      <rect x="2.5" y="3.5" width="11" height="9" fill="none" stroke="#000" strokeDasharray="1.5 1" />
    </Icon>
  ),
  eraser: (
    <Icon>
      <path d="M2.5 10.5 8.5 4.5l4 4-6 6h-2z" fill="#F7C4CF" stroke="#000" strokeLinejoin="round" />
      <path d="m8.5 4.5 2-2 4 4-2 2" fill="#fff" stroke="#000" strokeLinejoin="round" />
    </Icon>
  ),
  fill: (
    <Icon>
      <path d="m2.5 8.5 5-5 5 5-5 5z" fill="#fff" stroke="#000" strokeLinejoin="round" />
      <path d="M12.5 8.5c1.2 1.4 1.6 2.4 1.6 3.2a1.2 1.2 0 0 1-2.4 0c0-.8.4-1.8.8-3.2" fill="#2E62D9" stroke="#1B3E8F" strokeWidth=".6" />
      <path d="M5 8.5h7" stroke="#000" />
    </Icon>
  ),
  pick: (
    <Icon>
      <path d="m3 13 6.5-6.5 1.5 1.5L4.5 14.5H3z" fill="#fff" stroke="#000" strokeLinejoin="round" />
      <path d="m9 5 2-2c.8-.8 2-.8 2.5 0 .6.6.6 1.7 0 2.4l-2 2z" fill="#444" stroke="#000" strokeLinejoin="round" />
    </Icon>
  ),
  magnify: (
    <Icon>
      <circle cx="6.5" cy="6.5" r="4" fill="#DDEEFF" stroke="#000" />
      <path d="m9.5 9.5 4 4" stroke="#8A5A1A" strokeWidth="2.4" strokeLinecap="round" />
    </Icon>
  ),
  pencil: (
    <Icon>
      <path d="m3 13 1-3.5 7.5-7.5 2.5 2.5L6.5 12z" fill="#F7D34B" stroke="#000" strokeLinejoin="round" />
      <path d="m3 13 1-3.5 2.5 2.5z" fill="#F2D5A8" stroke="#000" strokeLinejoin="round" />
      <path d="m9.5 4 2.5 2.5" stroke="#000" />
    </Icon>
  ),
  brush: (
    <Icon>
      <path d="m7.5 8.5 6-6 1 1-6 6z" fill="#B97A3D" stroke="#000" strokeLinejoin="round" />
      <path d="M7.5 8.5c-2 0-3.5 1-3.8 3-.2 1.3-1 2-2.2 2.2 3 .8 6.2-.2 7-3.2z" fill="#333" stroke="#000" strokeLinejoin="round" />
    </Icon>
  ),
  airbrush: (
    <Icon>
      <path d="M8.5 6.5h5v8h-5z" fill="#9FB7E8" stroke="#000" />
      <path d="M9.5 4.5h3v2h-3z" fill="#555" stroke="#000" />
      <g fill="#000">
        <rect x="2" y="2" width="1" height="1" />
        <rect x="5" y="2" width="1" height="1" />
        <rect x="3" y="4" width="1" height="1" />
        <rect x="6" y="5" width="1" height="1" />
        <rect x="1" y="6" width="1" height="1" />
        <rect x="4" y="7" width="1" height="1" />
      </g>
    </Icon>
  ),
  text: (
    <Icon>
      <path d="M4.5 13 7.4 3h1.2l2.9 10M5.7 9.5h4.6" fill="none" stroke="#000" strokeWidth="1.3" />
    </Icon>
  ),
  line: (
    <Icon>
      <path d="m3 13 10-10" stroke="#000" strokeWidth="1.4" />
    </Icon>
  ),
  curve: (
    <Icon>
      <path d="M2.5 12.5c3-9 7-9 5-3s3 5 6-6" fill="none" stroke="#000" strokeWidth="1.2" />
    </Icon>
  ),
  rectangle: (
    <Icon>
      <rect x="2.5" y="4.5" width="11" height="8" fill="none" stroke="#000" />
    </Icon>
  ),
  polygon: (
    <Icon>
      <path d="M2.5 13.5v-6l4-4h7l-3 5 3 5z" fill="none" stroke="#000" strokeLinejoin="round" />
    </Icon>
  ),
  ellipse: (
    <Icon>
      <ellipse cx="8" cy="8.5" rx="5.5" ry="4" fill="none" stroke="#000" />
    </Icon>
  ),
  rounded: (
    <Icon>
      <rect x="2.5" y="4.5" width="11" height="8" rx="2.5" fill="none" stroke="#000" />
    </Icon>
  )
}

export const TOOLS = [
  { id: 'freeselect', title: 'Free-Form Select' },
  { id: 'select', title: 'Select' },
  { id: 'eraser', title: 'Eraser/Color Eraser' },
  { id: 'fill', title: 'Fill With Color' },
  { id: 'pick', title: 'Pick Color' },
  { id: 'magnify', title: 'Magnifier' },
  { id: 'pencil', title: 'Pencil' },
  { id: 'brush', title: 'Brush' },
  { id: 'airbrush', title: 'Airbrush' },
  { id: 'text', title: 'Text' },
  { id: 'line', title: 'Line' },
  { id: 'curve', title: 'Curve' },
  { id: 'rectangle', title: 'Rectangle' },
  { id: 'polygon', title: 'Polygon' },
  { id: 'ellipse', title: 'Ellipse' },
  { id: 'rounded', title: 'Rounded Rectangle' }
]

// Which sizes the options box offers for each tool.
const OPTIONS = {
  line: [1, 2, 3, 4, 5],
  curve: [1, 2, 3, 4, 5],
  rectangle: [1, 2, 3, 4, 5],
  polygon: [1, 2, 3, 4, 5],
  ellipse: [1, 2, 3, 4, 5],
  rounded: [1, 2, 3, 4, 5],
  brush: [2, 4, 6, 8],
  eraser: [4, 6, 8, 10],
  airbrush: [8, 12, 16]
}

const Toolbox = ({ currentTool, onToolChange, brushSize, onBrushSizeChange }) => {
  const sizes = OPTIONS[currentTool] || []

  return (
    <div className="xp-paint-toolbox">
      <div className="xp-paint-tools">
        {TOOLS.map(tool => (
          <button
            key={tool.id}
            className={`xp-paint-tool${currentTool === tool.id ? ' xp-paint-tool--active' : ''}`}
            onClick={() => {
              onToolChange(tool.id)
              if (OPTIONS[tool.id] && !OPTIONS[tool.id].includes(brushSize)) {
                onBrushSizeChange(OPTIONS[tool.id][0])
              }
            }}
            title={tool.title}
          >
            {TOOL_ICONS[tool.id]}
          </button>
        ))}
      </div>

      {/* Tool options box */}
      <div className="xp-paint-options">
        {sizes.map(size => (
          <button
            key={size}
            className={`xp-paint-option${brushSize === size ? ' xp-paint-option--active' : ''}`}
            onClick={() => onBrushSizeChange(size)}
          >
            {['brush', 'eraser', 'airbrush'].includes(currentTool) ? (
              <span
                style={{
                  width: Math.min(size, 12),
                  height: Math.min(size, 12),
                  borderRadius: currentTool === 'eraser' ? 0 : '50%',
                  background: 'currentColor'
                }}
              />
            ) : (
              <span style={{ width: 28, height: size, background: 'currentColor' }} />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export default Toolbox
