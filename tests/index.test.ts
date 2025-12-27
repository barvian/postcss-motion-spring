import { expect, test, describe } from "vitest";
import postcss from "postcss";
import plugin from "../src";
import { spring } from "motion";

async function process(css: string) {
  const result = await postcss([plugin()]).process(css, { from: undefined });
  return result.css;
}

describe("postcss-motion-spring", () => {
  describe("spring()", () => {
    test("converts spring with duration in ms", async () => {
      const input = `.box { transition: transform spring(250ms); }`;
      const output = await process(input);
      expect(output).toContain(spring(0.25, 0).toString());
    });

    test("converts spring with duration in seconds", async () => {
      const input = `.box { transition: transform spring(0.25s); }`;
      const output = await process(input);
      expect(output).toContain(spring(0.25, 0).toString());
    });

    test("converts multiple spring calls", async () => {
      const input = `.box { transition: translate spring(250ms), scale spring(300ms, 0.3); }`;
      const output = await process(input);
      expect(output).toContain(spring(0.25, 0).toString());
      expect(output).toContain(spring(0.3, 0.3).toString());
    });

    test("converts spring with bounce parameter", async () => {
      const input = `.box { transition: transform spring(300ms, 0.3); }`;
      const output = await process(input);
      expect(output).toContain(spring(0.3, 0.3).toString());
    });

    test("handles uppercase MS unit", async () => {
      const input = `.box { transition: transform spring(250MS); }`;
      const output = await process(input);
      expect(output).toContain("linear(");
    });
  });

  describe("spring-duration()", () => {
    test("extracts only the duration part", async () => {
      const input = `.box { transition-duration: spring-duration(300ms); }`;
      const output = await process(input);
      expect(output).toMatch(/\d+ms/);
      expect(output).not.toContain("linear(");
      expect(output).not.toContain("spring-duration(");
    });

    test("extracts duration with bounce parameter", async () => {
      const input = `.box { transition-duration: spring-duration(300ms, 0.4); }`;
      const output = await process(input);
      expect(output).toMatch(/\d+ms/);
    });
  });

  describe("spring-timing-function()", () => {
    test("extracts only the timing function part", async () => {
      const input = `.box { transition-timing-function: spring-timing-function(300ms); }`;
      const output = await process(input);
      expect(output).toContain("linear(");
    });

    test("extracts timing function with bounce parameter", async () => {
      const input = `.box { animation-timing-function: spring-timing-function(400ms, 0.2); }`;
      const output = await process(input);
      expect(output).toContain("linear(");
    });
  });
});
