import esbuild from "esbuild";

const pathPrefix = process.env.PATH_PREFIX || "/trojan-world-books/";

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/images");
  // eleventyConfig.addPassthroughCopy("src/admin");

  eleventyConfig.on("eleventy.before", async () => {
    await esbuild.build({
      entryPoints: ["src/ts/main.ts"],
      bundle: true,
      format: "esm",
      outfile: "_site/js/main.js",
    });
  });

  eleventyConfig.on("eleventy.before", async () => {
    await esbuild.build({
      entryPoints: ["src/admin/cms.js"],
      bundle: true,
      format: "esm",
      outfile: "_site/admin/cms.js",
    });
  });

  return {
    pathPrefix,
    dir: {
      input: "src",
      output: "_site",
    },
  };
}
