'use strict'
const $ = id => document.getElementById(id)
const canvas = () => document.createElement('canvas')
const source = canvas()
const sourcePixels = source.getContext('2d', { willReadFrequently: true })
const view = $('image')
const strip = $('strip')
const slider = $('sizes')
const small = [8, 16, 32, 48, 64, 96, 128]
let scene = 'day', mode = 'grid', en = false
let grid, selected, pixels, sizes, uploaded, anchor, timer, importId = 0

const tr = (zh, english) => en ? english : zh
const dictionaries = [...document.querySelectorAll('[data-en]')].map(el => [el, el.textContent])
const pair = (a, b) => a + ' × ' + b
const tag = index => '#' + String(index).padStart(3, '0')

function message(zh, english) {
  clearTimeout(timer)
  $('toast').textContent = tr(zh, english)
  $('toast').hidden = false
  timer = setTimeout(() => { $('toast').hidden = true }, 2600)
}

function labels() {
  for (const [el, zh] of dictionaries) el.textContent = en ? el.dataset.en : zh
  for (const button of document.querySelectorAll('[data-scene]')) {
    button.setAttribute('aria-label', button.textContent)
    button.setAttribute('aria-pressed', button.dataset.scene === scene)
  }
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', button.dataset.mode === mode)
  }
  $('prev').setAttribute('aria-label', tr('上一块', 'Previous patch'))
  $('next').setAttribute('aria-label', tr('下一块', 'Next patch'))
  $('geometry').textContent = pair(grid.width, grid.height) + ' px  ·  ' + grid.count + tr(' 个图块', ' patches')
  document.title = 'Patchfield · ' + tr('图像分块实验室', 'Image patch explorer')
}

function paint(target, style) {
  target.width = grid.width
  target.height = grid.height
  const g = target.getContext('2d')
  if (style === 'mean') {
    for (let i = 0; i < grid.count; i++) {
      const cell = grid.at(i)
      const [r, green, b, a] = PatchGrid.average(pixels, cell)
      g.fillStyle = 'rgba(' + [r, green, b, a / 255] + ')'
      g.fillRect(cell.x, cell.y, cell.width, cell.height)
    }
    return
  }
  g.drawImage(source, 0, 0)
  if (style !== 'grid') return
  const step = grid.size
  const thickness = Math.max(1, Math.round(Math.max(grid.width, grid.height) / 1050))
  g.fillStyle = 'rgba(255,255,255,.46)'
  for (let x = step; x < grid.width; x += step) g.fillRect(x, 0, thickness, grid.height)
  for (let y = step; y < grid.height; y += step) g.fillRect(0, y, grid.width, thickness)
}

function tile(target, cell) {
  const g = target.getContext('2d')
  const side = target.width
  const k = side / Math.max(cell.width, cell.height)
  g.fillStyle = '#e9efe9'
  g.fillRect(0, 0, side, side)
  g.imageSmoothingEnabled = scene === 'custom'
  g.drawImage(source, cell.x, cell.y, cell.width, cell.height,
    (side - k * cell.width) / 2, (side - k * cell.height) / 2, k * cell.width, k * cell.height)
}

function sequence() {
  const n = Math.min(grid.count, Math.max(3, Math.floor((strip.clientWidth + 8) / 61)))
  const start = Math.max(0, Math.min(selected.index - Math.floor(n / 2), grid.count - n))
  const items = []
  const active = document.activeElement
  const focusStrip = strip.contains(active)
  for (let i = start; i < start + n; i++) {
    const button = document.createElement('button')
    const picture = canvas()
    picture.width = picture.height = 120
    tile(picture, grid.at(i))
    const label = document.createElement('span')
    label.textContent = tag(i)
    button.append(picture, label)
    button.setAttribute('aria-pressed', i === selected.index)
    button.onclick = () => choose(grid.at(i))
    items.push(button)
  }
  strip.replaceChildren(...items)
  if (focusStrip) items[selected.index - start].focus({ preventScroll: true })
}

