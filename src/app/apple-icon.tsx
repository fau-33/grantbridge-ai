import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 42,
          background: "#050B08",
          border: "4px solid #1A2F24",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="132" height="132" viewBox="0 0 36 36" fill="none">
          <path
            d="M27.5 8.5C18.2 8.5 11.2 12.9 9.2 21.8C8.8 23.6 8.8 25.3 9.1 26.9C10.7 27.2 12.4 27.2 14.2 26.8C23.1 24.8 27.5 17.8 27.5 8.5Z"
            fill="rgba(32,189,128,0.18)"
            stroke="#57DCA0"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M27.5 8.5L17.6 18.4L14.2 26.8"
            stroke="#20BD80"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 27.5L22.5 13.5"
            stroke="#57DCA0"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M15.5 20.5L13.5 15.5"
            stroke="#20BD80"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M19.5 16.5L23.5 17.5"
            stroke="#20BD80"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    size,
  );
}
