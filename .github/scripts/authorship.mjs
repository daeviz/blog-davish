// A post's `github:` is its author's numeric GitHub id: davish.app lists the
// post on the public profile of that GitHub account's Davish account. So a
// pull request may only put its own author's id on a post, and may not change
// a post, or add a language to one, that has another author.
//
// Maintainers and this repo's own workflow (issue-post, which takes the id
// from the issue's author) are trusted: they may write any post.
import { execFileSync } from 'node:child_process'

const { BASE_SHA, HEAD_SHA, AUTHOR_ID, AUTHOR_LOGIN, ASSOCIATION, SAME_REPO } = process.env
const trusted =
  ['OWNER', 'MEMBER', 'COLLABORATOR'].includes(ASSOCIATION) ||
  (AUTHOR_LOGIN === 'github-actions[bot]' && SAME_REPO === 'true')
if (trusted) {
  console.log(`${AUTHOR_LOGIN} (${ASSOCIATION}) may write any post.`)
  process.exit(0)
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
const show = (sha, path) => {
  try {
    return execFileSync('git', ['show', `${sha}:${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  } catch {
    return null
  }
}
const githubOf = (md) => {
  const m = /^---\n([\s\S]*?)\n---/.exec(md.replace(/\r\n?/g, '\n'))
  return /^github:\s*(\S+)\s*$/m.exec(m?.[1] ?? '')?.[1] ?? null
}

const changed = git('diff', '--name-only', `${BASE_SHA}...${HEAD_SHA}`)
  .split('\n')
  .filter((p) => /^posts\/[^/]+\/[^/]+$/.test(p))
const problems = []
for (const dir of new Set(changed.map((p) => p.split('/').slice(0, 2).join('/')))) {
  // Every language of the post, before and after: all must be this author's.
  const files = new Set([
    ...git('ls-tree', '--name-only', `${BASE_SHA}`, `${dir}/`).split('\n'),
    ...git('ls-tree', '--name-only', `${HEAD_SHA}`, `${dir}/`).split('\n'),
  ])
  for (const path of [...files].filter((p) => p.endsWith('.md'))) {
    // On main: a post without an id is not anyone's to claim.
    const before = show(BASE_SHA, path)
    if (before !== null && githubOf(before) !== AUTHOR_ID) {
      problems.push(`${path} is another author's post on main, not yours (GitHub id ${AUTHOR_ID}).`)
      continue
    }
    const after = show(HEAD_SHA, path)
    if (after === null) continue
    const id = githubOf(after)
    if (id === null) {
      problems.push(`${path} has no \`github:\` line. Add \`github: ${AUTHOR_ID}\` (your GitHub id) to its header.`)
    } else if (id !== AUTHOR_ID) {
      problems.push(`${path} says it is by GitHub id ${id}, not yours (${AUTHOR_ID}).`)
    }
  }
}

if (problems.length) {
  for (const p of problems) console.log(`::error::${p}`)
  console.log('A post you did not write can be changed by a maintainer; say what to change in an issue.')
  process.exit(1)
}
console.log(`Every post changed here is by ${AUTHOR_LOGIN} (${AUTHOR_ID}).`)
