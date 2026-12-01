import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'

const root = resolve(process.cwd(), 'ui')
const port = Number(process.env.PORT || 4173)

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2'
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://localhost:${port}`)
    let pathname = decodeURIComponent(url.pathname)

    if (pathname === '/space/sdk/space-client@1.5.1.js') {
      pathname = '/mock/space-client.js'
    }
    if (pathname === '/') pathname = '/index.html'

    const file = normalize(join(root, pathname))
    if (!file.startsWith(root)) {
      response.writeHead(403)
      response.end('forbidden')
      return
    }

    const content = await readFile(file)
    response.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    })
    response.end(content)
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    response.end('not found')
  }
})

server.listen(port, () => {
  console.log(`preview http://localhost:${port}/`)
})