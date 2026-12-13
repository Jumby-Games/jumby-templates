import { Application, Assets, Sprite, Text } from "pixi.js";
import { mountControls } from "./controls";
import { createGame } from "./game";
import "./style.css";

const app = document.querySelector<HTMLElement>("#app")!;

async function main() {
  const game = await createGame();
  const container = document.createElement("div");
  app.classList.add("engine-layout");
  container.className = "game-stage";
  app.append(container);
  mountControls(app, game);

  const stage = new Application();
  await stage.init({ resizeTo: container, background: "#172033" });
  container.append(stage.canvas);
  new ResizeObserver(() => stage.resize()).observe(container);

  const texture = await Assets.load(`${import.meta.env.BASE_URL}starter-badge.svg`, game.loadingProgress);
  const badge = new Sprite(texture);
  badge.position.set(24, 24);

  const heading = new Text({
    text: "Jumby PixiJS Starter",
    style: { fill: "#ffffff", fontSize: 20 },
  });
  heading.position.set(24, 88);
  stage.stage.addChild(badge, heading);
  game.ready();
}

main().catch((error: unknown) => {
  console.error(error);
  app.textContent = "Could not start the game.";
});