function choose(cell, keepAnchor = false) {
  if (!cell) return
  selected = cell
  const { x, y, width, height, row, column, index } = selected
  if (!keepAnchor) anchor = [x + width / 2, y + height / 2]
  const percent = (v, total) => (100 * v / total) + '%'
  Object.assign($('outline').style, {
    left: percent(x, grid.width), top: percent(y, grid.height),
    width: percent(width, grid.width), height: percent(height, grid.height)
  })
  $('outline').hidden = mode === 'source'
  $('index').textContent = tag(index)
  $('fr').textContent = row
  $('fc').textContent = grid.columns
  $('fj').textContent = column
  $('fi').textContent = index
  $('rc').textContent = row + ', ' + column
  $('xy').textContent = x + ', ' + y
  $('dims').textContent = width + '×' + height
  const rgba = PatchGrid.average(pixels, cell)
  const code = '#' + rgba.slice(0, rgba[3] === 255 ? 3 : 4)
    .map(n => n.toString(16).padStart(2,'0')).join('').toUpperCase()
  $('swatch').style.backgroundColor = code
  $('hex').textContent = code
  $('prev').disabled = index === 0
  $('next').disabled = index === grid.count - 1
  view.setAttribute('aria-label', tr('图像网格，第 ', 'Image grid, patch ') + index + tr(' 块', ''))
  tile($('detail'), cell)
  sequence()
}

function resizeGrid() {
  const size = sizes[Number(slider.value)]
  grid = PatchGrid.layout(source.width, source.height, size)
  slider.style.setProperty('--at', (100 * slider.value / slider.max) + '%')
  slider.setAttribute('aria-valuetext', size + ' px')
  for (const k of ['rows','columns','count','size']) $(k).textContent = grid[k]
  labels()
  paint(view, mode)
  choose(grid.hit(...anchor), true)
}

function start(name, reset = false) {
  const useCurrent = !reset && name !== 'custom' && scene !== 'custom' && !!grid
  scene = name
  if (name === 'custom') {
    source.width = uploaded.width
    source.height = uploaded.height
    source.getContext('2d').drawImage(uploaded, 0, 0)
  } else drawCape(source, name === 'night')
  const w = source.width, h = source.height
  const ratio = w / h
  $('surface').style.width = Math.min(100, 100 * ratio / 1.6) + '%'
  $('surface').style.height = Math.min(100, 160 / ratio) + '%'
  view.style.imageRendering = name === 'custom' ? 'auto' : 'pixelated'
  pixels = sourcePixels.getImageData(0, 0, w, h)
  if (!useCurrent) {
    // Bound the amount of grid metadata for large local photographs.
    const factor = w * h > 2400000 ? 4 : w * h > 700000 ? 2 : 1
    sizes = small.map(n => n * factor)
    document.querySelector('.ticks').replaceChildren(...sizes.map(n => {
      const s = document.createElement('span')
      s.textContent = n
      return s
    }))
    slider.value = name === 'custom' ? 3 : 2
    anchor = name === 'custom' ? [w / 2, h / 2] : [367, 78]
    mode = 'grid'
  }
  resizeGrid()
}

function navigate(event) {
  const { row, column, index } = selected
  const options = {
    ArrowLeft: column > 0 ? index - 1 : index,
    ArrowRight: column < grid.columns - 1 ? index + 1 : index,
    ArrowUp: row > 0 ? index - grid.columns : index,
    ArrowDown: row < grid.rows - 1 ? index + grid.columns : index,
    Home: 0, End: grid.count - 1
  }
  if (!Object.hasOwn(options, event.key)) return
  event.preventDefault()
  choose(grid.at(options[event.key]))
}
view.onkeydown = strip.onkeydown = navigate
view.onclick = event => {
  const rect = view.getBoundingClientRect()
  const x = (event.clientX - rect.left) * grid.width / rect.width
  const y = (event.clientY - rect.top) * grid.height / rect.height
  const cell = grid.hit(x, y)
  if (!cell) return
  anchor = [x, y]
  if (mode === 'source') changeMode('grid')
  choose(cell, true)
}
slider.oninput = () => {
  if (mode === 'source') mode = 'grid'
  resizeGrid()
}
$('prev').onclick = () => choose(grid.at(selected.index - 1))
$('next').onclick = () => choose(grid.at(selected.index + 1))
$('reset').onclick = () => start(scene, true)
$('lang').onclick = () => {
  en = !en
  document.documentElement.lang = en ? 'en' : 'zh-CN'
  $('lang').lang = en ? 'zh-CN' : 'en'
  $('lang').textContent = en ? '中文' : 'English'
  labels()
  choose(selected, true)
}

