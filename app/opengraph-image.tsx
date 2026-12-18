import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "DrLee.ai. Stop consuming. Start building.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          backgroundColor: "#0D1117",
          backgroundImage: "linear-gradient(130deg, #0D1117 40%, #1A184C 75%, #544AE9 130%)",
          color: "#E6EDF3",
        }}
      >
        <div style={{ fontSize: 40, display: "flex" }}>DrLee.ai</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 110, letterSpacing: -5, lineHeight: 1 }}>
          <span>Stop consuming.</span>
          <span style={{ color: "#61D8FE" }}>Start building.</span>
        </div>
        <div style={{ fontSize: 36, color: "#C3CBD4", display: "flex" }}>If you can describe it, you can build it.</div>
      </div>
    ),
    size
  );
}
