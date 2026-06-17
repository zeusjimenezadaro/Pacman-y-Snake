const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3011;
const publicPath = __dirname;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8"
};

// Servidor Node simple para abrir el proyecto sin usar herramientas externas.
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const requestedPath = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const safePath = path.normalize(requestedPath).replace(/^([/\\])+/, "");
  const filePath = path.join(publicPath, safePath);
  const relativePath = path.relative(publicPath, filePath);

  // Evita que una URL intente leer archivos fuera de la carpeta del proyecto.
  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Acceso no permitido");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Archivo no encontrado");
      return;
    }

    const extension = path.extname(filePath);
    res.writeHead(200, { "Content-Type": mimeTypes[extension] || "text/plain; charset=utf-8" });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`Laberinto Gloton disponible en http://localhost:${PORT}`);
});
