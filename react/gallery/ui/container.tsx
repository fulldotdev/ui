import * as React from "react"

import { Container } from "@/components/ui/container"

export default function Demo() {
  return (
    <div className="w-full py-8">
      <Container>
        <div className="rounded-lg border border-dashed p-6">
          Content aligned with the rest of the page.
        </div>
      </Container>
    </div>
  )
}
