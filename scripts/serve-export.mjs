import { createServer } from "node:http";
import { stat, readFile } from "node:fs/promises";
import { basename, extname, resolve, sep } from "node:path";

export const mime = {".html":"text/html; charset=utf-8",".txt":"text/plain; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json",".xml":"application/xml",".svg":"image/svg+xml",".webp":"image/webp",".png":"image/png",".woff2":"font/woff2",".woff":"font/woff",".webmanifest":"application/manifest+json"};
export function createStaticServer({base="",root="out",other=null}={}) {
  const baseFolder=resolve(root);
  return createServer(async (request,response)=>{
    try {
      const url=new URL(request.url,"http://127.0.0.1");
      if(base && url.pathname===base){response.writeHead(308,{location:base+"/"}).end();return;}
      if(base && !url.pathname.startsWith(base+"/")){
        if(other&&url.pathname===base.split("/").slice(0,-1).join("/")+"/"){response.writeHead(200,{"content-type":"text/html"}).end(other);return;}
        response.writeHead(404).end();return;
      }
      const remainder=decodeURIComponent(url.pathname.slice(base.length));
      let file=resolve(baseFolder,"."+remainder);
      if(file!==baseFolder&&!file.startsWith(baseFolder+sep)){response.writeHead(400).end();return;}
      const status=await stat(file);
      if(status.isDirectory()){
        if(!url.pathname.endsWith("/")){response.writeHead(308,{location:url.pathname+"/"+url.search}).end();return;}
        file=resolve(file,"index.html");
      }
      const type=mime[extname(file)]||"application/octet-stream";
      const body=await readFile(file);
      response.writeHead(200,{"content-type":type,"content-length":body.length});
      if(request.method==="HEAD")response.end();else response.end(body);
    }catch{
      response.writeHead(404,{"content-type":"text/plain"}).end("Missing static file");
    }
  });
}
if(process.argv[1]&&basename(process.argv[1])==="serve-export.mjs"){
  const base=process.env.NEXT_PUBLIC_BASE_PATH||"";
  createStaticServer({base}).listen(Number(process.env.MANABI_PORT||4138),"127.0.0.1",function(){console.log(`http://127.0.0.1:${this.address().port}${base}/`);});
}
