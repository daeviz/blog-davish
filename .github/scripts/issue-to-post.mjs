// Turns a post written in an issue (.github/ISSUE_TEMPLATE/post.yml) into
// posts/<slug>/<lang>.md, with the pictures dragged into the issue copied
// next to it. Run by the issue-post workflow once a maintainer labels the
// issue; the result goes to a pull request, so nothing is published unread.
//
// Everything in the issue is untrusted: it is read from the event file,
// never from the workflow's expressions, and only reaches the shell as the
// slug and language this script has checked. On a problem it writes what to
// fix to $RUNNER_TEMP/error.md for the workflow to answer with, and fails.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, appendFileSync } from 'node:fs'
import { join } from 'node:path'

const LANGS = ['en', 'vi', 'zh', 'ko', 'fr', 'ar']
const MAX_PICTURE = 1024 * 1024
const MAX_PICTURES = 30
// Only pictures uploaded into the issue: GitHub's own attachment addresses.
const ATTACHMENT = /^https:\/\/github\.com\/user-attachments\/assets\/[0-9a-f-]{36}$/

class Problem extends Error {}

const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))
const issue = event.issue

try {
  const out = await convert(issue)
  appendFileSync(process.env.GITHUB_OUTPUT, `slug=${out.slug}\nlang=${out.lang}\n`)
  console.log(`posts/${out.slug}/${out.lang}.md with ${out.pictures} picture(s)`)
} catch (e) {
  const msg = e instanceof Problem ? e.message : 'Something went wrong turning this issue into a post; a maintainer will look at the workflow run.'
  writeFileSync(join(process.env.RUNNER_TEMP, 'error.md'), msg + '\n')
  console.error(e)
  process.exit(1)
}

async function convert(issue) {
  const f = fields(issue.body ?? '')
  const slug = (f.Address ?? '').trim().toLowerCase()
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 60) {
    throw new Problem('The address must be lowercase letters, digits and single dashes, up to 60 characters, for example `ssh-agent-on-windows`.')
  }
  const lang = /\(([a-z]{2})\)\s*$/.exec(f.Language ?? '')?.[1]
  if (!LANGS.includes(lang)) throw new Problem('Pick the language from the list.')
  const title = oneLine(f.Title)
  const description = oneLine(f.Summary)
  if (!title || title.length > 120) throw new Problem('The title is needed, up to 120 characters.')
  if (!description || description.length > 300) throw new Problem('The summary is needed, up to 300 characters.')
  let body = (f.Post ?? '').replace(/\r\n?/g, '\n').trim()
  if (!body) throw new Problem('The post is empty.')

  const dir = join('posts', slug)
  const file = join(dir, `${lang}.md`)
  // An address is its first author's: someone else's post, or a translation
  // of it, goes through a pull request a maintainer opens.
  let date = new Date().toISOString().slice(0, 10)
  if (existsSync(dir)) {
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
      const head = frontmatter(readFileSync(join(dir, name), 'utf8'))
      if (head.github !== String(issue.user.id)) {
        throw new Problem(`The address \`${slug}\` is another author's post. Pick another address.`)
      }
      if (name === `${lang}.md` && head.date) date = head.date
    }
  }

  // The pictures of an earlier version of this language go; the issue has them all.
  mkdirSync(dir, { recursive: true })
  for (const name of readdirSync(dir)) {
    if (new RegExp(`^${lang}-(\\d+|cover)\\.(png|jpg|gif|webp)$`).test(name)) rmSync(join(dir, name))
  }
  let n = 0
  const pictures = []
  // GitHub's editor puts a dragged picture in as <img ... src="…">: back to Markdown.
  body = body.replace(/<img\b[^>]*>/gi, (tag) => {
    const src = /\bsrc\s*=\s*"([^"]*)"/i.exec(tag)?.[1] ?? ''
    const alt = /\balt\s*=\s*"([^"]*)"/i.exec(tag)?.[1] ?? ''
    return `![${alt.replace(/[[\]]/g, '')}](${src})`
  })
  // The description may hold brackets, one level deep.
  const refs = [...body.matchAll(/!\[((?:[^[\]]|\[[^\]]*\])*)\]\(\s*<?(https?:\/\/[^\s)>]+)>?\s*\)/g)]
  if (refs.length > MAX_PICTURES) throw new Problem(`Up to ${MAX_PICTURES} pictures in one post.`)
  for (const [whole, alt, src] of refs) {
    if (!ATTACHMENT.test(src)) {
      throw new Problem(`Pictures must be dragged into the issue, not linked from elsewhere: ${'`'}${src.slice(0, 100)}${'`'}`)
    }
    const { bytes, ext } = await download(src)
    const name = `${lang}-${++n}.${ext}`
    writeFileSync(join(dir, name), bytes)
    pictures.push(name)
    const text = alt.trim() === 'Image' ? '' : alt.replace(/[[\]]/g, '').trim()
    body = body.replace(whole, () => `![${text}](./${name})`)
  }

  // The cover: the first picture dragged into its field.
  let cover = ''
  let coverAlt = oneLine(f['Cover description'])
  const coverField = (f.Cover ?? '').replace(/<img\b[^>]*>/gi, (tag) => `![](${/\bsrc\s*=\s*"([^"]*)"/i.exec(tag)?.[1] ?? ''})`)
  const pic = /!\[([^\]]*)\]\(\s*<?(https?:\/\/[^\s)>]+)>?\s*\)/.exec(coverField)
  if (coverField && !pic) throw new Problem('The cover field takes one picture, dragged in.')
  if (pic) {
    if (!ATTACHMENT.test(pic[2])) throw new Problem('The cover must be dragged into the issue, not linked from elsewhere.')
    const { bytes, ext } = await download(pic[2])
    cover = `${lang}-cover.${ext}`
    writeFileSync(join(dir, cover), bytes)
    if (!coverAlt && pic[1].trim() !== 'Image') coverAlt = oneLine(pic[1].replace(/[[\]]/g, ''))
  }

  if (body.includes('user-attachments/')) {
    throw new Problem('An attachment is linked in a way this cannot copy. Put each picture on its own as `![description](…)`, as the editor does when you drag it in.')
  }

  const author = oneLine(f['Your name']) || oneLine(await githubName(issue.user.login)) || issue.user.login
  // JSON strings are YAML strings: quotes, colons and # stay text.
  const head = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `date: ${date}`,
    `author: ${JSON.stringify(author)}`,
    `github: ${issue.user.id}`,
    'draft: false',
    ...(cover ? [`cover: ./${cover}`, `coverAlt: ${JSON.stringify(coverAlt)}`] : []),
    '---',
  ].join('\n')
  writeFileSync(file, `${head}\n\n${body}\n`)
  return { slug, lang, pictures: pictures.length }
}