function changeMode(name) {
  mode = name
  labels()
  paint(view, mode)
  $('outline').hidden = mode === 'source'
}
for (const button of document.querySelectorAll('[data-mode]')) {
  button.onclick = () => changeMode(button.dataset.mode)
}
for (const button of document.querySelectorAll('[data-scene]')) {
  button.onclick = () => { importId++; start(button.dataset.scene) }
}

async function readImage(file) {
  if (!file) return
  const id = ++importId
  if (!['image/png','image/jpeg','image/webp'].includes(file.type)) {
    return message('请选择 PNG、JPEG 或 WebP 静态图片', 'Choose a still PNG, JPEG or WebP image')
  }
  if (file.size > 32 * 1024 * 1024) return message('文件请控制在 32 MB 以内', 'Choose a file up to 32 MB')
  try {
    const bitmap = await createImageBitmap(file)
    if (id !== importId) return bitmap.close()
    if (Math.max(bitmap.width, bitmap.height) > 8192 || bitmap.width * bitmap.height > 16000000) {
      bitmap.close()
      return message('请使用不超过 1600 万像素且单边不超过 8192 像素的图片', 'Limit the image to 16 MP and 8192 pixels per side')
    }
    uploaded?.close()
    uploaded = bitmap
    $('custom').hidden = false
    start('custom', true)
  } catch {
    message('无法读取这张图片，请换一张试试', 'Unable to read this image. Please try another.')
  }
}
$('open').onclick = () => $('picker').click()
$('picker').onchange = event => {
  const file = event.target.files[0]
  event.target.value = ''
  readImage(file)
}
window.ondragover = event => {
  event.preventDefault()
  if (event.dataTransfer.types.includes('Files')) document.body.classList.add('drag')
}
window.ondragleave = event => { if (!event.relatedTarget) document.body.classList.remove('drag') }
window.ondrop = event => {
  event.preventDefault()
  document.body.classList.remove('drag')
  readImage(event.dataTransfer.files[0])
}

function download(blob, filename) {
  if (!blob) return message('导出失败，请试试较小的图片', 'Export failed. Try a smaller image.')
  const a = document.createElement('a')
  const url = URL.createObjectURL(blob)
  a.href = url
  a.download = 'patchfield-' + filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
$('save').onclick = () => {
  const c = canvas()
  const { x, y, width, height, index } = selected
  const name = grid.size + '-patch-' + index + '.png'
  c.width = width
  c.height = height
  c.getContext('2d').drawImage(source, x, y, width, height, 0, 0, width, height)
  c.toBlob(blob => download(blob, name))
}
$('whole').onclick = () => {
  const c = canvas()
  const name = grid.size + '-grid.png'
  paint(c, 'grid')
  c.toBlob(blob => download(blob, name))
}
$('json').onclick = () => {
  const { width, height, size, columns, rows, count } = grid
  const map = { width, height, size, columns, rows, count,
    patches: Array.from({ length: count }, (_, index) => grid.at(index)) }
  download(new Blob([JSON.stringify(map)], { type: 'application/json' }), size + '-map.json')
}

start('day')
let stripWidth
new ResizeObserver(([entry]) => {
  const next = entry.contentRect.width
  if (next !== stripWidth) {
    stripWidth = next
    sequence()
  }
}).observe(strip)
