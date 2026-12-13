import jumby from "@jumby/game-sdk";
import Phaser from "phaser";
import { mountControls } from "./controls";
import { createGame } from "./game";
import "./style.css";

const app = document.querySelector<HTMLElement>("#app")!;

async function main() {
  const game = await createGame();

  const stage = document.createElement("div");
  app.classList.add("engine-layout");
  stage.className = "game-stage";
  app.append(stage);
  const controls = mountControls(app, game);

  if (jumby.ads.isAvailable("commercial")) {
    const ad = document.createElement("button");
    ad.type = "button";
    ad.textContent = "Show optional ad break";
    ad.hidden = true;
    controls.append(" ", ad);

    let adPlaying = false;
    let paused = false;
    game.subscribe((state) => {
      paused = state.paused;
      ad.hidden = state.phase !== "running";
      ad.disabled = paused || adPlaying;
    });
    ad.addEventListener("click", async () => {
      adPlaying = ad.disabled = true;
      try {
        await jumby.ads.showCommercial();
      } catch (error) {
        console.warn(error);
      } finally {
        adPlaying = false;
        ad.disabled = paused;
      }
    });
  }

  class StarterScene extends Phaser.Scene {
    preload() {
      this.load.on(Phaser.Loader.Events.PROGRESS, game.loadingProgress);
      this.load.once(Phaser.Loader.Events.COMPLETE, () => {
        this.load.off(Phaser.Loader.Events.PROGRESS, game.loadingProgress);
      });
      this.load.image("starter-badge", `${import.meta.env.BASE_URL}starter-badge.svg`);
    }

    create() {
      this.add.image(48, 48, "starter-badge");
      this.add.text(24, 88, "Jumby Phaser Starter", { fontSize: "20px" });

      const unsubscribe = game.subscribe((state) => {
        this.sound.mute = state.muted;
      });
      this.events.once("shutdown", unsubscribe);
      game.ready();
    }
  }

  new Phaser.Game({
    type: Phaser.AUTO,
    parent: stage,
    scale: { mode: Phaser.Scale.RESIZE },
    backgroundColor: "#172033",
    scene: StarterScene,
  });
}

main().catch((error: unknown) => {
  console.error(error);
  app.textContent = "Could not start the game.";
});
