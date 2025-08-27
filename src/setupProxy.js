const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'https://sandbox.yayawallet.com',
      changeOrigin: true,
      secure: true,
      onProxyReq: (proxyReq, req, res) => {
        // Remove headers that might cause issues
        proxyReq.removeHeader('origin');
        proxyReq.removeHeader('referer');
        
        // Forward necessary headers from the original request
        const headersToForward = ['content-type', 'accept', 'authorization', 'yaya-api-key', 'yaya-signature', 'yaya-timestamp'];
        headersToForward.forEach(key => {
          if (req.headers[key]) {
            proxyReq.setHeader(key, req.headers[key]);
          }
        });
        
        // Log the proxied request for debugging
        console.log('Proxying request:', req.method, req.url);
      },
      onProxyRes: (proxyRes, req, res) => {
        // Add CORS headers to the response
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, YAYA-API-KEY, YAYA-SIGNATURE, YAYA-TIMESTAMP');
      },
      onError: (err, req, res) => {
        console.error('Proxy error:', err);
        res.status(500).json({ error: 'Proxy error', message: err.message });
      },
      logLevel: 'debug'
    })
  );
};
