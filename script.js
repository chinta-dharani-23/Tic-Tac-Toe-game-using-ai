const cells = [...document.querySelectorAll(".cell")];
const statusText = document.getElementById("status");
const newRoundButton = document.getElementById("newRound");
const resetScoresButton = document.getElementById("resetScores");
const pvpModeButton = document.getElementById("pvpMode");
const cpuModeButton = document.getElementById("cpuMode");
const xScoreEl = document.getElementById("xScore");
const oScoreEl = document.getElementById("oScore");
const drawScoreEl = document.getElementById("drawScore");
const oLabel = document.getElementById("oLabel");

const wins = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

let board = Array(9).fill("");
let currentPlayer = "X";
let gameOver = false;
let mode = "pvp";
let scores = {
  X: 0,
  O: 0,
  draw: 0
};

function handleCellClick(event) {
  const index = Number(event.currentTarget.dataset.index);
  if (gameOver || board[index]) return;

  playMove(index, currentPlayer);

  if (!gameOver && mode === "cpu" && currentPlayer === "O") {
    statusText.textContent = "Computer is thinking...";
    setTimeout(() => playMove(getComputerMove(), "O"), 320);
  }
}

function playMove(index, player) {
  board[index] = player;
  renderBoard();

  const result = getResult();
  if (result) {
    finishRound(result);
    return;
  }

  currentPlayer = player === "X" ? "O" : "X";
  updateStatus();
}

function getResult() {
  for (const line of wins) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }

  if (board.every(Boolean)) {
    return { winner: "draw", line: [] };
  }

  return null;
}

function finishRound(result) {
  gameOver = true;

  if (result.winner === "draw") {
    scores.draw += 1;
    statusText.textContent = "Round draw";
  } else {
    scores[result.winner] += 1;
    result.line.forEach((index) => cells[index].classList.add("win"));
    statusText.textContent = `${getPlayerName(result.winner)} wins`;
  }

  cells.forEach((cell) => {
    cell.disabled = true;
  });
  renderScores();
}

function getComputerMove() {
  const available = board
    .map((value, index) => (value ? null : index))
    .filter((index) => index !== null);

  return findSmartMove("O")
    ?? findSmartMove("X")
    ?? (board[4] ? null : 4)
    ?? pickCorner(available)
    ?? available[0];
}

function findSmartMove(player) {
  for (const line of wins) {
    const values = line.map((index) => board[index]);
    const playerCount = values.filter((value) => value === player).length;
    const emptyIndex = line[values.findIndex((value) => value === "")];

    if (playerCount === 2 && emptyIndex !== undefined) {
      return emptyIndex;
    }
  }

  return null;
}

function pickCorner(available) {
  return [0, 2, 6, 8].find((index) => available.includes(index)) ?? null;
}

function renderBoard() {
  cells.forEach((cell, index) => {
    cell.textContent = board[index];
    cell.classList.toggle("x", board[index] === "X");
    cell.classList.toggle("o", board[index] === "O");
    cell.disabled = Boolean(board[index]) || gameOver;
  });
}

function renderScores() {
  xScoreEl.textContent = scores.X;
  oScoreEl.textContent = scores.O;
  drawScoreEl.textContent = scores.draw;
}

function updateStatus() {
  statusText.textContent = `${getPlayerName(currentPlayer)}'s turn`;
}

function getPlayerName(player) {
  if (mode === "cpu" && player === "O") return "Computer";
  return `Player ${player}`;
}

function startRound() {
  board = Array(9).fill("");
  currentPlayer = "X";
  gameOver = false;
  cells.forEach((cell) => {
    cell.classList.remove("win", "x", "o");
    cell.disabled = false;
  });
  renderBoard();
  updateStatus();
}

function setMode(nextMode) {
  mode = nextMode;
  pvpModeButton.classList.toggle("active", mode === "pvp");
  cpuModeButton.classList.toggle("active", mode === "cpu");
  oLabel.textContent = mode === "cpu" ? "Computer" : "Player O";
  startRound();
}

function resetScores() {
  scores = { X: 0, O: 0, draw: 0 };
  renderScores();
  startRound();
}

cells.forEach((cell) => {
  cell.addEventListener("click", handleCellClick);
});

newRoundButton.addEventListener("click", startRound);
resetScoresButton.addEventListener("click", resetScores);
pvpModeButton.addEventListener("click", () => setMode("pvp"));
cpuModeButton.addEventListener("click", () => setMode("cpu"));

renderScores();
startRound();
