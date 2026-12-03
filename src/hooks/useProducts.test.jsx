import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";

vi.mock("../services/api", () => ({
  catalogApi: {
    getProducts: vi.fn()
  }
}));

import { catalogApi } from "../services/api";
import { useProducts } from "./useProducts";

describe("useProducts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads products successfully", async () => {
    const products = [
      {
        id: "product-001",
        name: "Wireless Headphones",
        description: "Bluetooth headphones",
        price: 1499,
        category: "Electronics",
        stock: 10
      }
    ];

    catalogApi.getProducts.mockResolvedValue(products);

    const { result } = renderHook(() =>
      useProducts("", "All")
    );

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.products).toEqual(products);
    expect(result.current.error).toBe("");
    expect(catalogApi.getProducts).toHaveBeenCalledWith({
      search: "",
      category: "All"
    });
  });

  it("handles an empty product catalogue", async () => {
    catalogApi.getProducts.mockResolvedValue([]);

    const { result } = renderHook(() =>
      useProducts("", "All")
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.products).toEqual([]);
    expect(result.current.error).toBe("");
  });

  it("handles API errors", async () => {
    catalogApi.getProducts.mockRejectedValue(
      new Error("Catalog API unavailable")
    );

    const { result } = renderHook(() =>
      useProducts("", "All")
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.products).toEqual([]);
    expect(result.current.error).toBe("Catalog API unavailable");
  });

  it("reloads products when search or category changes", async () => {
    catalogApi.getProducts.mockResolvedValue([]);

    const { rerender } = renderHook(
      ({ search, category }) => useProducts(search, category),
      {
        initialProps: {
          search: "",
          category: "All"
        }
      }
    );

    await waitFor(() => {
      expect(catalogApi.getProducts).toHaveBeenCalledWith({
        search: "",
        category: "All"
      });
    });

    rerender({
      search: "headphones",
      category: "Electronics"
    });

    await waitFor(() => {
      expect(catalogApi.getProducts).toHaveBeenCalledWith({
        search: "headphones",
        category: "Electronics"
      });
    });
  });

  it("supports manually refreshing products", async () => {
    catalogApi.getProducts.mockResolvedValue([]);

    const { result } = renderHook(() =>
      useProducts("", "All")
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    catalogApi.getProducts.mockResolvedValue([
      {
        id: "product-002",
        name: "Laptop",
        description: "Performance laptop",
        price: 55000,
        category: "Electronics",
        stock: 5
      }
    ]);

    await result.current.refreshProducts();

    await waitFor(() => {
      expect(result.current.products).toHaveLength(1);
    });

    expect(result.current.products[0].name).toBe("Laptop");
  });
});
