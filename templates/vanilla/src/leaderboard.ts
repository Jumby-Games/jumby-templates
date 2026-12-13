import jumby from "@jumby/game-sdk";

export async function mountLeaderboard(parent: HTMLElement) {
  if (!jumby.hasCapability("leaderboards.getTopScores")) return;

  try {
    const scores = await jumby.leaderboards.getTopScores("starter-score", { limit: 3 });
    if (!scores.length) return;

    const heading = document.createElement("h2");
    heading.textContent = "Top scores";
    const list = document.createElement("ol");
    for (const { rank, player, score } of scores) {
      const entry = document.createElement("li");
      entry.value = rank;
      entry.textContent = `${player.displayName}: ${score}`;
      list.append(entry);
    }
    parent.append(heading, list);
  } catch (error) {
    console.warn("Could not load top scores.", error);
  }
}
