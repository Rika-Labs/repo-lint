import { describe, expect, test } from "bun:test";
import { validateCase, suggestCase, getCaseName, isHiddenFile } from "../src/core/case.js";

describe("isHiddenFile", () => {
  test("detects hidden files", () => {
    expect(isHiddenFile(".gitignore")).toBe(true);
    expect(isHiddenFile(".env")).toBe(true);
    expect(isHiddenFile(".DS_Store")).toBe(true);
    expect(isHiddenFile(".eslintrc.json")).toBe(true);
    expect(isHiddenFile("..hidden")).toBe(true);
  });

  test("detects non-hidden files", () => {
    expect(isHiddenFile("index.ts")).toBe(false);
    expect(isHiddenFile("my-file.ts")).toBe(false);
    expect(isHiddenFile("README.md")).toBe(false);
  });
});

describe("validateCase", () => {
  test("hidden files are exempt from case validation", () => {
    // All hidden files should pass any case style
    expect(validateCase(".gitignore", "kebab")).toBe(true);
    expect(validateCase(".DS_Store", "kebab")).toBe(true);
    expect(validateCase(".env", "kebab")).toBe(true);
    expect(validateCase(".eslintrc.json", "kebab")).toBe(true);
    expect(validateCase(".gitignore", "pascal")).toBe(true);
    expect(validateCase(".DS_Store", "snake")).toBe(true);
  });

  test("validates kebab-case", () => {
    expect(validateCase("my-component", "kebab")).toBe(true);
    expect(validateCase("my-component.ts", "kebab")).toBe(true);
    expect(validateCase("MyComponent", "kebab")).toBe(false);
    expect(validateCase("my_component", "kebab")).toBe(false);
  });

  test("validates snake_case", () => {
    expect(validateCase("my_component", "snake")).toBe(true);
    expect(validateCase("my_component.ts", "snake")).toBe(true);
    expect(validateCase("my-component", "snake")).toBe(false);
  });

  test("validates camelCase", () => {
    expect(validateCase("myComponent", "camel")).toBe(true);
    expect(validateCase("myComponent.ts", "camel")).toBe(true);
    expect(validateCase("MyComponent", "camel")).toBe(false);
  });

  test("validates PascalCase", () => {
    expect(validateCase("MyComponent", "pascal")).toBe(true);
    expect(validateCase("MyComponent.tsx", "pascal")).toBe(true);
    expect(validateCase("myComponent", "pascal")).toBe(false);
  });

  test("any case always passes", () => {
    expect(validateCase("anything", "any")).toBe(true);
    expect(validateCase("ANY_THING", "any")).toBe(true);
  });

  test("handles multiple extensions", () => {
    expect(validateCase("my-component.test.ts", "kebab")).toBe(true);
    expect(validateCase("MyComponent.test.tsx", "pascal")).toBe(true);
  });
});

describe("suggestCase", () => {
  test("suggests kebab-case", () => {
    expect(suggestCase("MyComponent.ts", "kebab")).toBe("my-component.ts");
  });

  test("suggests snake_case", () => {
    expect(suggestCase("MyComponent.ts", "snake")).toBe("my_component.ts");
  });

  test("keeps an acronym together before the next word", () => {
    expect(suggestCase("XMLParser.ts", "kebab")).toBe("xml-parser.ts");
    expect(suggestCase("HTMLElement", "snake")).toBe("html_element");
    expect(suggestCase("parseHTTPResponse.ts", "kebab")).toBe("parse-http-response.ts");
    expect(suggestCase("parseHTTPResponse.ts", "snake")).toBe("parse_http_response.ts");
    expect(suggestCase("getURL.ts", "kebab")).toBe("get-url.ts");
  });

  test("lowercases the initial acronym in camelCase suggestions", () => {
    expect(suggestCase("XMLParser.ts", "camel")).toBe("xmlParser.ts");
    expect(suggestCase("URL.ts", "camel")).toBe("url.ts");
    expect(suggestCase("HTTP-client.ts", "camel")).toBe("httpClient.ts");
    expect(suggestCase("XMLParser.ts", "pascal")).toBe("XMLParser.ts");
  });

  test("preserves explicit word boundaries after an initial acronym", () => {
    expect(suggestCase("X-API.ts", "camel")).toBe("xAPI.ts");
    expect(suggestCase("A-B.ts", "camel")).toBe("aB.ts");
    expect(suggestCase("XML_HTTP.ts", "camel")).toBe("xmlHTTP.ts");
    expect(suggestCase("X_api.ts", "camel")).toBe("xApi.ts");
  });

  test("suggests camelCase", () => {
    expect(suggestCase("my-component.ts", "camel")).toBe("myComponent.ts");
  });

  test("suggests PascalCase", () => {
    expect(suggestCase("my-component.ts", "pascal")).toBe("MyComponent.ts");
  });
});

describe("getCaseName", () => {
  test("returns readable names", () => {
    expect(getCaseName("kebab")).toBe("kebab-case");
    expect(getCaseName("snake")).toBe("snake_case");
    expect(getCaseName("camel")).toBe("camelCase");
    expect(getCaseName("pascal")).toBe("PascalCase");
  });
});
