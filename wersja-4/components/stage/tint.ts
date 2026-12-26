/** Kolor światła sekcji, którą właśnie widać. Ekrany kina liczy scena sama. */
export function tintOnScreen(height: number) {
  return [...document.querySelectorAll<HTMLElement>("main [data-tint]:not([data-screen])")].find((node) => {
    const box = node.getBoundingClientRect();
    return box.top < height * 0.6 && box.bottom > height * 0.2;
  })?.dataset.tint;
}
