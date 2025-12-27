// A tiny PostCSS plugin that converts CSS spring() calls into the string
// produced by motion's spring() utility

import valueParser from "postcss-value-parser";
import { spring as motionSpring } from "motion";
import type { Plugin } from "postcss";

function parseTimeToS(raw: string) {
  // Accept values like 250ms or 0.25s
  const trimmed = String(raw).trim().toLowerCase();
  const n = parseFloat(trimmed);
  if (trimmed.endsWith("ms")) {
    return n / 1000;
  }
  return n;
}

const FN_REGEX = /spring(?:-timing-function|-duration)?\(/;

/**
 * @returns {import('postcss').Plugin}
 */
export default () =>
  ({
    postcssPlugin: "postcss-motion-spring",
    Declaration(decl) {
      if (!decl.value || !FN_REGEX.test(decl.value)) return;

      const parsed = valueParser(decl.value);
      let didChange = false;

      parsed.walk((node) => {
        if (node.type !== "function") return;

        const fnName = node.value;
        if (
          fnName !== "spring" &&
          fnName !== "spring-duration" &&
          fnName !== "spring-timing-function"
        ) {
          return;
        }

        // Expect spring(<time>,[<bounce>]) where bounce is 0..1
        const args = node.nodes
          .filter((n) => n.type === "word")
          .map((n) => n.value);
        const spring = motionSpring(
          parseTimeToS(args[0]),
          args.length > 1 ? parseFloat(args[1]) : 0
        ).toString();

        if (fnName === "spring") {
          // @ts-expect-error
          node.type = "word";
          node.value = spring;
        } else if (fnName === "spring-duration") {
          // @ts-expect-error
          node.type = "word";
          node.value = spring.match(/^(.*?ms)/)?.[1] || "";
        } else if (fnName === "spring-timing-function") {
          // @ts-expect-error
          node.type = "word";
          node.value = spring.match(/^(?:.*?ms)\s(.*)$/)?.[1] || "";
        }

        didChange = true;
      });

      if (didChange) {
        decl.value = parsed.toString();
      }
    },
  } satisfies Plugin);

export const postcss = true;
