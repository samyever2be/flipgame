import React, { useState, useEffect, useRef } from "react";

const symbols = ["🍎","🍌","🍇","🍒","🥝","🍉","🍍","🍑"];

export default function MemoryGame() {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [victory, setVictory] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const intervalRef = useRef(null);
  const bgMusicRef = useRef(null);

  // shuffle helper
  function shuffle(array) {
    return [...array].sort(() => Math.random() - 0.5);
  }

  // play sound helper
  const playSound = (file, cutDuration = null) => {
    if (isMuted) return;
    const sound = new Audio(file);
    sound.play().catch(err => console.warn("Sound play failed", err));
    if (cutDuration) {
      setTimeout(() => {
        sound.pause();
        sound.currentTime = 0;
      }, cutDuration * 1000);
    }
  };

  // start game
  const startGame = () => {
    setCards(shuffle([...symbols, ...symbols]));
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setTimer(0);
    setVictory(false);
    setIsPlaying(true);

    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);

    // background music
    if (bgMusicRef.current) {
      bgMusicRef.current.pause();
    }
    bgMusicRef.current = new Audio("Sounds/bg.mp3");
    bgMusicRef.current.loop = true;
    bgMusicRef.current.volume = 0.5;
    if (!isMuted) bgMusicRef.current.play().catch(()=>{});
  };

  // flip card
  const flipCard = (index) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(index)) return;
    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);
    playSound("Sounds/flip.mp3");

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [i1, i2] = newFlipped;
      if (cards[i1] === cards[i2]) {
        // match
        setMatched(m => [...m, i1, i2]);
        setFlipped([]);
        playSound("Sounds/match.mp3", 0.5);
      } else {
        // mismatch
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  // check victory
  useEffect(() => {
    if (matched.length && matched.length === cards.length) {
      clearInterval(intervalRef.current);
      setVictory(true);
      playSound("Sounds/win.mp3");
    }
  }, [matched, cards]);

  // cleanup interval/music
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (bgMusicRef.current) bgMusicRef.current.pause();
    };
  }, []);

  return (
    <div className="w-full flex flex-col items-center p-4">
      {!isPlaying && !victory && (
        <div id="start-screen" className="flex flex-col items-center">
          <h1 className="text-2xl font-bold mb-4">Memory Game</h1>
          <button
            id="start-btn"
            className="bg-blue-500 text-white px-4 py-2 rounded"
            onClick={startGame}
          >
            Start Game
          </button>
        </div>
      )}

      {isPlaying && !victory && (
        <div id="game-container" className="w-full flex flex-col items-center">
          <div className="flex gap-4 mb-4">
            <span>Moves: {moves}</span>
            <span>Time: {timer}s</span>
            <button
              id="restart-btn"
              className="bg-gray-300 px-2 py-1 rounded"
              onClick={startGame}
            >
              Restart
            </button>
            <button
              id="mute-btn"
              className="bg-gray-300 px-2 py-1 rounded"
              onClick={() => {
                if (bgMusicRef.current) {
                  if (isMuted) {
                    bgMusicRef.current.play().catch(()=>{});
                  } else {
                    bgMusicRef.current.pause();
                  }
                }
                setIsMuted(!isMuted);
              }}
            >
              {isMuted ? "🔇" : "🔊"}
            </button>
          </div>

          <div
            id="game-board"
            className="grid grid-cols-4 gap-3"
          >
            {cards.map((symbol, idx) => {
              const isFlipped = flipped.includes(idx) || matched.includes(idx);
              return (
                <div
                  key={idx}
                  className={`card w-16 h-20 cursor-pointer perspective`}
                  onClick={() => flipCard(idx)}
                >
                  <div className={`card-inner relative w-full h-full transition-transform duration-500 ${isFlipped ? "rotate-y-180" : ""}`}>
                    <div className="card-front absolute w-full h-full bg-blue-400 rounded flex items-center justify-center">?</div>
                    <div className="card-back absolute w-full h-full bg-white rounded flex items-center justify-center text-2xl rotate-y-180">
                      {symbol}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {victory && (
        <div
          id="victory-screen"
          className="flex flex-col items-center justify-center gap-4 bg-white shadow-lg p-6 rounded"
        >
          <h2 className="text-xl font-bold">You Won! 🎉</h2>
          <p>Moves: {moves}</p>
          <p>Time: {timer}s</p>
          <button
            id="play-again"
            className="bg-green-500 text-white px-4 py-2 rounded"
            onClick={startGame}
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}
