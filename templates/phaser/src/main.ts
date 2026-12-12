import jumby from "@jumby/game-sdk";
import Phaser from "phaser";
import { mountControls } from "./controls";
import { createGame, statusText } from "./game";

const app = document.querySelector<HTMLElement>("#app")!;

async function main() {
  const game = await createGame();

  const stage = document.createElement("div");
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
      ad.hidden = state.phase !== "over";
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
    create() {
      this.add.text(24, 24, "Jumby Phaser Starter", { fontSize: "24px" });
      const status = this.add.text(24, 72, "", { color: "#a5d8ff" });

      const unsubscribe = game.subscribe((state) => {
        status.setText(statusText(state));
        this.sound.mute = state.muted;
      });
      this.events.once("shutdown", unsubscribe);
      game.ready();
    }
  }

  new Phaser.Game({
    type: Phaser.AUTO,
    parent: stage,
    width: 480,
    height: 270,
    backgroundColor: "#172033",
    scene: StarterScene,
  });
}

main().catch((error: unknown) => {
  console.error(error);
  app.textContent = "Could not start the game.";
});
