import { useMemo, useState } from "react";
import "./App.css";

function createDeck() {
  const values = Array.from({ length: 10 }, (_, i) => i + 1);
  return [...values, ...values]
    .map((value, index) => ({
      id: `${value}-${index}-${Math.random()}`,
      value,
      matched: false,
    }))
    .sort(() => Math.random() - 0.5);
}

export default function App() {
  const [cards, setCards] = useState(() => createDeck());
  const [selected, setSelected] = useState([]);
  const [lives, setLives] = useState(10);
  const [matches, setMatches] = useState(0);
  const [waitingToHide, setWaitingToHide] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const won = matches === 10;

  const visibleIds = useMemo(
    () => new Set(selected.map((card) => card.id)),
    [selected]
  );

  function hideUnmatchedBeforeNextClick() {
    if (waitingToHide) {
      setSelected([]);
      setWaitingToHide(false);
      return true;
    }
    return false;
  }

  function handleCardClick(card) {
    if (gameOver || won || card.matched) return;

    // Assignment rule:
    // after two unmatched cards are shown, clicking another card
    // first hides the old unmatched pair, then reveals the new card.
    if (waitingToHide) {
      setSelected([card]);
      setWaitingToHide(false);
      return;
    }

    if (visibleIds.has(card.id)) return;
    if (selected.length >= 2) return;

    const nextSelected = [...selected, card];
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      const [first, second] = nextSelected;

      if (first.value === second.value) {
        setCards((prev) =>
          prev.map((c) =>
            c.id === first.id || c.id === second.id
              ? { ...c, matched: true }
              : c
          )
        );
        setMatches((prev) => prev + 1);
        setSelected([]);
      } else {
        const newLives = lives - 1;
        setLives(newLives);
        setWaitingToHide(true);

        if (newLives <= 0) {
          setGameOver(true);
        }
      }
    }
  }

  function handleBoardClick(event) {
    if (event.target.dataset.card === "true") return;
    hideUnmatchedBeforeNextClick();
  }

  function restartGame() {
    setCards(createDeck());
    setSelected([]);
    setLives(10);
    setMatches(0);
    setWaitingToHide(false);
    setGameOver(false);
  }

  return (
    <main className="page" onClick={handleBoardClick}>
      <section className="game">
        <h1>Memory Matching</h1>

        <div className="grid">
          {cards.map((card) => {
            const isVisible = card.matched || visibleIds.has(card.id) || won;

            return (
              <button
                key={card.id}
                className={`card ${isVisible ? "revealed" : ""} ${
                  card.matched ? "matched" : ""
                }`}
                data-card="true"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCardClick(card);
                }}
                disabled={gameOver || won || card.matched}
                aria-label={isVisible ? `Card ${card.value}` : "Hidden card"}
              >
                {isVisible ? card.value : ""}
              </button>
            );
          })}
        </div>

        <div className="status">
          <span>Match: {matches}</span>
          <span>Live: {lives}</span>
          <span className="message">
            {won ? "You WIN" : gameOver ? "You LOST" : ""}
          </span>
        </div>

        {(won || gameOver) && (
          <button className="restart" onClick={restartGame}>
            Play Again
          </button>
        )}
      </section>
    </main>
  );
}
