import { afterEach, describe, expect, it } from "vitest";
import {
  createSessionToken,
  isAdminPasswordConfigured,
  isValidAdminPassword,
  isValidSessionToken,
} from "./auth";

const ORIGINAL_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

afterEach(() => {
  if (ORIGINAL_ADMIN_PASSWORD === undefined) {
    delete process.env.ADMIN_PASSWORD;
  } else {
    process.env.ADMIN_PASSWORD = ORIGINAL_ADMIN_PASSWORD;
  }
});

describe("admin password configuration", () => {
  it("rejects login and sessions when ADMIN_PASSWORD is missing", async () => {
    delete process.env.ADMIN_PASSWORD;

    expect(isAdminPasswordConfigured()).toBe(false);
    expect(isValidAdminPassword("any-password")).toBe(false);
    expect(await isValidSessionToken("1.abc")).toBe(false);
    await expect(createSessionToken()).rejects.toThrow("ADMIN_PASSWORD non è configurata");
  });

  it("rejects login and sessions when ADMIN_PASSWORD is blank", () => {
    process.env.ADMIN_PASSWORD = "   ";

    expect(isAdminPasswordConfigured()).toBe(false);
    expect(isValidAdminPassword("any-password")).toBe(false);
  });

  it("accepts only the password configured in ADMIN_PASSWORD", async () => {
    process.env.ADMIN_PASSWORD = "configured-admin-secret";

    expect(isAdminPasswordConfigured()).toBe(true);
    expect(isValidAdminPassword("configured-admin-secret")).toBe(true);
    expect(isValidAdminPassword("wrong-password")).toBe(false);

    const token = await createSessionToken();
    expect(await isValidSessionToken(token)).toBe(true);
  });
});
