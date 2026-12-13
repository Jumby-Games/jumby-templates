import { loadBadge } from "./assets";
import { mountControls } from "./controls";
import { createGame } from "./game";
import { mountLeaderboard } from "./leaderboard";
import "./style.css";

const app = document.querySelector<HTMLElement>("#app")!;

async function main() {
  const game = await createGame();
  const badge = await loadBadge();
  const heading = document.createElement("h1");
  heading.textContent = "Jumby Vanilla Starter";
  const controls = mountControls(app, game);
  controls.prepend(badge, heading);
  game.ready();
  void mountLeaderboard(controls);
}

main().catch((error: unknown) => {
  console.error(error);
  app.textContent = "Could not start the game.";
});
