const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 8000;
const server = http.createServer((req, res) => {
    // Parse URL and remove query parameters
    const parsedUrl = url.parse(req.url);
    let pathname = parsedUrl.pathname;
    
    let filePath = path.join(__dirname, pathname === '/' ? 'index.html' : pathname);
    
    // Get the file extension
    const ext = path.extname(filePath).toLowerCase();
    
    // Set content type
    let contentType = 'text/html';
    switch(ext) {
        case '.js': contentType = 'text/javascript'; break;
        case '.css': contentType = 'text/css'; break;
        case '.json': contentType = 'application/json'; break;
        case '.png': contentType = 'image/png'; break;
        case '.jpg': contentType = 'image/jpg'; break;
        case '.gif': contentType = 'image/gif'; break;
        case '.svg': contentType = 'image/svg+xml'; break;
    }
    
    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, {'Content-Type': 'text/html'});
            res.end('<h1>404 - File not found</h1>');
            console.log(`404: ${filePath}`);
            return;
        }
        
        res.writeHead(200, {'Content-Type': contentType});
        res.end(data);
        console.log(`200: ${filePath}`);
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
    console.log('Press Ctrl+C to stop the server');
});
