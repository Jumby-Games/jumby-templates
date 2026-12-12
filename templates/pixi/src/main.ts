import { Application, Text } from "pixi.js";
import { mountControls } from "./controls";
import { createGame, statusText } from "./game";

const app = document.querySelector<HTMLElement>("#app")!;

async function main() {
  const game = await createGame();
  const stage = new Application();
  await stage.init({ width: 480, height: 270, background: "#172033" });
  app.append(stage.canvas);
  mountControls(app, game);

  const heading = new Text({
    text: "Jumby PixiJS Starter",
    style: { fill: "#ffffff", fontSize: 24 },
  });
  heading.position.set(24, 24);
  const status = new Text({ style: { fill: "#a5d8ff", fontSize: 16 } });
  status.position.set(24, 72);
  stage.stage.addChild(heading, status);

  game.subscribe((state) => {
    status.text = statusText(state);
  });
  game.ready();
}

main().catch((error: unknown) => {
  console.error(error);
  app.textContent = "Could not start the game.";
});
