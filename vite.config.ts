import { defineConfig } from "vite-plus";

export default defineConfig({
  test: {
    environment: "jsdom",
  },
  pack: {
    entry: {
      index: "src/index.ts",
      "react/index": "src/react/index.ts",
    },
    dts: true,
    format: ["esm"],
    platform: "neutral",
  },
});
