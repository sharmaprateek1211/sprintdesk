import { beforeEach, describe, expect, it, vi } from "vitest";
import { request } from "./http";

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("auth interceptor", () => {
  it("refreshes the token and retries a request after a 401", async () => {
    localStorage.setItem("sprintdesk_access_token_memory", "old");
    localStorage.setItem("sprintdesk_refresh_token", "refresh");

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async (input, init) => {
        const url = String(input);

        if (url.endsWith("/auth/refresh")) {
          return new Response(
            JSON.stringify({
              accessToken: "new",
              refreshToken: "newr",
            }),
            {
              status: 200,
              headers: {
                "Content-Type": "application/json",
              },
            }
          );
        }

        const headers = new Headers(init?.headers);

        if (headers.get("Authorization") === "Bearer old") {
          return new Response("{}", {
            status: 401,
          });
        }

        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
          },
        });
      });

    const response = await request<{ ok: boolean }>("/test");

    expect(response).toEqual({ ok: true });
    expect(
      localStorage.getItem("sprintdesk_access_token_memory")
    ).toBe("new");

    expect(localStorage.getItem("sprintdesk_refresh_token")).toBe("newr");

    expect(fetchMock).toHaveBeenCalled();
  });
});