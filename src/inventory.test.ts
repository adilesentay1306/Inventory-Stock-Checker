import { describe, expect, it } from "vitest";
import {
  checkStockAvailability,
  getInventory,
  validateStockRequest,
} from "./inventory";

describe("validateStockRequest", () => {
  // AC1 — unknown or empty SKU is rejected
  it("rejects an empty SKU", () => {
    expect(validateStockRequest("", 1)).toBe("Please enter a SKU.");
  });

  it("rejects a whitespace-only SKU", () => {
    expect(validateStockRequest("   ", 1)).toBe("Please enter a SKU.");
  });

  // AC2 — quantity must be an integer between 1 and 50
  it("rejects a non-integer quantity", () => {
    expect(validateStockRequest("LAPTOP-01", 1.5)).toBe(
      "Quantity must be a whole number.",
    );
  });

  it("rejects a quantity below 1", () => {
    expect(validateStockRequest("LAPTOP-01", 0)).toBe(
      "Quantity must be between 1 and 50.",
    );
  });

  it("rejects a quantity above 50", () => {
    expect(validateStockRequest("LAPTOP-01", 51)).toBe(
      "Quantity must be between 1 and 50.",
    );
  });

  it("accepts the exact MAX_QUANTITY boundary", () => {
    expect(validateStockRequest("LAPTOP-01", 50)).toBeNull();
  });

  it("rejects NaN quantity", () => {
    expect(validateStockRequest("LAPTOP-01", Number.NaN)).toBe(
      "Quantity must be a whole number.",
    );
  });

  it("rejects Infinity quantity", () => {
    expect(validateStockRequest("LAPTOP-01", Infinity)).toBe(
      "Quantity must be a whole number.",
    );
  });
});

describe("checkStockAvailability", () => {
  // AC1 — unknown SKU
  it("rejects an unknown SKU", () => {
    const result = checkStockAvailability("KEYBOARD-99", 1);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("Unknown SKU");
    }
  });

  it("trims whitespace around an unknown SKU before reporting", () => {
    const result = checkStockAvailability("   KEYBOARD-99  ", 1);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('Unknown SKU: "KEYBOARD-99"');
      expect(result.error).not.toContain("  ");
    }
  });

  it("rejects invalid quantities passed through (0, 1.5, NaN, Infinity)", () => {
    for (const quantity of [0, 1.5, Number.NaN, Infinity]) {
      const result = checkStockAvailability("LAPTOP-01", quantity);
      expect(result.ok, `quantity=${quantity}`).toBe(false);
      if (!result.ok) {
        expect(result.error, `quantity=${quantity}`).toMatch(
          /whole number|between 1 and 50/,
        );
      }
    }
  });

  it("accepts the exact MAX_QUANTITY boundary", () => {
    const result = checkStockAvailability("LAPTOP-01", 50);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("Unavailable");
      expect(result.reason).toBe("Only 12 in stock.");
    }
  });

  // AC3 — on-hold items are Unavailable
  it("returns Unavailable for an on-hold item", () => {
    const result = checkStockAvailability("MONITOR-03", 1);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("Unavailable");
      expect(result.reason).toBe("This item is on hold.");
    }
  });

  // AC4 — quantity greater than available stock
  it("returns Unavailable when quantity exceeds stock", () => {
    const result = checkStockAvailability("LAPTOP-01", 13);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("Unavailable");
      expect(result.reason).toBe("Only 12 in stock.");
    }
  });

  it("returns Unavailable for an out-of-stock item", () => {
    const result = checkStockAvailability("MOUSE-02", 1);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("Unavailable");
    }
  });

  // AC5 — valid request returns Available and does not mutate sample stock
  it("returns Available for a valid in-stock request", () => {
    const result = checkStockAvailability("LAPTOP-01", 12);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("Available");
      expect(result.reason).toBeNull();
    }
  });

  it("accepts a SKU case-insensitively", () => {
    const result = checkStockAvailability("  laptop-01  ", 5);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.status).toBe("Available");
      expect(result.sku).toBe("LAPTOP-01");
    }
  });

  it("does not mutate the sample stock after any check", () => {
    checkStockAvailability("LAPTOP-01", 12);
    checkStockAvailability("MOUSE-02", 1);
    checkStockAvailability("MONITOR-03", 1);
    expect(getInventory()).toEqual([
      { sku: "LAPTOP-01", name: "Laptop", quantityInStock: 12, isOnHold: false },
      { sku: "MOUSE-02", name: "Mouse", quantityInStock: 0, isOnHold: false },
      { sku: "MONITOR-03", name: "Monitor", quantityInStock: 5, isOnHold: true },
    ]);
  });
});
