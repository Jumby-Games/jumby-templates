import { Jumby } from "@jumby/game-sdk";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

function App({ jumby }: { jumby: Jumby }) {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    jumby.reportLifecycle("game.ready");
  }, [jumby]);

  return (
    <>
      <h1>Jumby React Starter</h1>
      <button type="button" disabled={started} onClick={() => {
        jumby.reportLifecycle("game.start");
        setStarted(true);
      }}>
        {started ? "Started" : "Start"}
      </button>
    </>
  );
}

const app = document.querySelector<HTMLElement>("#app")!;

async function main() {
  const jumby = new Jumby();
  await jumby.initialize({ gameId: "replace-with-your-game-id" });
  createRoot(app).render(<App jumby={jumby} />);
}

main().catch((error: unknown) => {
  console.error(error);
  app.textContent = "Could not start the game.";
});
