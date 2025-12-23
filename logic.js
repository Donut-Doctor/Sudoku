let board = Array(9).fill().map(() => Array(9).fill(0));
let solution = Array(9).fill().map(() => Array(9).fill(0));
let given = Array(9).fill().map(() => Array(9).fill(false));
let errors = 0;
let startTime = Date.now();
let timer;
let paused = false;
let pausedAt = 0; 

function initGrid() {
  const grid = document.getElementById('grid');
  grid.innerHTML = '';
  for (let i = 0; i < 81; i++) {
    const cell = document.createElement('input');
    cell.className = 'cell';
    cell.type = 'text';
    cell.maxLength = 1;
    cell.dataset.row = Math.floor(i / 9);
    cell.dataset.col = i % 9;
    cell.addEventListener('input', onInput);
    cell.addEventListener('keydown', (e) => {
      if (!'123456789'.includes(e.key) &&
          !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.key)) {
        e.preventDefault();
      }
    });
    cell.addEventListener('focus', () => cell.select());
    grid.appendChild(cell);
  }
  createNumbers();
  updateGrid();
}

function createNumbers() {
  const nums = document.getElementById('numbers');
  nums.innerHTML = '';
  for (let i = 1; i <= 9; i++) {
    const btn = document.createElement('button');
    btn.className = 'num-btn';
    btn.textContent = i;
    btn.onclick = () => fillCell(i);
    nums.appendChild(btn);
  }
}

function updateGrid() {
  document.querySelectorAll('.cell').forEach(cell => {
    const r = +cell.dataset.row, c = +cell.dataset.col;
    cell.value = board[r][c] || '';
    cell.classList.toggle('given', given[r][c]);
    cell.classList.toggle('error', board[r][c] && board[r][c] != solution[r][c]);

    const inRegion = (Math.floor(r / 3) + Math.floor(c / 3)) % 2 === 0;
    cell.classList.toggle('region', inRegion);
  });
  document.getElementById('errors').textContent = errors;
}

function onInput(e) {
  if (paused) {
    e.target.value = board[+e.target.dataset.row][+e.target.dataset.col] || '';
    return;
  }

  const r = +e.target.dataset.row, c = +e.target.dataset.col;
  const val = e.target.value ? +e.target.value : 0;
  if (given[r][c]) {
    e.target.value = board[r][c] || '';
    return;
  }

  if (val && val != solution[r][c]) {
    errors++;
  } else if (board[r][c] && board[r][c] != solution[r][c]) {
    errors--;
  }

  board[r][c] = val;
  updateGrid();
  checkWin();
}

function fillCell(num) {
  const focused = document.querySelector('.cell:focus');
  if (focused && !paused) {
    focused.value = num;
    focused.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

function solveSudoku(b) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (b[r][c] == 0) {
        for (let n = 1; n <= 9; n++) {
          if (isValid(b, r, c, n)) {
            b[r][c] = n;
            if (solveSudoku(b)) return true;
            b[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function isValid(b, r, c, n) {
  for (let i = 0; i < 9; i++) {
    if (b[r][i] == n || b[i][c] == n) return false;
  }
  const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (b[br + i][bc + j] == n) return false;
    }
  }
  return true;
}

function generatePuzzle(difficulty) {
  board = Array(9).fill().map(() => Array(9).fill(0));

  const nums = [1,2,3,4,5,6,7,8,9].sort(() => Math.random() - 0.5);
  for (let c = 0; c < 9; c++) board[0][c] = nums[c];
  solveSudoku(board);
  solution = board.map(row => [...row]);

  const removes = { easy: 40, medium: 50 }[difficulty] || 40;
  let removed = 0;
  while (removed < removes) {
    const r = Math.floor(Math.random() * 9);
    const c = Math.floor(Math.random() * 9);
    if (board[r][c] !== 0) {
      board[r][c] = 0;
      removed++;
    }
  }

  given = board.map(row => row.map(cell => cell != 0));
  errors = 0;

  paused = false;
  pausedAt = 0;
  document.getElementById('pauseBtn').textContent = 'Pause';
  startTime = Date.now();

  document.querySelectorAll('.cell').forEach(c => c.disabled = false);
  updateGrid();
}

function newGame(diff) { generatePuzzle(diff); }

function solve() {
  board = solution.map(row => [...row]);
  updateGrid();
}

function clearErrors() {
  errors = 0;
  updateGrid();
}

function checkWin() {
  const won = board.every((row, r) => row.every((cell, c) => cell == solution[r][c]));
  if (won) alert('Sudoku Complete! Perfect solution!');
}

function updateTimer() {
  if (paused) return;
  const nowElapsed = Math.floor((Date.now() - startTime) / 1000);
  const elapsed = pausedAt + nowElapsed;
  const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
  const secs = (elapsed % 60).toString().padStart(2, '0');
  document.getElementById('timer').textContent = `${mins}:${secs}`;
}

function togglePause() {
  const btn = document.getElementById('pauseBtn');
  if (!paused) {
    const current = document.getElementById('timer').textContent.split(':');
    pausedAt = parseInt(current[0], 10) * 60 + parseInt(current[1], 10);
    paused = true;
    btn.textContent = 'Resume';
    document.querySelectorAll('.cell').forEach(c => c.disabled = true);
  } else {
    paused = false;
    startTime = Date.now();
    btn.textContent = 'Pause';
    document.querySelectorAll('.cell').forEach(c => c.disabled = false);
  }
}

function toggleNumberPad() {
  const pad = document.getElementById('numbers');
  const btn = document.getElementById('togglePadBtn');
  const hidden = pad.classList.toggle('hidden');
  btn.textContent = hidden ? 'Show Pad' : 'Hide Pad';
}

timer = setInterval(updateTimer, 1000);
initGrid();
newGame('easy');

const isMobile = window.innerWidth <= 768;
if (!isMobile) {
  document.getElementById('numbers').classList.add('hidden');
  document.getElementById('togglePadBtn').textContent = 'Show Pad';
}
