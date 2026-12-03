import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { catalogApi } from "./api";

describe("Catalog API", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("fetches all products", async () => {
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

    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => products
    });

    const result = await catalogApi.getProducts();

    expect(result).toEqual(products);
    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/products",
      expect.objectContaining({
        headers: expect.objectContaining({
          "Content-Type": "application/json"
        })
      })
    );
  });

  it("sends search and category filters", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => []
    });

    await catalogApi.getProducts({
      search: "headphones",
      category: "Electronics"
    });

    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/products?q=headphones&category=Electronics",
      expect.any(Object)
    );
  });

  it("trims the search term", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => []
    });

    await catalogApi.getProducts({
      search: "  laptop  ",
      category: "All"
    });

    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/products?q=laptop",
      expect.any(Object)
    );
  });

  it("fetches an individual product", async () => {
    const product = {
      id: "product-001",
      name: "Wireless Headphones",
      description: "Bluetooth headphones",
      price: 1499,
      category: "Electronics",
      stock: 10
    };

    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => product
    });

    const result = await catalogApi.getProduct("product-001");

    expect(result).toEqual(product);
    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/products/product-001",
      expect.any(Object)
    );
  });

  it("encodes product IDs in the URL", async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({})
    });

    await catalogApi.getProduct("product/001");

    expect(fetch).toHaveBeenCalledWith(
      "/api/v1/products/product%2F001",
      expect.any(Object)
    );
  });

  it("throws an error when the API returns an unsuccessful response", async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({
        detail: "Internal Server Error"
      })
    });

    await expect(catalogApi.getProducts()).rejects.toThrow();
  });
});
