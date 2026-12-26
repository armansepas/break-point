import { defineDocs } from "fumadocs-mdx/macro";
import { loader } from "fumadocs-core/source";
import { z } from "zod";

export const docs = defineDocs({
  dir: "../../content/notes",
  docs: {
    schema: z.object({
      id: z.string().optional(),
      title: z.string(),
      description: z.string().optional(),
      type: z.string().optional(),
      status: z.string().optional(),
      levels: z.array(z.string()).optional(),
      tags: z.array(z.string()).optional(),
    }),
  },
});

export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
});

const citations = defineDocs({
  dir: "../../content/sources",
  docs: {
    schema: z.object({
      id: z.string(),
      title: z.string(),
      description: z.string().optional(),
    }),
  },
});
export const references = loader({
  baseUrl: "/docs/sources",
  source: citations.toFumadocsSource(),
});
