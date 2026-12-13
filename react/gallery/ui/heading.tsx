import * as React from "react"

import { Heading } from "@/components/ui/heading"

export default function Demo() {
  return (
    <div className="w-full px-6 py-8">
      <div className="flex flex-col gap-4">
        <Heading size="xl">Selected work</Heading>
        <Heading render={<h3 />} size="sm">
          Recent projects
        </Heading>
      </div>
    </div>
  )
}
