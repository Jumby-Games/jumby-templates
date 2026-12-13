export async function loadBadge() {
  const badge = new Image(48, 48);
  badge.alt = "";
  badge.src = `${import.meta.env.BASE_URL}starter-badge.svg`;
  await badge.decode();
  return badge;
}
