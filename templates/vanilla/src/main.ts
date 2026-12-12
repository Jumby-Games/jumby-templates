import { Jumby } from "@jumby/game-sdk";

const jumby = new Jumby();
const app = document.querySelector<HTMLElement>("#app")!;

async function main() {
  await jumby.initialize({ gameId: "replace-with-your-game-id" });

  const heading = document.createElement("h1");
  heading.textContent = "Jumby Vanilla Starter";

  const start = document.createElement("button");
  start.type = "button";
  start.textContent = "Start";
  start.addEventListener("click", () => {
    jumby.reportLifecycle("game.start");
    start.textContent = "Started";
    start.disabled = true;
  }, { once: true });

  app.replaceChildren(heading, start);
  jumby.reportLifecycle("game.ready");
}

main().catch((error: unknown) => {
  console.error(error);
  app.textContent = "Could not start the game.";
});
