import { ref, reactive, onUnmounted } from 'vue'

const COLS = 10
const ROWS = 20
const CELL = 30

const COLORS = {
  I: '#00ffff',
  O: '#ffff00',
  T: '#ff00ff',
  S: '#39ff14',
  Z: '#ff3333',
  J: '#4488ff',
  L: '#ff8800',
}

const SHAPES = {
  I: [[1, 1, 1, 1]],
  O: [[1, 1], [1, 1]],
  T: [[0, 1, 0], [1, 1, 1]],
  S: [[0, 1, 1], [1, 1, 0]],
  Z: [[1, 1, 0], [0, 1, 1]],
  J: [[1, 0, 0], [1, 1, 1]],
  L: [[0, 0, 1], [1, 1, 1]],
}

const SCORE_TABLE = { 1: 100, 2: 300, 3: 500, 4: 800 }
const TYPES = Object.keys(SHAPES)

function makeBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null))
}

function rotateCW(shape) {
  const rows = shape.length
  const cols = shape[0].length
  return Array.from({ length: cols }, (_, c) =>
    Array.from({ length: rows }, (_, r) => shape[rows - 1 - r][c])
  )
}

function randomType() {
  return TYPES[Math.floor(Math.random() * TYPES.length)]
}

function dropSpeed(level) {
  return Math.max(80, 800 - (level - 1) * 70)
}

