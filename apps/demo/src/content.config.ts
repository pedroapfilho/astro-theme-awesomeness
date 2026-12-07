import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { postSchema } from "astro-awesomeness/content";

const posts = defineCollection({
  loader: glob({
    base: `./src/content/${process.env.DEMO_DATA ?? "posts"}`,
    pattern: "**/*.{md,mdx}",
  }),
  schema: postSchema,
});

const collections = { posts };

export { collections };
