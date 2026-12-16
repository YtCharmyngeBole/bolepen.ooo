import path from "node:path";

import type { GetImageResult } from "astro";
import { getImage } from "astro:assets";

// Directory of this module relative to the project root. Glob keys are relative
// to this module's source location, which stays the same in dev and in bundled
// production builds (unlike `import.meta.url`).
const MODULE_DIR = "src/utils";

const imagePaths = import.meta.glob(
  [
    "../../**/*.{apng,avif,gif,jfif,jpg,jpeg,pjpeg,pjpg,png,svg,webp}",
    "!../../node_modules/**/*",
    "!../../vendor/**/*",
  ],
  {
    import: "default",
  },
);

/**
 * Loads and optimizes an image given its path relative to the project root,
 * such as `src/images/ogimage.png`. Returns `null` when no such image exists.
 */
export async function loadImageDynamic(
  src: string,
): Promise<GetImageResult | null> {
  const targetPath = path.posix.normalize(src);
  for (const globKey in imagePaths) {
    const candidatePath = path.posix.join(MODULE_DIR, globKey);
    if (candidatePath === targetPath) {
      const content = await imagePaths[globKey]();
      // @ts-ignore
      return await getImage({ src: content });
    }
  }
  return null;
}
