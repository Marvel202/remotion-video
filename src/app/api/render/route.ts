import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { COMP_NAME } from "../../../../types/constants";
import { formatSSE, type RenderProgress } from "./helpers";

// Render locally using Remotion CLI directly (no Vercel sandbox needed)
function renderLocally(
  outPath: string,
  onProgress: (progress: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      "npx",
      ["remotion", "render", COMP_NAME, outPath, "--props={}"],
      { cwd: process.cwd() },
    );

    proc.stdout.on("data", (data: Buffer) => {
      const text = data.toString();
      // Parse Remotion progress: "Rendering frame 120/300"
      const match = text.match(/(\d+)\/(\d+)/);
      if (match) {
        onProgress(parseInt(match[1]) / parseInt(match[2]));
      }
    });

    proc.stderr.on("data", (data: Buffer) => {
      const text = data.toString();
      const match = text.match(/(\d+)\/(\d+)/);
      if (match) {
        onProgress(parseInt(match[1]) / parseInt(match[2]));
      }
    });

    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Remotion render exited with code ${code}`));
    });
  });
}

export async function POST(req: Request) {
  const encoder = new TextEncoder();
  const stream = new TransformStream();
  const writer = stream.writable.getWriter();

  await req.json(); // consume body (inputProps unused for local render)

  const send = async (message: RenderProgress) => {
    await writer.write(encoder.encode(formatSSE(message)));
  };

  const runRender = async () => {
    try {
      const outDir = path.join(process.cwd(), "out");
      fs.mkdirSync(outDir, { recursive: true });
      const outPath = path.join(outDir, "video.mp4");

      await send({ type: "phase", phase: "Rendering video...", progress: 0.05 });

      await renderLocally(outPath, async (progress) => {
        await send({
          type: "phase",
          phase: "Rendering video...",
          progress: 0.05 + progress * 0.9,
        });
      });

      await send({ type: "phase", phase: "Done!", progress: 1 });

      const size = fs.statSync(outPath).size;
      await send({ type: "done", url: "/api/download", size });
    } catch (err) {
      console.error(err);
      await send({ type: "error", message: (err as Error).message });
    } finally {
      await writer.close();
    }
  };

  runRender();

  return new Response(stream.readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
