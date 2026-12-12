import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { actionLabels, createGame, statusText, type Game, type GameState } from "./game";

function App({ game }: { game: Game }) {
  const [state, setState] = useState<GameState>();

  useEffect(() => {
    const unsubscribe = game.subscribe(setState);
    game.ready();
    return unsubscribe;
  }, [game]);

  return (
    <>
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
    </>
  );
}

const app = document.querySelector<HTMLElement>("#app")!;

async function main() {
  const game = await createGame();
  createRoot(app).render(<App game={game} />);
}

main().catch((error: unknown) => {
  console.error(error);
  app.textContent = "Could not start the game.";
});
