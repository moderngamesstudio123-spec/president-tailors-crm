import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ size: string }> }
) {
  const { size } = await context.params;
  const dim = size === "512" ? 512 : 192;
  const fontSize = Math.round(dim * 0.42);
  const radius = Math.round(dim * 0.22);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
          borderRadius: `${radius}px`,
          color: "#ffffff",
          fontWeight: 800,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize, lineHeight: 1 }}>PT</div>
      </div>
    ),
    { width: dim, height: dim }
  );
}
