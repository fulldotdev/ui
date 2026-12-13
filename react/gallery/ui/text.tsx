import * as React from "react"

import { Text } from "@/components/ui/text"

export default function Demo() {
  return (
    <div className="w-full px-6 py-8">
      <div className="flex flex-col gap-3">
        <Text variant="lead">New work from the studio.</Text>
        <Text>Visit the exhibition this month.</Text>
        <Text variant="small">Gallery 2, first floor</Text>
        <Text variant="muted">Open Tuesday to Sunday</Text>
      </div>
    </div>
  )
}
