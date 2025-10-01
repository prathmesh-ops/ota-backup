// pages/api/og.js
import { ImageResponse } from "@vercel/og";
import Image from "next/image";

export default async function handler(req, res) {
  const { title, description, thumbnailUrl } = req.query;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          backgroundColor: "white",
          padding: 20,
        }}
      >
        <div
          style={{
            width: "100%",
            position: "relative",
            borderRadius: 10,
            overflow: "hidden",
          }}
        >
          <Image
            src={thumbnailUrl}
            alt={title}
            fill
            style={{ objectFit: "cover" }}
            sizes="100vw"
            loading="lazy"
            unoptimized
          />
        </div>
        <h1 style={{ fontSize: 40, marginTop: 20 }}>{title}</h1>
        <p style={{ fontSize: 24, marginTop: 10 }}>{description}</p>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
