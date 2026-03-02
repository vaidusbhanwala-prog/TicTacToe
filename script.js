const WIN_TARGET = 5;
const AUTO_RESET_MS = 1800;

const WIN_COMBOS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let board = Array(9).fill(null);
let current = "X";
let locked = false;
let wins = { X: 0, O: 0 };
let round = 1;

const cells = Array.from(document.querySelectorAll(".cell"));
const statusText = document.getElementById("status-text");
const winsXEl = document.getElementById("wins-x");
const winsOEl = document.getElementById("wins-o");
const scoreXCard = document.getElementById("score-x");
const scoreOCard = document.getElementById("score-o");
const roundLabel = document.getElementById("round-label");
const winLineSVG = document.getElementById("win-line-svg");
const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modal-title");
const modalSub = document.getElementById("modal-sub");
const modalBtn = document.getElementById("modal-btn");
const boardEl = document.getElementById("board");

function getWinCombo(player, boardState) {
  for (const combo of WIN_COMBOS) {
    if (combo.every((i) => boardState[i] === player)) return combo;
  }
  return null;
}

function isBoardFull(boardState) {
  return boardState.every((c) => c !== null);
}

function renderSymbol(cellEl, player) {
  const span = document.createElement("span");
  span.className = "symbol";
  span.textContent = player;
  cellEl.appendChild(span);
  cellEl.classList.add("taken", player === "X" ? "cell-x" : "cell-o");
}

function highlightWinners(combo) {
  combo.forEach((i) => cells[i].classList.add("winner"));
}

function drawWinLine(combo, player) {
  const boardRect = boardEl.getBoundingClientRect();
  const centre = (idx) => {
    const r = cells[idx].getBoundingClientRect();
    return {
      x: r.left + r.width / 2 - boardRect.left,
      y: r.top + r.height / 2 - boardRect.top,
    };
  };
  const from = centre(combo[0]);
  const to = centre(combo[2]);
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", from.x);
  line.setAttribute("y1", from.y);
  line.setAttribute("x2", to.x);
  line.setAttribute("y2", to.y);
  line.setAttribute("stroke", player === "X" ? "#818cf8" : "#fb7185");
  winLineSVG.setAttribute(
    "viewBox",
    `0 0 ${boardRect.width} ${boardRect.height}`,
  );
  winLineSVG.style.cssText = `position:fixed;left:${boardRect.left}px;top:${boardRect.top}px;width:${boardRect.width}px;height:${boardRect.height}px;`;
  winLineSVG.innerHTML = "";
  winLineSVG.appendChild(line);
}

function clearWinLine() {
  winLineSVG.innerHTML = "";
  winLineSVG.removeAttribute("style");
}

function clearCells() {
  cells.forEach((cell) => {
    cell.innerHTML = "";
    cell.className = "cell";
  });
  boardEl.classList.remove("locked");
}

function updateActiveCard() {
  scoreXCard.classList.toggle("active-x", current === "X");
  scoreOCard.classList.toggle("active-o", current === "O");
}

function setStatus(msg) {
  statusText.textContent = msg;
}

function handleCellClick(index) {
  if (locked || board[index] !== null) return;
  board[index] = current;
  renderSymbol(cells[index], current);
  const winCombo = getWinCombo(current, board);
  if (winCombo) {
    endRound("win", winCombo);
    return;
  }
  if (isBoardFull(board)) {
    endRound("draw", null);
    return;
  }
  current = current === "X" ? "O" : "X";
  updateActiveCard();
  setStatus(`Player ${current === "X" ? "1" : "2"}'s turn (${current})`);
}

function endRound(result, combo) {
  locked = true;
  boardEl.classList.add("locked");
  if (result === "win") {
    wins[current]++;
    winsXEl.textContent = wins.X;
    winsOEl.textContent = wins.O;
    highlightWinners(combo);
    drawWinLine(combo, current);
    setStatus(`Player ${current === "X" ? "1" : "2"} wins round ${round}! 🎉`);
    if (wins[current] >= WIN_TARGET) {
      setTimeout(() => showMatchWinner(current), 900);
      return;
    }
  } else {
    setStatus(`Draw! Round ${round} 🤝`);
  }
  setTimeout(startNextRound, AUTO_RESET_MS);
}

function startNextRound() {
  round++;
  roundLabel.textContent = `Round ${round}`;
  board = Array(9).fill(null);
  locked = false;
  clearWinLine();
  clearCells();
  updateActiveCard();
  setStatus(`Player ${current === "X" ? "1" : "2"}'s turn (${current})`);
}

function showMatchWinner(player) {
  modalTitle.textContent = `Player ${player === "X" ? "1" : "2"} wins the Match!`;
  modalSub.textContent = `${WIN_TARGET} rounds won · Total rounds: ${round}`;
  modal.classList.remove("hidden");
}

function resetMatch() {
  wins = { X: 0, O: 0 };
  round = 1;
  current = "X";
  board = Array(9).fill(null);
  locked = false;
  winsXEl.textContent = 0;
  winsOEl.textContent = 0;
  roundLabel.textContent = "Round 1";
  modal.classList.add("hidden");
  clearWinLine();
  clearCells();
  updateActiveCard();
  setStatus("Player 1's turn (X)");
}

cells.forEach((cell, idx) => {
  cell.addEventListener("click", () => handleCellClick(idx));
  cell.addEventListener("keydown", (e) => {
    if (e.code === "Enter" || e.code === "Space") {
      e.preventDefault();
      handleCellClick(idx);
    }
  });
});

modalBtn.addEventListener("click", resetMatch);

updateActiveCard();
setStatus("Player 1's turn (X)");
