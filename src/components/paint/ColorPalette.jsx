// XP Paint's color box: the current foreground/background swatches, then the
// default 28-color palette in two rows. Left-click picks the foreground
// color, right-click the background color (as in Paint).
const ColorPalette = ({ colors, foregroundColor, backgroundColor, onForegroundColorChange, onBackgroundColorChange }) => {
  return (
    <div className="xp-paint-colorbox">
      <div className="xp-paint-current">
        <div className="xp-paint-current-bg" style={{ backgroundColor }} />
        <div className="xp-paint-current-fg" style={{ backgroundColor: foregroundColor }} />
      </div>

      <div className="xp-paint-palette">
        {colors.map((color, index) => (
          <button
            key={index}
            className="xp-paint-swatch"
            style={{ backgroundColor: color }}
            onClick={() => onForegroundColorChange(color)}
            onContextMenu={(e) => {
              e.preventDefault()
              onBackgroundColorChange(color)
            }}
            title={color}
          />
        ))}
      </div>
    </div>
  )
}

export default ColorPalette
