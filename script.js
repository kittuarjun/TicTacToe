/**
 * Tic Tac Toe - Elite Edition Logic
 */

const Game = {
    board: Array(9).fill(null),
    currentPlayer: 'X',
    isPvP: false,
    scores: { X: 0, O: 0 },
    isGameOver: false,

    init() {
        this.cells = document.querySelectorAll('.cell');
        this.statusText = document.getElementById('status-text');
        this.scoreX = document.querySelector('#score-x .value');
        this.scoreO = document.querySelector('#score-o .value');
        this.modal = document.getElementById('win-modal');
        this.winnerText = document.getElementById('winner-text');

        this.bindEvents();
    },

    bindEvents() {
        this.cells.forEach(cell => {
            cell.onclick = () => this.handleCellClick(cell.dataset.index);
        });

        document.getElementById('pvp-btn').onclick = () => this.setMode(true);
        document.getElementById('pvc-btn').onclick = () => this.setMode(false);
        document.getElementById('reset-btn').onclick = () => this.resetMatch();
        document.getElementById('play-again-btn').onclick = () => this.restartGame();
    },

    setMode(pvp) {
        this.isPvP = pvp;
        document.getElementById('pvp-btn').classList.toggle('active', pvp);
        document.getElementById('pvc-btn').classList.toggle('active', !pvp);
        document.querySelector('#score-o .label').textContent = pvp ? 'PLAYER (O)' : 'CPU (O)';
        this.resetMatch();
    },

    handleCellClick(index) {
        if (this.board[index] || this.isGameOver) return;

        this.makeMove(index, 'X');

        if (!this.isGameOver) {
            if (this.isPvP) {
                this.currentPlayer = 'O';
                this.statusText.textContent = "Player O's Turn";
            } else {
                this.statusText.textContent = "CPU is thinking...";
                setTimeout(() => this.makeCPUMove(), 500);
            }
        }
    },

    makeMove(index, player) {
        this.board[index] = player;
        this.cells[index].classList.add(player.toLowerCase());
        
        const win = this.checkWin(this.board, player);
        if (win) {
            this.endGame(player);
        } else if (this.board.every(cell => cell !== null)) {
            this.endGame('Draw');
        }
    },

    makeCPUMove() {
        if (this.isGameOver) return;
        const bestMove = this.minimax(this.board, 'O').index;
        this.makeMove(bestMove, 'O');
        if (!this.isGameOver) this.statusText.textContent = "Your Turn (X)";
    },

    checkWin(board, player) {
        const winPatterns = [
            [0,1,2], [3,4,5], [6,7,8], // Rows
            [0,3,6], [1,4,7], [2,5,8], // Cols
            [0,4,8], [2,4,6]           // Diagonals
        ];
        return winPatterns.find(pattern => 
            pattern.every(index => board[index] === player)
        );
    },

    endGame(winner) {
        this.isGameOver = true;
        if (winner === 'Draw') {
            this.winnerText.textContent = "IT'S A DRAW!";
        } else {
            this.winnerText.textContent = `${winner} WINS!`;
            this.scores[winner]++;
            this.updateScores();
        }
        
        setTimeout(() => {
            this.modal.classList.add('active');
        }, 500);
    },

    updateScores() {
        this.scoreX.textContent = this.scores.X;
        this.scoreO.textContent = this.scores.O;
    },

    restartGame() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X';
        this.isGameOver = false;
        this.cells.forEach(cell => {
            cell.classList.remove('x', 'o');
        });
        this.statusText.textContent = "Your Turn (X)";
        this.modal.classList.remove('active');
    },

    resetMatch() {
        this.scores = { X: 0, O: 0 };
        this.updateScores();
        this.restartGame();
    },

    // Unbeatable AI using Minimax
    minimax(newBoard, player) {
        const availSpots = newBoard.map((v, i) => v === null ? i : null).filter(v => v !== null);

        if (this.checkWin(newBoard, 'X')) return { score: -10 };
        if (this.checkWin(newBoard, 'O')) return { score: 10 };
        if (availSpots.length === 0) return { score: 0 };

        const moves = [];
        for (let i = 0; i < availSpots.length; i++) {
            const move = {};
            move.index = availSpots[i];
            newBoard[availSpots[i]] = player;

            if (player === 'O') {
                const result = this.minimax(newBoard, 'X');
                move.score = result.score;
            } else {
                const result = this.minimax(newBoard, 'O');
                move.score = result.score;
            }

            newBoard[availSpots[i]] = null;
            moves.push(move);
        }

        let bestMove;
        if (player === 'O') {
            let bestScore = -10000;
            for (let i = 0; i < moves.length; i++) {
                if (moves[i].score > bestScore) {
                    bestScore = moves[i].score;
                    bestMove = i;
                }
            }
        } else {
            let bestScore = 10000;
            for (let i = 0; i < moves.length; i++) {
                if (moves[i].score < bestScore) {
                    bestScore = moves[i].score;
                    bestMove = i;
                }
            }
        }
        return moves[bestMove];
    }
};

window.onload = () => Game.init();
