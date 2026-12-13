import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

const styles = {
  sm: "cn-heading-sm",
  default: "cn-heading-default",
  lg: "cn-heading-lg",
  xl: "cn-heading-xl",
}

function Heading({
  className,
  size = "default",
  render,
  ...props
}: useRender.ComponentProps<"h2"> & { size?: keyof typeof styles }) {
  return useRender({
    defaultTagName: "h2",
    props: mergeProps<"h2">(
      {
        className: cn(
          "cn-heading font-heading text-balance wrap-anywhere text-foreground",
          styles[size],
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "heading", size },
  })
}

export { Heading }
