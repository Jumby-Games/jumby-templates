import { mountControls } from "./controls";
import { createGame } from "./game";

const app = document.querySelector<HTMLElement>("#app")!;

async function main() {
  const game = await createGame();
  const heading = document.createElement("h1");
  heading.textContent = "Jumby Vanilla Starter";
  app.append(heading);
  mountControls(app, game);
  game.ready();
}

main().catch((error: unknown) => {
  console.error(error);
  app.textContent = "Could not start the game.";
});
