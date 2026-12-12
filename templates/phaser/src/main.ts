import { Jumby } from "@jumby/game-sdk";
import Phaser from "phaser";

const app = document.querySelector<HTMLElement>("#app")!;

async function main() {
  const jumby = new Jumby();
  await jumby.initialize({ gameId: "replace-with-your-game-id" });

  class StarterScene extends Phaser.Scene {
    create() {
      this.add.text(24, 24, "Jumby Phaser Starter", { fontSize: "24px" });

      const start = this.add.text(24, 72, "Start", { color: "#a5d8ff" });
      start.setInteractive({ useHandCursor: true });
      start.once("pointerup", () => {
        jumby.reportLifecycle("game.start");
        start.setText("Started").disableInteractive();
      });

      jumby.reportLifecycle("game.ready");
    }
  }

  new Phaser.Game({
    type: Phaser.AUTO,
    parent: app,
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
