import { z } from 'zod'

const postSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  body: z.string().optional().default(''),
})

const postsSchema = z.array(postSchema).max(20)

export async function fetchExternalPosts({ signal, limit = 6 } = {}) {
  const configuredUrl = import.meta.env.VITE_API_BASE_URL
  const baseUrl = configuredUrl || 'https://jsonplaceholder.typicode.com'
  let url

  try {
    url = new URL('/posts', `${baseUrl.replace(/\/$/, '')}/`)
  } catch {
    throw new Error('The external API URL is invalid.')
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('The external API must use HTTP or HTTPS.')
  }

  url.searchParams.set('_limit', String(Math.min(Math.max(limit, 1), 20)))

  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`The external API returned status ${response.status}.`)
  }

  const json = await response.json()
  const result = postsSchema.safeParse(json)
  if (!result.success) {
    throw new Error('The external API returned an unexpected response.')
  }

  return result.data
}
