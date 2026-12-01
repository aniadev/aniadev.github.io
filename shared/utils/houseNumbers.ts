// A post's house number is fixed for life: its place in publishing order across every live post,
// oldest = 01, in both locales. New posts take the next number, so no address ever shifts.
// Shared by the app (writing index, post breadcrumb) and the server (OG images).
export function houseNumbers(posts: { path: string; date?: string; draft?: boolean }[] | null | undefined) {
  const live = (posts ?? []).filter((p) => !p.draft)
  const sorted = [...live].sort((a, b) => String(a.date ?? '').localeCompare(String(b.date ?? '')) || a.path.localeCompare(b.path))
  return new Map(sorted.map((p, i) => [p.path, i + 1]))
}
