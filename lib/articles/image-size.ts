type Dimension = number | string | undefined;

function positiveNumber(value: Dimension) {
  const text = String(value).trim();
  const number = Number(text);
  return /^\d+(?:\.\d+)?$/.test(text) && Number.isFinite(number) && number > 0
    ? number
    : undefined;
}

// 原稿の指定は表示用。Next.js が縦横比の計算に使う原寸は変更しない。
export function articleImageStyle(
  width: Dimension,
  height: Dimension,
  originalWidth?: number,
) {
  const text = String(width).trim();
  const percent = text.endsWith("%") && positiveNumber(text.slice(0, -1));
  const displayWidth = percent ? `${percent}%` : positiveNumber(width);
  const maxHeight = positiveNumber(height);

  return {
    width: displayWidth ?? "auto",
    maxWidth: !displayWidth && originalWidth ? `min(100%, ${originalWidth}px)` : "100%",
    maxHeight,
  };
}
