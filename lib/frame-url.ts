export function frameUrl(oneIndexed: number) {
  return `/frames/frame_${String(oneIndexed).padStart(4, "0")}.webp`;
}
