export class Jumby extends EventTarget {
  #initialized = false;

  async initialize({ gameId }: { gameId: string }): Promise<void> {
    if (!gameId.trim()) throw new Error("A Jumby game ID is required.");
    this.#initialized = true;
  }

  reportLifecycle(event: "game.ready" | "game.start"): void {
    if (!this.#initialized) throw new Error("Initialize Jumby before reporting lifecycle events.");
    this.dispatchEvent(new Event(event));
  }
}
