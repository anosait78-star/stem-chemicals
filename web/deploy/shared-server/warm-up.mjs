// Opens every page in the sitemap once, so it is ready and known to work.
const local = `http://127.0.0.1:${process.env.PORT}`
const xml = await (await fetch(`${local}/sitemap.xml`)).text()
const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
const bad = []
for (const path of paths) {
  const { status } = await fetch(local + path)
  if (status !== 200) bad.push(`${status} ${path}`)
}
console.log(`${paths.length - bad.length} of ${paths.length} pages are ready`)
if (bad.length || !paths.length) {
  console.error(bad.join('\n'))
  process.exit(1)
}
