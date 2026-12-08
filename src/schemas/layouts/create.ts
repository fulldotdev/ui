import { z } from "astro/zod"
import { type SchemaContext } from "astro:content"

import { baseSchema } from "@/schemas/layouts/base"

export const createSchema = (ctx: SchemaContext) => baseSchema(ctx)

export type CreateSchema = z.infer<ReturnType<typeof createSchema>>
