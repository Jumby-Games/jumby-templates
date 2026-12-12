import { Jumby } from "@jumby/game-sdk";
import { Application, Text } from "pixi.js";

const app = document.querySelector<HTMLElement>("#app")!;

async function main() {
  const jumby = new Jumby();
  await jumby.initialize({ gameId: "replace-with-your-game-id" });

  const game = new Application();
  await game.init({ width: 480, height: 270, background: "#172033" });
  app.append(game.canvas);

  const heading = new Text({
    text: "Jumby PixiJS Starter",
    style: { fill: "#ffffff", fontSize: 24 },
  });
  heading.position.set(24, 24);

  const start = new Text({ text: "Start", style: { fill: "#a5d8ff", fontSize: 18 } });
  start.position.set(24, 72);
  start.eventMode = "static";
  start.cursor = "pointer";
  start.once("pointertap", () => {
    jumby.reportLifecycle("game.start");
    start.text = "Started";
    start.eventMode = "none";
  });

  game.stage.addChild(heading, start);
  jumby.reportLifecycle("game.ready");
}

main().catch((error: unknown) => {
  console.error(error);
  app.textContent = "Could not start the game.";
});
