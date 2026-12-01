// Every non-draft post is listed in both locales: posts in the active locale come first, the
// rest follow (each group keeps the incoming date order) and carry a language badge in PostRow.
export function usePostOrder() {
  const { locale } = useI18n()
  const order = <T extends { lang?: string; draft?: boolean }>(posts: T[] | null | undefined) => {
    const live = (posts ?? []).filter((p) => !p.draft)
    return [...live.filter((p) => p.lang === locale.value), ...live.filter((p) => p.lang !== locale.value)]
  }
  return { order }
}

// A post's house number is fixed for life: its place in publishing order across every live post,
// oldest = 01, in both locales. New posts take the next number, so no address ever shifts.
export function houseNumbers(posts: { path: string; date?: string; draft?: boolean }[] | null | undefined) {
  const live = (posts ?? []).filter((p) => !p.draft)
  const sorted = [...live].sort((a, b) => String(a.date ?? '').localeCompare(String(b.date ?? '')) || a.path.localeCompare(b.path))
  return new Map(sorted.map((p, i) => [p.path, i + 1]))
}
