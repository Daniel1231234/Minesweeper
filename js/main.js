'use strict';

const MINE = '💣';
const FLAG = '🚩';

var gLives;
var gBoard;
var gInterval;

var gLevel = { size: 4, mines: 2 };

var gGame = {
  isOn: false,
  isOver: false,
  shownCount: 0,
  markedCount: 0,
  secsPassed: 0,
};

// ── Init ──────────────────────────────────────────────────────────────────────

function init() {
  clearInterval(gInterval);
  gGame = { isOn: false, isOver: false, shownCount: 0, markedCount: 0, secsPassed: 0 };
  gLives = 3;
  gBoard = buildBoard(gLevel.size);
  renderBoard();
  renderEmoji('😎');
  renderLives();
  renderTimer(0);
}

// ── Board ─────────────────────────────────────────────────────────────────────

function buildBoard(size) {
  var board = createMat(size);
  for (var i = 0; i < size; i++) {
    for (var j = 0; j < size; j++) {
      board[i][j] = {
        isShown: false,
        isMine: false,
        isMarked: false,
        minesAroundCount: 0,
      };
    }
  }
  return board;
}

function renderBoard() {
  var rows = '';
  for (var i = 0; i < gBoard.length; i++) {
    rows += '<tr>';
    for (var j = 0; j < gBoard[i].length; j++) {
      rows += `<td class="cell hidden" data-i="${i}" data-j="${j}"
        onclick="cellClicked(this,${i},${j})"
        oncontextmenu="cellMarked(this,event,${i},${j})"></td>`;
    }
    rows += '</tr>';
  }
  document.querySelector('.board').innerHTML = rows;
}

// ── Mine placement ────────────────────────────────────────────────────────────

function placeMines(safeI, safeJ) {
  var placed = 0;
  while (placed < gLevel.mines) {
    var i = getRandomInt(0, gLevel.size - 1);
    var j = getRandomInt(0, gLevel.size - 1);
    if (i === safeI && j === safeJ) continue;
    if (gBoard[i][j].isMine) continue;
    gBoard[i][j].isMine = true;
    placed++;
  }
}

function countMinesAround(cellI, cellJ) {
  var count = 0;
  for (var i = cellI - 1; i <= cellI + 1; i++) {
    if (i < 0 || i >= gLevel.size) continue;
    for (var j = cellJ - 1; j <= cellJ + 1; j++) {
      if (i === cellI && j === cellJ) continue;
      if (j < 0 || j >= gLevel.size) continue;
      if (gBoard[i][j].isMine) count++;
    }
  }
  return count;
}

// ── Click handlers ────────────────────────────────────────────────────────────

function cellClicked(elCell, i, j) {
  if (gGame.isOver) return;

  var cell = gBoard[i][j];
  if (cell.isShown || cell.isMarked) return;

  if (!gGame.isOn) {
    placeMines(i, j);
    gGame.isOn = true;
    startTimer();
  }

  revealCell(elCell, i, j);

  if (cell.isMine) {
    gLives--;
    renderLives();
    if (gLives === 0) {
      loseGame();
      return;
    }
    renderEmoji('😩');
    setTimeout(function () { renderEmoji('😎'); }, 500);
    return;
  }

  if (cell.minesAroundCount === 0) {
    expandShown(i, j);
  }

  checkWin();
}

function cellMarked(elCell, ev, i, j) {
  ev.preventDefault();
  if (gGame.isOver || !gGame.isOn) return;

  var cell = gBoard[i][j];
  if (cell.isShown) return;

  cell.isMarked = !cell.isMarked;
  elCell.textContent = cell.isMarked ? FLAG : '';
  gGame.markedCount += cell.isMarked ? 1 : -1;

  checkWin();
}

// ── Reveal logic ──────────────────────────────────────────────────────────────

function revealCell(elCell, i, j) {
  var cell = gBoard[i][j];
  cell.isShown = true;
  elCell.classList.replace('hidden', 'shown');

  if (cell.isMine) {
    elCell.textContent = MINE;
    return;
  }

  var count = countMinesAround(i, j);
  cell.minesAroundCount = count;
  gGame.shownCount++;

  if (count > 0) {
    elCell.textContent = count;
    elCell.dataset.num = count;
  } else {
    elCell.textContent = '';
  }
}

function expandShown(i, j) {
  for (var idxI = i - 1; idxI <= i + 1; idxI++) {
    if (idxI < 0 || idxI >= gLevel.size) continue;
    for (var idxJ = j - 1; idxJ <= j + 1; idxJ++) {
      if (idxI === i && idxJ === j) continue;
      if (idxJ < 0 || idxJ >= gLevel.size) continue;

      var neighbor = gBoard[idxI][idxJ];
      if (neighbor.isShown || neighbor.isMarked || neighbor.isMine) continue;

      var elNeighbor = document.querySelector(`[data-i="${idxI}"][data-j="${idxJ}"]`);
      revealCell(elNeighbor, idxI, idxJ);

      if (neighbor.minesAroundCount === 0) {
        expandShown(idxI, idxJ);
      }
    }
  }
}

// ── Win / Lose ────────────────────────────────────────────────────────────────

function checkWin() {
  var totalSafe = gLevel.size * gLevel.size - gLevel.mines;
  if (gGame.shownCount === totalSafe) {
    winGame();
  }
}

function winGame() {
  clearInterval(gInterval);
  gGame.isOver = true;
  renderEmoji('🥇');
}

function loseGame() {
  clearInterval(gInterval);
  gGame.isOver = true;
  renderEmoji('💀');
  for (var i = 0; i < gLevel.size; i++) {
    for (var j = 0; j < gLevel.size; j++) {
      if (!gBoard[i][j].isMine) continue;
      var elCell = document.querySelector(`[data-i="${i}"][data-j="${j}"]`);
      elCell.textContent = MINE;
      elCell.classList.replace('hidden', 'shown');
    }
  }
}

// ── Controls ──────────────────────────────────────────────────────────────────

function setLevel(size, mines) {
  gLevel = { size: size, mines: mines };
  init();
}

function restartGame() {
  init();
}

// ── Render helpers ────────────────────────────────────────────────────────────

function startTimer() {
  gGame.secsPassed = 0;
  gInterval = setInterval(function () {
    gGame.secsPassed++;
    renderTimer(gGame.secsPassed);
  }, 1000);
}

function renderTimer(secs) {
  document.querySelector('.timer').textContent = 'Time: ' + String(secs).padStart(3, '0');
}

function renderEmoji(value) {
  document.querySelector('.btn-play-again').textContent = value;
}

function renderLives() {
  document.querySelector('.lives').textContent = '❤️'.repeat(gLives);
}
