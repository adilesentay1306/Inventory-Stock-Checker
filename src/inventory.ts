export interface InventoryItem {
  sku: string;
  name: string;
  quantityInStock: number;
  isOnHold: boolean;
}

export type StockStatus = "Available" | "Unavailable";

export interface StockCheckSuccess {
  ok: true;
  sku: string;
  quantity: number;
  status: StockStatus;
  reason: string | null;
  quantityInStock: number;
}

export interface StockCheckFailure {
  ok: false;
  sku: string;
  quantity: number;
  error: string;
}

export type StockCheckResult = StockCheckSuccess | StockCheckFailure;

const SAMPLE_INVENTORY: readonly InventoryItem[] = [
  { sku: "LAPTOP-01", name: "Laptop", quantityInStock: 12, isOnHold: false },
  { sku: "MOUSE-02", name: "Mouse", quantityInStock: 0, isOnHold: false },
  { sku: "MONITOR-03", name: "Monitor", quantityInStock: 5, isOnHold: true },
];

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 50;

export function getInventory(): readonly InventoryItem[] {
  return SAMPLE_INVENTORY;
}

export function validateStockRequest(
  sku: string,
  quantity: number,
): string | null {
  if (typeof sku !== "string" || sku.trim().length === 0) {
    return "Please enter a SKU.";
  }
  if (!Number.isInteger(quantity)) {
    return "Quantity must be a whole number.";
  }
  if (quantity < MIN_QUANTITY || quantity > MAX_QUANTITY) {
    return `Quantity must be between ${MIN_QUANTITY} and ${MAX_QUANTITY}.`;
  }
  return null;
}

export function checkStockAvailability(
  sku: string,
  quantity: number,
): StockCheckResult {
  const validationError = validateStockRequest(sku, quantity);
  if (validationError) {
    return { ok: false, sku, quantity, error: validationError };
  }

  const normalizedSku = sku.trim().toUpperCase();
  const item = SAMPLE_INVENTORY.find(
    (entry) => entry.sku.toUpperCase() === normalizedSku,
  );

  if (!item) {
    return {
      ok: false,
      sku,
      quantity,
      error: `Unknown SKU: "${sku.trim()}".`,
    };
  }

  if (item.isOnHold) {
    return {
      ok: true,
      sku: item.sku,
      quantity,
      status: "Unavailable",
      reason: "This item is on hold.",
      quantityInStock: item.quantityInStock,
    };
  }

  if (quantity > item.quantityInStock) {
    return {
      ok: true,
      sku: item.sku,
      quantity,
      status: "Unavailable",
      reason: `Only ${item.quantityInStock} in stock.`,
      quantityInStock: item.quantityInStock,
    };
  }

  return {
    ok: true,
    sku: item.sku,
    quantity,
    status: "Available",
    reason: null,
    quantityInStock: item.quantityInStock,
  };
}
