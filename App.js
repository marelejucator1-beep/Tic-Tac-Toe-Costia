import { useState, useEffect, useRef } from 'react';
import './index.css';

function Square({ value, onSquareClick, isWinning }) {
  return (
    <button
      className={`square ${isWinning ? 'square--winner' : ''} ${value ? 'square--filled' : ''}`}
      onClick={onSquareClick}
    >
      <span className={`mark mark--${value ? value.toLowerCase() : 'empty'}`}>
        {value}
      </span>
    </button>
  );
}

function Board({ xIsNext, squares, onPlay, onReset, triggerConfetti }) {
  const { winner, line } = calculateWinner(squares);

  useEffect(() => {
    if (winner) triggerConfetti();
  }, [winner]);

  function handleClick(i) {
    if (winner || squares[i]) return;
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    onPlay(nextSquares);
  }

  const rows = [0, 1, 2].map(row => (
    <div key={row} className="board-row">
      {[0, 1, 2].map(col => {
        const idx = row * 3 + col;
        return (
          <Square
            key={idx}
            value={squares[idx]}
            onSquareClick={() => handleClick(idx)}
            isWinning={line && line.includes(idx)}
          />
        );
      })}
    </div>
  ));

  let status = '';
  if (winner) status = `🏆 Winner: ${winner}`;
  else if (squares.every(Boolean)) status = '🤝 Draw!';
  else status = `Next player: ${xIsNext ? '❌ X' : '🟢 O'}`;

  return (
    <div className="board-container">
      <div className="status neon">{status}</div>
      <div className="board">{rows}</div>
      <button className="btn restart-btn" onClick={onReset}>Restart</button>
    </div>
  );
}

export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];
  const canvasRef = useRef(null);

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(move) {
    setCurrentMove(move);
  }

  function handleReset() {
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
  }

  // 🎊 Confetti effect
  function triggerConfetti() {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const particles = Array.from({ length: 200 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      size: Math.random() * 6 + 2,
      color: `hsl(${Math.random() * 360},100%,60%)`,
      speed: Math.random() * 3 + 1,
    }));

    let frame;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        p.y += p.speed;
        if (p.y > canvas.height) p.y = 0;
      });
      frame = requestAnimationFrame(draw);
    }
    draw();
    setTimeout(() => cancelAnimationFrame(frame), 2000);
  }

  const moves = history.map((squares, move) => (
    <li key={move}>
      <button
        className={`move-btn ${move === currentMove ? 'move-btn--active' : ''}`}
        onClick={() => jumpTo(move)}
      >
        {move ? `Move #${move}` : 'Game start'}
      </button>
    </li>
  ));

  return (
    <div className="game">
      <canvas ref={canvasRef} className="confetti-canvas"></canvas>
      <div className="game-board">
        <Board
          xIsNext={xIsNext}
          squares={currentSquares}
          onPlay={handlePlay}
          onReset={handleReset}
          triggerConfetti={triggerConfetti}
        />
      </div>
      <div className="game-info">
        <h3>History</h3>
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  for (let [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  return { winner: null, line: null };
}
