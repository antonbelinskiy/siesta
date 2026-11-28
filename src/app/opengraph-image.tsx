import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";

export const alt = "Сієста — туристична агенція у Хмельницькому";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The logo is drawn as outlines, so the image needs no font files.
// It is a copy of brand/logo/siesta-logo.svg: copy it again if the logo changes.
const LOGO = join(process.cwd(), "src/app/_seo/logo.svg");
const LOGO_RATIO = 992.5 / 781.4;
const LOGO_HEIGHT = 400;

// Cached for good, so the file is read once, at build time, and the image is
// served as a static file instead of being drawn on every request.
async function loadLogo() {
  "use cache";
  cacheLife("max");
  return readFile(LOGO, "base64");
}

/** Share image for links to the site: the logo on brand navy. */
export default async function Image() {
  const logo = await loadLogo();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 80% 0%, #0e3b6e 0%, #082c54 45%, #04152b 100%)",
        }}
      >
        <img
          alt=""
          src={`data:image/svg+xml;base64,${logo}`}
          width={Math.round(LOGO_HEIGHT * LOGO_RATIO)}
          height={LOGO_HEIGHT}
        />
      </div>
    ),
    size,
  );
}
