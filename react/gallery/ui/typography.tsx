import * as React from "react"

import { Typography } from "@/components/ui/typography"

function Example({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      <div className="flex flex-wrap items-start gap-4">{children}</div>
    </section>
  )
}

export default function Demo() {
  return (
    <div className="flex flex-col gap-10 p-6">
      <Example title="Prose from plain HTML">
        <Typography render={<article />} className="max-w-prose">
          <h2>Ship content pages faster</h2>
          <p>
            Typography styles the HTML inside it, such as Markdown output, with{" "}
            <a href="#/ui/typography">links</a>, <code>inline code</code> and
            lists.
          </p>
          <ul>
            <li>Headings, paragraphs and lists</li>
            <li>Tables and quotes</li>
          </ul>
          <blockquote>Good defaults let the content lead.</blockquote>
        </Typography>
      </Example>
      <Example title="Sizes">
        <Typography size="sm" className="max-w-xs">
          <p>Small prose for sidebars and captions.</p>
        </Typography>
        <Typography size="lg" className="max-w-xs">
          <p>Large prose for long reads.</p>
        </Typography>
      </Example>
    </div>
  )
}
