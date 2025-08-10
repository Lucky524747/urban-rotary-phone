
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');
const cors = require('cors');
const { URL } = require('url');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and serve static files
app.use(cors());
app.use(express.static('.'));

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Proxy route - fixed implementation
app.get('/proxy/:encodedUrl', (req, res) => {
  try {
    const targetUrl = decodeURIComponent(req.params.encodedUrl);
    console.log('Proxying to:', targetUrl);
    
    // Validate URL format
    let parsedUrl;
    try {
      parsedUrl = new URL(targetUrl);
    } catch (urlError) {
      return res.status(400).send(`
        <html>
          <body style="background: #000; color: #fff; font-family: Arial, sans-serif; padding: 20px;">
            <h2>Invalid URL Format</h2>
            <p>The URL "${targetUrl}" is not valid.</p>
            <button onclick="window.parent.closeProxy()">Go Back</button>
          </body>
        </html>
      `);
    }
    
    // Only allow HTTP and HTTPS
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return res.status(400).send(`
        <html>
          <body style="background: #000; color: #fff; font-family: Arial, sans-serif; padding: 20px;">
            <h2>Invalid Protocol</h2>
            <p>Only HTTP and HTTPS protocols are supported.</p>
            <button onclick="window.parent.closeProxy()">Go Back</button>
          </body>
        </html>
      `);
    }

    // Create and use proxy middleware
    const proxyMiddleware = createProxyMiddleware({
      target: `${parsedUrl.protocol}//${parsedUrl.host}`,
      changeOrigin: true,
      followRedirects: true,
      secure: false,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      pathRewrite: (path, req) => {
        // Remove the proxy prefix and return the original path
        const originalPath = parsedUrl.pathname + parsedUrl.search + parsedUrl.hash;
        return originalPath || '/';
      },
      onError: (err, req, res) => {
        console.error('Proxy error:', err.message);
        res.status(502).send(`
          <html>
            <body style="background: #000; color: #fff; font-family: Arial, sans-serif; padding: 20px;">
              <h2>Connection Error</h2>
              <p>Unable to connect to "${targetUrl}"</p>
              <p>Error: ${err.message}</p>
              <button onclick="window.parent.closeProxy()">Go Back</button>
            </body>
          </html>
        `);
      },
      onProxyRes: (proxyRes, req, res) => {
        // Remove headers that prevent framing
        delete proxyRes.headers['x-frame-options'];
        delete proxyRes.headers['content-security-policy'];
        delete proxyRes.headers['x-content-type-options'];
        
        // Add CORS headers
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = '*';
      }
    });

    proxyMiddleware(req, res, (err) => {
      if (err) {
        console.error('Middleware error:', err);
        res.status(500).send(`
          <html>
            <body style="background: #000; color: #fff; font-family: Arial, sans-serif; padding: 20px;">
              <h2>Proxy Error</h2>
              <p>An error occurred while trying to load "${targetUrl}"</p>
              <button onclick="window.parent.closeProxy()">Go Back</button>
            </body>
          </html>
        `);
      }
    });

  } catch (error) {
    console.error('General proxy error:', error);
    res.status(500).send(`
      <html>
        <body style="background: #000; color: #fff; font-family: Arial, sans-serif; padding: 20px;">
          <h2>Server Error</h2>
          <p>An unexpected error occurred.</p>
          <button onclick="window.parent.closeProxy()">Go Back</button>
        </body>
      </html>
    `);
  }
});

// Handle 404s
app.use('*', (req, res) => {
  res.status(404).send(`
    <html>
      <body style="background: #000; color: #fff; font-family: Arial, sans-serif; padding: 20px;">
        <h2>Page Not Found</h2>
        <p>The requested page was not found.</p>
      </body>
    </html>
  `);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`EduProxy server running on port ${PORT}`);
  console.log(`Access your proxy at: http://0.0.0.0:${PORT}`);
});
