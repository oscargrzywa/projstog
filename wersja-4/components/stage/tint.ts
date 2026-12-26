/** Kolor światła sekcji, którą właśnie widać. Ekrany kina liczy scena sama. */
export function tintOnScreen(height: number) {
  return [...document.querySelectorAll<HTMLElement>("main [data-tint]:not([data-screen])")].find((node) => {
    const box = node.getBoundingClientRect();
    return box.top < height * 0.6 && box.bottom > height * 0.2;
  })?.dataset.tint;
}

/** Barwa tła na telefonie: sekcja pod środkiem ekranu, a bez niej kolor podstrony. */
export function lightOnScreen(height: number) {
  const nodes = [...document.querySelectorAll<HTMLElement>("main [data-light]:not(.shot)")];
  const page = nodes.find((node) => node.dataset.lightPage !== undefined);
  const here = nodes.findLast((node) => {
    /* Sekcji, której przeglądarka jeszcze nie układała, nie ma co mierzyć. */
    if (node.checkVisibility?.({ contentVisibilityAuto: true }) === false) return false;
    const box = node.getBoundingClientRect();
    return node !== page && box.top < height * 0.55 && box.bottom > height * 0.35;
  });
  return (here ?? page)?.dataset.light;
}
