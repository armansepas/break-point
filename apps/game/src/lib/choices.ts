// Keep the original grading indices even when the correct choice moves on screen.
export function displayChoices(id: string, options: string[]) {
  const offset = Array.from(id).reduce((sum, c) => sum + c.charCodeAt(0), 0);
  return options.map((_, position) => {
    const index = (offset + position) % options.length;
    return { index, label: options[index] };
  });
}
