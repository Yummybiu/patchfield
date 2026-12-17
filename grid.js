/* Integer coordinates, origin at the top left. Right and bottom edges are exclusive. */
const PatchGrid = (() => {
  function layout(width, height, size) {
    if (![width, height, size].every(n => Number.isSafeInteger(n) && n > 0)) {
      throw new RangeError('Expected positive whole pixels')
    }
    const columns = Math.ceil(width / size)
    const rows = Math.ceil(height / size)
    const count = columns * rows

    function at(index) {
      if (!Number.isInteger(index) || index < 0 || index >= count) throw new RangeError('Cell outside grid')
      const row = Math.floor(index / columns)
      const column = index % columns
      const x = column * size
      const y = row * size
      return { index, row, column, x, y, width: Math.min(size, width - x), height: Math.min(size, height - y) }
    }
    function hit(x, y) {
      if (!(x >= 0 && y >= 0 && x < width && y < height)) return null
      return at(Math.floor(y / size) * columns + Math.floor(x / size))
    }
    return { width, height, size, columns, rows, count, at, hit }
  }

  // Mean of the sRGB channels, weighted by opacity so transparent pixels do not darken the preview.
  function average({ data, width }, cell) {
    let red = 0, green = 0, blue = 0, opacity = 0
    for (let y = cell.y; y < cell.y + cell.height; y++) {
      let offset = 4 * (y * width + cell.x)
      for (let x = 0; x < cell.width; x++, offset += 4) {
        const alpha = data[offset + 3]
        opacity += alpha
        red += alpha * data[offset]
        green += alpha * data[offset + 1]
        blue += alpha * data[offset + 2]
      }
    }
    if (!opacity) return [0, 0, 0, 0]
    return [red / opacity, green / opacity, blue / opacity, opacity / (cell.width * cell.height)].map(Math.round)
  }
  return { layout, average }
})()
if (typeof module !== 'undefined') module.exports = PatchGrid
