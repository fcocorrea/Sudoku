class SudokuGenerator {
    generate() {
        this.board = Array(9).fill().map(() => Array(9).fill(0));
        this.fillDiagonal();
        this.fillRemaining(0, 3);
        return this.board.map(row => [...row]);
    }

    fillDiagonal() {
        for (let i = 0; i < 9; i = i + 3) {
            this.fillBox(i, i);
        }
    }

    unUsedInBox(rowStart, colStart, num) {
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (this.board[rowStart + i][colStart + j] === num) return false;
            }
        }
        return true;
    }

    fillBox(rowStart, colStart) {
        let num;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                do {
                    num = Math.floor(Math.random() * 9) + 1;
                } while (!this.unUsedInBox(rowStart, colStart, num));
                this.board[rowStart + i][colStart + j] = num;
            }
        }
    }

    checkIfSafe(i, j, num) {
        return (
            this.unUsedInRow(i, num) &&
            this.unUsedInCol(j, num) &&
            this.unUsedInBox(i - (i % 3), j - (j % 3), num)
        );
    }

    unUsedInRow(i, num) {
        for (let j = 0; j < 9; j++) {
            if (this.board[i][j] === num) return false;
        }
        return true;
    }

    unUsedInCol(j, num) {
        for (let i = 0; i < 9; i++) {
            if (this.board[i][j] === num) return false;
        }
        return true;
    }

    fillRemaining(i, j) {
        if (j >= 9 && i < 8) {
            i = i + 1;
            j = 0;
        }
        if (i >= 9 && j >= 9) return true;
        if (i < 3) {
            if (j < 3) j = 3;
        } else if (i < 6) {
            if (j === Math.floor(i / 3) * 3) j = j + 3;
        } else {
            if (j === 6) {
                i = i + 1;
                j = 0;
                if (i >= 9) return true;
            }
        }

        for (let num = 1; num <= 9; num++) {
            if (this.checkIfSafe(i, j, num)) {
                this.board[i][j] = num;
                if (this.fillRemaining(i, j + 1)) return true;
                this.board[i][j] = 0;
            }
        }
        return false;
    }

    removeDigits(solvedBoard, k) {
        let count = k;
        let puzzle = solvedBoard.map(row => [...row]);
        while (count !== 0) {
            let cellId = Math.floor(Math.random() * 81);
            let i = Math.floor(cellId / 9);
            let j = cellId % 9;
            if (puzzle[i][j] !== 0) {
                count--;
                puzzle[i][j] = 0;
            }
        }
        return puzzle;
    }
}

class SudokuGame {
    constructor() {
        this.boardElement = document.getElementById('sudoku-board');
        this.cells = [];
        this.generator = new SudokuGenerator();
        this.timerInterval = null;
        
        this.initDOM();
        this.bindEvents();
        
        this.state = this.loadState();
        if (!this.state) {
            this.startNewGame('easy');
        } else {
            this.renderBoard();
            this.updateStats();
            this.updateNotesBtn();
            this.updateDifficultyUI();
            this.startTimer();
        }
    }

    getInitialState() {
        return {
            solvedBoard: Array(9).fill().map(() => Array(9).fill(0)),
            puzzleBoard: Array(9).fill().map(() => Array(9).fill(0)),
            initialBoard: Array(9).fill().map(() => Array(9).fill(0)),
            notes: Array(9).fill().map(() => Array(9).fill().map(() => [])),
            difficulty: 'easy',
            timeElapsed: 0,
            mistakes: 0,
            hintsLeft: 3,
            selectedCell: null,
            notesMode: false,
            gameOver: false
        };
    }

    saveState() {
        localStorage.setItem('sudokuState', JSON.stringify(this.state));
    }

