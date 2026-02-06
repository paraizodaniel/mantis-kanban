import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { request as httpsRequest } from 'https'
import { request as httpRequest } from 'http'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'mantis-proxy',
      configureServer(server) {
        // Custom middleware to proxy /api/mantis/* requests to the real Mantis server.
        // Reads the target URL from the X-Mantis-Url header sent by the frontend,
        // allowing dynamic routing to any Mantis instance without CORS issues.
        server.middlewares.use('/api/mantis', (req, res) => {
          // Handle CORS preflight requests
          if (req.method === 'OPTIONS') {
            res.writeHead(204, {
              'access-control-allow-origin': '*',
              'access-control-allow-methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
              'access-control-allow-headers': 'Authorization, Content-Type, X-Mantis-Url',
              'access-control-max-age': '86400',
            })
            res.end()
            return
          }

          const mantisUrl = req.headers['x-mantis-url']
          if (!mantisUrl) {
            res.writeHead(400, { 'Content-Type': 'text/plain' })
            res.end('Missing X-Mantis-Url header')
            return
          }

          const rewrittenPath = req.url || '/'
          const target = `${mantisUrl.replace(/\/+$/, '')}/api/rest${rewrittenPath}`

          let parsed
          try {
            parsed = new URL(target)
          } catch {
            res.writeHead(400, { 'Content-Type': 'text/plain' })
            res.end('Invalid Mantis URL')
            return
          }

          const isHttps = parsed.protocol === 'https:'
          const doRequest = isHttps ? httpsRequest : httpRequest

          // Forward relevant headers, replacing host
          const fwdHeaders = {}
          for (const [key, val] of Object.entries(req.headers)) {
            if (['x-mantis-url', 'host', 'connection', 'origin', 'referer'].includes(key)) continue
            fwdHeaders[key] = val
          }
          fwdHeaders['host'] = parsed.host

          const proxyReq = doRequest(parsed, {
            method: req.method,
            headers: fwdHeaders,
            rejectUnauthorized: false,
          }, (proxyRes) => {
            // Add CORS headers so the browser accepts the response
            const responseHeaders = { ...proxyRes.headers }
            responseHeaders['access-control-allow-origin'] = '*'
            responseHeaders['access-control-allow-headers'] = '*'
            res.writeHead(proxyRes.statusCode, responseHeaders)
            proxyRes.pipe(res)
          })

          proxyReq.on('error', (e) => {
            res.writeHead(502, { 'Content-Type': 'text/plain' })
            res.end('Proxy error: ' + e.message)
          })

          req.pipe(proxyReq)
        })
      }
    }
  ],
  server: {
    port: 3000,
  }
})
