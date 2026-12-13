import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

const styles = {
  default: "cn-text-default",
  lead: "cn-text-lead text-balance text-muted-foreground",
  small: "cn-text-small",
  muted: "cn-text-muted text-muted-foreground",
}

function Text({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"p"> & { variant?: keyof typeof styles }) {
  return useRender({
    defaultTagName: "p",
    props: mergeProps<"p">(
      { className: cn("wrap-anywhere", styles[variant], className) },
      props
    ),
    render,
    state: { slot: "text", variant },
  })
}

export { Text }
