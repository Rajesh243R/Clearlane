import {
  getBackFallbackPath,
  shouldShowBackButton,
} from "./backNavigation";

describe("getBackFallbackPath", () => {
  test("sends guests from the landing page to sign in", () => {
    expect(getBackFallbackPath("/", null)).toBe("/login");
  });

  test("sends authenticated users to their role home when directly opened", () => {
    expect(getBackFallbackPath("/home", "admin")).toBe("/admin");
    expect(getBackFallbackPath("/", "user")).toBe("/dashboard");
  });

  test("uses a relevant fallback for pages without browser history", () => {
    expect(getBackFallbackPath("/register", null)).toBe("/login");
    expect(getBackFallbackPath("/detect", "admin")).toBe("/admin");
    expect(getBackFallbackPath("/payment", "user")).toBe("/dashboard");
  });

  test("hides the back button on landing and user dashboard routes", () => {
    expect(shouldShowBackButton("/")).toBe(false);
    expect(shouldShowBackButton("/home")).toBe(false);
    expect(shouldShowBackButton("/dashboard")).toBe(false);
    expect(shouldShowBackButton("/admin")).toBe(true);
    expect(shouldShowBackButton("/register")).toBe(true);
  });
});
