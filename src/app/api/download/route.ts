import fs from "fs";
import path from "path";

export async function GET() {
  const filePath = path.join(process.cwd(), "out", "video.mp4");

  if (!fs.existsSync(filePath)) {
    return new Response("No rendered video found. Please render first.", {
      status: 404,
    });
  }

  const fileBuffer = fs.readFileSync(filePath);
  const size = fileBuffer.byteLength;

  return new Response(fileBuffer.buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "video/mp4",
      "Content-Length": String(size),
      "Content-Disposition": 'attachment; filename="artiologi-promo.mp4"',
      "Cache-Control": "no-store",
    },
  });
}