/** The answers of an issue form: "### Label" then the answer, in order. */
function fields(body) {
  const out = {}
  // In the form's order. The cover came later: an older issue has none.
  const labels = ['Address', 'Language', 'Title', 'Summary', 'Your name', 'Cover', 'Cover description', 'Post']
  const optional = new Set(['Cover', 'Cover description'])
  const text = body.replace(/\r\n?/g, '\n')
  // The post is the last field: everything after its heading is the post,
  // its own "###" headings included. The first match of each heading, in
  // order, so a heading inside the post is never taken for a field.
  let from = 0
  const found = []
  for (const l of labels) {
    const i = text.indexOf(`### ${l}\n`, from)
    if (i < 0) {
      if (optional.has(l)) continue
      throw new Problem('This issue is not from the "Write a post" form; open the post with that form.')
    }
    found.push([l, i])
    from = i + l.length + 5
  }
  for (let k = 0; k < found.length; k++) {
    const [l, i] = found[k]
    const end = k + 1 < found.length ? found[k + 1][1] : text.length
    const v = text.slice(i + l.length + 5, end).trim()
    out[l] = v === '_No response_' ? '' : v
  }
  return out
}

function oneLine(s) {
  return (s ?? '').replace(/\s+/g, ' ').trim()
}

/** The keys of a post's header that matter here. */
function frontmatter(md) {
  const m = /^---\n([\s\S]*?)\n---/.exec(md.replace(/\r\n?/g, '\n'))
  const get = (k) => new RegExp(`^${k}:\\s*(.+?)\\s*$`, 'm').exec(m?.[1] ?? '')?.[1]
  return { github: get('github'), date: get('date') }
}

async function download(src) {
  const res = await fetch(src, { redirect: 'follow', signal: AbortSignal.timeout(30_000) })
  if (!res.ok) throw new Problem(`A picture could not be downloaded (${res.status}): ${'`'}${src}${'`'}`)
  const len = Number(res.headers.get('content-length') ?? 0)
  if (len > MAX_PICTURE) throw new Problem(`A picture is over 1 MB: ${'`'}${src}${'`'}. Make it smaller and drag it in again.`)
  const bytes = Buffer.from(await res.arrayBuffer())
  if (bytes.length > MAX_PICTURE) throw new Problem(`A picture is over 1 MB: ${'`'}${src}${'`'}. Make it smaller and drag it in again.`)
  const ext = sniff(bytes)
  if (!ext) throw new Problem(`Only PNG, JPG, GIF and WebP pictures: ${'`'}${src}${'`'} is something else.`)
  return { bytes, ext }
}

/** The picture's type by its first bytes, never by what the server says. */
function sniff(b) {
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg'
  if (b.length > 6 && /^GIF8[79]a$/.test(b.subarray(0, 6).toString('latin1'))) return 'gif'
  if (b.length > 12 && b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp'
  return ''
}

/** The name on the author's GitHub profile, if they set one. */
async function githubName(login) {
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(login)}`, {
      headers: { authorization: `Bearer ${process.env.GH_TOKEN}`, accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(15_000),
    })
    return res.ok ? ((await res.json()).name ?? '') : ''
  } catch {
    return ''
  }
}
