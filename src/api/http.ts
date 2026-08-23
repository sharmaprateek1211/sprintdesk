const BASE_URL =
  (import.meta.env.VITE_DUMMYJSON_BASE_URL as string | undefined) ||
  "https://dummyjson.com";

const ACCESS_TOKEN_KEY = "sprintdesk_access_token_memory";
const REFRESH_TOKEN_KEY = "sprintdesk_refresh_token";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function request<T>(
  path: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);

  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && retry) {
    const refreshed = await refreshToken();

    if (refreshed) {
      return request<T>(path, options, false);
    }
  }

  if (!response.ok) {
    const message = await getErrorMessage(response);
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const error = await response.json();

    if (
      error &&
      typeof error === "object" &&
      "message" in error &&
      typeof error.message === "string"
    ) {
      return error.message;
    }
  } catch {
    // Ignore invalid JSON responses.
  }

  return "Request failed";
}

export async function refreshToken(): Promise<boolean> {
  const refreshTokenValue = localStorage.getItem(REFRESH_TOKEN_KEY);

  if (!refreshTokenValue) {
    return false;
  }

  try {
    const response = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refreshToken: refreshTokenValue,
        expiresInMins: 30,
      }),
    });

    if (!response.ok) {
      return false;
    }

    const data = (await response.json()) as {
      accessToken?: string;
      refreshToken?: string;
    };

    if (!data.accessToken) {
      return false;
    }

    localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);

    if (data.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
    }

    return true;
  } catch {
    return false;
  }
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  id?: number;
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  image?: string;
}

export async function login(
  username: string,
  password: string
): Promise<LoginResponse> {
  try {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
        password,
        expiresInMins: 30,
      }),
    });

    if (!response.ok) {
      const message = await getErrorMessage(response);
      throw new ApiError(message || "Invalid credentials", response.status);
    }

    const data = (await response.json()) as LoginResponse;

    if (data.accessToken) {
      localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
    }

    if (data.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError("Unable to connect to the server", 0);
  }
}