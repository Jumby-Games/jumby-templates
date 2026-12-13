import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { loadBadge } from "./assets";
import { actionLabels, createGame, statusText, type Game, type GameState } from "./game";
import "./style.css";

function App({ game, badgeUrl }: { game: Game; badgeUrl: string }) {
  const [state, setState] = useState<GameState>();

  useEffect(() => {
    const unsubscribe = game.subscribe(setState);
    game.ready();
    return unsubscribe;
  }, [game]);

  return (
    <section className="game-ui">
      <img src={badgeUrl} alt="" width={48} height={48} />
      <h1>Jumby React Starter</h1>
      {state && (
        <>
          <p role="status">{statusText(state)}</p>
          <button type="button" disabled={state.paused || state.phase === "loading"} onClick={game.advance}>
            {actionLabels[state.phase]}
          </button>
          {state.shareUrl && <> <a href={state.shareUrl} target="_blank" rel="noopener noreferrer">Share this starter</a></>}
        </>
      )}
    </section>
  );
}

const app = document.querySelector<HTMLElement>("#app")!;

async function main() {
  const game = await createGame();
  const badge = await loadBadge();
  createRoot(app).render(<App game={game} badgeUrl={badge.src} />);
}

main().catch((error: unknown) => {
  console.error(error);
  app.textContent = "Could not start the game.";
});