export function useTetris(canvasRef, nextCanvasRef) {
  const score = ref(0)
  const level = ref(1)
  const lines = ref(0)
  const gameOver = ref(false)
  const running = ref(false)
  const paused = ref(false)

  let board = makeBoard()
  let current = null
  let next = null
  let animFrame = null
  let lastDrop = 0

  function spawnPiece(type) {
    const shape = SHAPES[type]
    return {
      type,
      shape,
      color: COLORS[type],
      x: Math.floor((COLS - shape[0].length) / 2),
      y: 0,
    }
  }

  function isValid(shape, x, y) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue
        const nx = x + c
        const ny = y + r
        if (nx < 0 || nx >= COLS || ny >= ROWS) return false
        if (ny >= 0 && board[ny][nx]) return false
      }
    }
    return true
  }

  function lockPiece() {
    const { shape, color, x, y } = current
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c] && y + r >= 0) {
          board[y + r][x + c] = color
        }
      }
    }
    clearLines()
  }

  function clearLines() {
    let cleared = 0
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r].every(cell => cell !== null)) {
        board.splice(r, 1)
        board.unshift(Array(COLS).fill(null))
        cleared++
        r++ // recheck same row index
      }
    }
    if (cleared > 0) {
      score.value += (SCORE_TABLE[cleared] || 0) * level.value
      lines.value += cleared
      level.value = Math.floor(lines.value / 10) + 1
    }
  }

  function tryMove(dx, dy) {
    const { shape, x, y } = current
    if (isValid(shape, x + dx, y + dy)) {
      current.x += dx
      current.y += dy
      return true
    }
    return false
  }

  function tryRotate() {
    const rotated = rotateCW(current.shape)
    // wall kick: try center, then ±1, ±2
    for (const kick of [0, 1, -1, 2, -2]) {
      if (isValid(rotated, current.x + kick, current.y)) {
        current.shape = rotated
        current.x += kick
        return
      }
    }
  }

  function hardDrop() {
    let dropped = 0
    while (tryMove(0, 1)) dropped++
    score.value += dropped * 2
    advance()
  }

  function advance() {
    lockPiece()
    current = next
    next = spawnPiece(randomType())
    if (!isValid(current.shape, current.x, current.y)) {
      triggerGameOver()
    }
  }

  function triggerGameOver() {
    gameOver.value = true
    running.value = false
    cancelAnimationFrame(animFrame)
    drawGameOver()
  }

  // --- Rendering ---

  function getCtx() {
    return canvasRef.value?.getContext('2d')
  }

  function getNextCtx() {
    return nextCanvasRef.value?.getContext('2d')
  }

  function drawCell(ctx, x, y, color, size = CELL) {
    ctx.shadowBlur = 12
    ctx.shadowColor = color
    ctx.fillStyle = color
    ctx.fillRect(x * size + 1, y * size + 1, size - 2, size - 2)

    // inner highlight
    ctx.shadowBlur = 0
    ctx.fillStyle = 'rgba(255,255,255,0.15)'
    ctx.fillRect(x * size + 2, y * size + 2, size - 4, 4)
    ctx.fillRect(x * size + 2, y * size + 2, 4, size - 4)
  }

  function drawBoard() {
    const ctx = getCtx()
    if (!ctx) return

    const w = COLS * CELL
    const h = ROWS * CELL

    // Background
    ctx.shadowBlur = 0
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, w, h)

    // Grid lines
    ctx.strokeStyle = '#1a1a2e'
    ctx.lineWidth = 0.5
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath()
      ctx.moveTo(c * CELL, 0)
      ctx.lineTo(c * CELL, h)
      ctx.stroke()
    }
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath()
      ctx.moveTo(0, r * CELL)
      ctx.lineTo(w, r * CELL)
      ctx.stroke()
    }

    // Locked cells
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (board[r][c]) drawCell(ctx, c, r, board[r][c])
      }
    }

    // Ghost piece
    if (current && running.value && !paused.value) {
      let ghostY = current.y
      while (isValid(current.shape, current.x, ghostY + 1)) ghostY++
      if (ghostY !== current.y) {
        ctx.shadowBlur = 0
        ctx.globalAlpha = 0.2
        for (let r = 0; r < current.shape.length; r++) {
          for (let c = 0; c < current.shape[r].length; c++) {
            if (current.shape[r][c]) {
              ctx.fillStyle = current.color
              ctx.fillRect(
                (current.x + c) * CELL + 1,
                (ghostY + r) * CELL + 1,
                CELL - 2, CELL - 2
              )
            }
          }
        }
        ctx.globalAlpha = 1
      }
    }

    // Current piece
    if (current && running.value && !paused.value) {
      for (let r = 0; r < current.shape.length; r++) {
        for (let c = 0; c < current.shape[r].length; c++) {
          if (current.shape[r][c]) {
            drawCell(ctx, current.x + c, current.y + r, current.color)
          }
        }
      }
    }

    // Paused overlay
    if (paused.value) {
      ctx.shadowBlur = 0
      ctx.fillStyle = 'rgba(0,0,0,0.6)'
      ctx.fillRect(0, 0, w, h)
      ctx.shadowBlur = 20
      ctx.shadowColor = '#00ffff'
      ctx.fillStyle = '#00ffff'
      ctx.font = '20px "Press Start 2P"'
      ctx.textAlign = 'center'
      ctx.fillText('PAUSED', w / 2, h / 2)
      ctx.font = '10px "Press Start 2P"'
      ctx.fillText('PRESS P TO CONTINUE', w / 2, h / 2 + 40)
      ctx.shadowBlur = 0
    }
  }

  function drawNextPiece() {
    const ctx = getNextCtx()
    if (!ctx || !next) return
    const size = 24
    const pw = nextCanvasRef.value.width
    const ph = nextCanvasRef.value.height

    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, pw, ph)

    const cols = next.shape[0].length
    const rows = next.shape.length
    const offsetX = Math.floor((pw / size - cols) / 2)
    const offsetY = Math.floor((ph / size - rows) / 2)

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (next.shape[r][c]) {
          ctx.shadowBlur = 10
          ctx.shadowColor = next.color
          ctx.fillStyle = next.color
          ctx.fillRect((offsetX + c) * size + 1, (offsetY + r) * size + 1, size - 2, size - 2)
        }
      }
    }
  }

  function drawGameOver() {
    const ctx = getCtx()
    if (!ctx) return
    const w = COLS * CELL
    const h = ROWS * CELL

    ctx.fillStyle = 'rgba(0,0,0,0.75)'
    ctx.fillRect(0, 0, w, h)

    ctx.shadowBlur = 30
    ctx.shadowColor = '#ff00ff'
    ctx.fillStyle = '#ff00ff'
    ctx.font = '18px "Press Start 2P"'
    ctx.textAlign = 'center'
    ctx.fillText('GAME OVER', w / 2, h / 2 - 30)

    ctx.shadowColor = '#ffff00'
    ctx.fillStyle = '#ffff00'
    ctx.font = '10px "Press Start 2P"'
    ctx.fillText(`SCORE: ${score.value}`, w / 2, h / 2 + 10)
    ctx.fillText('PRESS R TO RESTART', w / 2, h / 2 + 50)
    ctx.shadowBlur = 0
  }

  // --- Game Loop ---

  function gameLoop(timestamp) {
    if (!running.value) return
    if (!paused.value && timestamp - lastDrop > dropSpeed(level.value)) {
      if (!tryMove(0, 1)) advance()
      lastDrop = timestamp
    }
    drawBoard()
    drawNextPiece()
    animFrame = requestAnimationFrame(gameLoop)
  }

  // --- Controls ---

  function onKeyDown(e) {
    if (gameOver.value) {
      if (e.key === 'r' || e.key === 'R') reset()
      return
    }
    if (!running.value) return
    switch (e.key) {
      case 'ArrowLeft':  e.preventDefault(); tryMove(-1, 0); break
      case 'ArrowRight': e.preventDefault(); tryMove(1, 0);  break
      case 'ArrowDown':  e.preventDefault(); if (!tryMove(0, 1)) advance(); break
      case 'ArrowUp':    e.preventDefault(); tryRotate();    break
      case ' ':          e.preventDefault(); hardDrop();     break
      case 'p': case 'P': togglePause();                     break
    }
    if (!paused.value) { drawBoard(); drawNextPiece() }
  }

  window.addEventListener('keydown', onKeyDown)
  onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown)
    cancelAnimationFrame(animFrame)
  })

  // --- Public API ---

  function start() {
    board = makeBoard()
    score.value = 0
    level.value = 1
    lines.value = 0
    gameOver.value = false
    paused.value = false
    current = spawnPiece(randomType())
    next = spawnPiece(randomType())
    running.value = true
    lastDrop = 0
    animFrame = requestAnimationFrame(gameLoop)
  }

  function reset() {
    cancelAnimationFrame(animFrame)
    start()
  }

  function togglePause() {
    if (!running.value || gameOver.value) return
    paused.value = !paused.value
    if (!paused.value) {
      lastDrop = performance.now()
      animFrame = requestAnimationFrame(gameLoop)
    }
  }

  return { score, level, lines, gameOver, running, paused, start, reset, togglePause }
}