    loadState() {
        const saved = localStorage.getItem('sudokuState');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                return null;
            }
        }
        return null;
    }

    initDOM() {
        this.boardElement.innerHTML = '';
        for (let r = 0; r < 9; r++) {
            this.cells[r] = [];
            for (let c = 0; c < 9; c++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.r = r;
                cell.dataset.c = c;
                cell.addEventListener('mousedown', () => this.selectCell(r, c));
                this.boardElement.appendChild(cell);
                this.cells[r][c] = cell;
            }
        }
    }

    bindEvents() {
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.startNewGame(e.target.dataset.diff);
            });
        });

        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.startNewGame(this.state.difficulty);
        });
        
        document.getElementById('play-again-btn').addEventListener('click', () => {
            document.getElementById('victory-modal').classList.add('hidden');
            this.startNewGame(this.state.difficulty);
        });

        document.getElementById('notes-btn').addEventListener('click', () => {
            this.state.notesMode = !this.state.notesMode;
            this.updateNotesBtn();
            this.saveState();
        });

        document.getElementById('hint-btn').addEventListener('click', () => {
            this.useHint();
        });

        document.querySelectorAll('.num-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.inputNumber(parseInt(e.target.dataset.val));
            });
        });

        document.getElementById('erase-btn').addEventListener('click', () => {
            this.inputNumber(0);
        });

        document.addEventListener('keydown', (e) => {
            if (this.state.gameOver) return;
            
            if (e.key >= '1' && e.key <= '9') {
                this.inputNumber(parseInt(e.key));
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                this.inputNumber(0);
            } else if (this.state.selectedCell) {
                let {r, c} = this.state.selectedCell;
                if (e.key === 'ArrowUp') r = Math.max(0, r - 1);
                if (e.key === 'ArrowDown') r = Math.min(8, r + 1);
                if (e.key === 'ArrowLeft') c = Math.max(0, c - 1);
                if (e.key === 'ArrowRight') c = Math.min(8, c + 1);
                if (r !== this.state.selectedCell.r || c !== this.state.selectedCell.c) {
                    this.selectCell(r, c);
                }
            }
        });
    }

    startNewGame(difficulty) {
        this.state = this.getInitialState();
        this.state.difficulty = difficulty;
        
        const solved = this.generator.generate();
        const kMap = { easy: 30, medium: 45, hard: 55 };
        const puzzle = this.generator.removeDigits(solved, kMap[difficulty]);

        this.state.solvedBoard = solved;
        this.state.puzzleBoard = puzzle;
        this.state.initialBoard = puzzle.map(row => [...row]);

        this.updateDifficultyUI();
        this.saveState();
        this.renderBoard();
        this.updateStats();
        this.updateNotesBtn();
        this.startTimer();
    }
    
    updateDifficultyUI() {
        document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
        const activeBtn = document.querySelector(`.diff-btn[data-diff="${this.state.difficulty}"]`);
        if (activeBtn) activeBtn.classList.add('active');
    }

    startTimer() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            if (!this.state.gameOver) {
                this.state.timeElapsed++;
                this.updateTimeDisplay();
                if (this.state.timeElapsed % 5 === 0) this.saveState();
            }
        }, 1000);
    }

    updateTimeDisplay() {
        const mins = Math.floor(this.state.timeElapsed / 60).toString().padStart(2, '0');
        const secs = (this.state.timeElapsed % 60).toString().padStart(2, '0');
        document.getElementById('timer').textContent = `${mins}:${secs}`;
    }

    updateStats() {
        document.getElementById('mistake-count').textContent = this.state.mistakes;
        document.getElementById('hint-count').textContent = this.state.hintsLeft;
        this.updateTimeDisplay();
    }

    updateNotesBtn() {
        const btn = document.getElementById('notes-btn');
        const status = document.getElementById('notes-status');
        if (this.state.notesMode) {
            btn.classList.add('active');
            status.textContent = 'ON';
        } else {
            btn.classList.remove('active');
            status.textContent = 'OFF';
        }
    }

    selectCell(r, c) {
        if (this.state.gameOver) return;
        this.state.selectedCell = {r, c};
        this.renderBoard();
        this.saveState();
    }

    inputNumber(num) {
        if (this.state.gameOver || !this.state.selectedCell) return;
        
        const {r, c} = this.state.selectedCell;
        
        if (this.state.initialBoard[r][c] !== 0) return;

        if (num === 0) {
            this.state.puzzleBoard[r][c] = 0;
            this.state.notes[r][c] = [];
        } else if (this.state.notesMode) {
            if (this.state.puzzleBoard[r][c] === 0) {
                const notes = this.state.notes[r][c];
                const index = notes.indexOf(num);
                if (index > -1) {
                    notes.splice(index, 1);
                } else {
                    notes.push(num);
                    notes.sort((a, b) => a - b);
                }
            }
        } else {
            if (this.state.puzzleBoard[r][c] === num) return;
            
            if (num !== this.state.solvedBoard[r][c]) {
                this.state.mistakes++;
                this.updateStats();
                if (this.state.mistakes >= 3) {
                    this.state.puzzleBoard[r][c] = num;
                    this.renderBoard();
                    setTimeout(() => {
                        alert("Game Over! 3 Mistakes made.");
                        this.startNewGame(this.state.difficulty);
                    }, 100);
                    return;
                }
            }
            
            this.state.puzzleBoard[r][c] = num;
            this.clearNotesAffectedBy(r, c, num);
            this.checkVictory();
        }
        
        this.renderBoard();
        this.saveState();
    }
    
    clearNotesAffectedBy(r, c, num) {
        for(let i=0; i<9; i++) {
            let idx = this.state.notes[r][i].indexOf(num);
            if(idx > -1) this.state.notes[r][i].splice(idx, 1);
            
            idx = this.state.notes[i][c].indexOf(num);
            if(idx > -1) this.state.notes[i][c].splice(idx, 1);
        }
        const br = Math.floor(r/3)*3;
        const bc = Math.floor(c/3)*3;
        for(let i=0; i<3; i++) {
            for(let j=0; j<3; j++) {
                let idx = this.state.notes[br+i][bc+j].indexOf(num);
                if(idx > -1) this.state.notes[br+i][bc+j].splice(idx, 1);
            }
        }
    }

    useHint() {
        if (this.state.gameOver || this.state.hintsLeft <= 0 || !this.state.selectedCell) return;
        const {r, c} = this.state.selectedCell;
        if (this.state.puzzleBoard[r][c] !== 0) return;

        this.state.hintsLeft--;
        this.state.timeElapsed += 30; // Time penalty for hint
        this.state.puzzleBoard[r][c] = this.state.solvedBoard[r][c];
        this.clearNotesAffectedBy(r, c, this.state.solvedBoard[r][c]);
        
        this.updateStats();
        this.checkVictory();
        this.renderBoard();
        this.saveState();
    }

    checkVictory() {
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.state.puzzleBoard[r][c] !== this.state.solvedBoard[r][c]) return;
            }
        }
        
        this.state.gameOver = true;
        clearInterval(this.timerInterval);
        
        document.getElementById('victory-time').textContent = document.getElementById('timer').textContent;
        document.getElementById('victory-mistakes').textContent = this.state.mistakes;
        document.getElementById('victory-modal').classList.remove('hidden');
        localStorage.removeItem('sudokuState');
    }

    renderBoard() {
        const {selectedCell, puzzleBoard, initialBoard, solvedBoard} = this.state;
        
        let highlightedNum = null;
        if (selectedCell && puzzleBoard[selectedCell.r][selectedCell.c] !== 0) {
            highlightedNum = puzzleBoard[selectedCell.r][selectedCell.c];
        }

        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const cell = this.cells[r][c];
                const val = puzzleBoard[r][c];
                const isInitial = initialBoard[r][c] !== 0;
                
                cell.className = 'cell';
                cell.innerHTML = '';
                
                if (isInitial) cell.classList.add('fixed');
                else cell.classList.add('input');

                if (selectedCell && selectedCell.r === r && selectedCell.c === c) {
                    cell.classList.add('selected');
                } else if (selectedCell && (selectedCell.r === r || selectedCell.c === c || 
                           (Math.floor(selectedCell.r/3) === Math.floor(r/3) && Math.floor(selectedCell.c/3) === Math.floor(c/3)))) {
                    cell.classList.add('highlighted');
                } else if (highlightedNum && val === highlightedNum) {
                    cell.classList.add('highlighted');
                }

                if (val !== 0) {
                    if (!isInitial && val !== solvedBoard[r][c]) {
                        cell.classList.add('error');
                    }
                    cell.textContent = val;
                } else {
                    const notes = this.state.notes[r][c];
                    if (notes && notes.length > 0) {
                        const notesGrid = document.createElement('div');
                        notesGrid.className = 'notes-grid';
                        for (let i = 1; i <= 9; i++) {
                            const noteCell = document.createElement('div');
                            noteCell.className = 'note-num';
                            if (notes.includes(i)) noteCell.textContent = i;
                            notesGrid.appendChild(noteCell);
                        }
                        cell.appendChild(notesGrid);
                    }
                }
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SudokuGame();
});
