import { actionLabels, statusText, type Game } from "./game";

export function mountControls(parent: HTMLElement, game: Game) {
  const status = document.createElement("p");
  status.setAttribute("role", "status");

  const action = document.createElement("button");
  action.type = "button";
  action.addEventListener("click", game.advance);

  const share = document.createElement("a");
  share.textContent = "Share this starter";
  share.target = "_blank";
  share.rel = "noopener noreferrer";
  share.hidden = true;

  const controls = document.createElement("section");
  controls.className = "game-ui";
  controls.append(status, action, " ", share);
  parent.append(controls);

  game.subscribe((state) => {
    status.textContent = statusText(state);
    action.textContent = actionLabels[state.phase];
    action.disabled = state.paused || state.phase === "loading";
    if (state.shareUrl) share.href = state.shareUrl;
    share.hidden = !state.shareUrl;
  });

  return controls;
}
