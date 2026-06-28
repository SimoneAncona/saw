import axios, { AxiosError, AxiosHeaders, AxiosRequestConfig } from "axios";

const AXIOS_INSTANCE = axios.create({ baseURL: import.meta.env.VITE_API_URL });
let refreshPromise: Promise<void> | null = null;

AXIOS_INSTANCE.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    if (!config.headers) {
      config.headers = new AxiosHeaders();
    }
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

AXIOS_INSTANCE.interceptors.response.use(
  (res) => res,
  async (err: AxiosError) => {
    if (!err.response && !axios.isCancel(err)) {
      console.error(err);
      window.dispatchEvent(
        new CustomEvent("api:net-error", {
          detail: {
            message: err.message,
            url: err.config?.url,
          },
        }),
      );
      return Promise.reject(err);
    }
    if (
      err.status === 401 &&
      err.response?.data &&
      "detail" in (err.response?.data as Record<string, unknown>) &&
      ((err.response.data as Record<string, unknown>)["detail"] ==
        "Expired or corrupted token" ||
        (err.response.data as Record<string, unknown>)["detail"] ==
          "Not authenticated")
    ) {
      if (refreshPromise === null) {
        refreshPromise = axios
          .post<string>(
            `${import.meta.env.VITE_API_URL}/api/auth/refresh`,
            { refreshToken: localStorage.getItem("refreshToken") },
            {
              headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
            },
          )
          .then(
            (res) => {
              localStorage.setItem("token", res.data);
            },
            (_) => {
              localStorage.removeItem("token");
              localStorage.removeItem("refreshToken");
              window.location.replace("/login");
            },
          )
          .finally(() => {
            refreshPromise = null;
          });
      }
      await refreshPromise;
      const originalReq = err.config as AxiosRequestConfig;
      return AXIOS_INSTANCE(originalReq);
    }
    if (err.response?.status === 500) {
      window.dispatchEvent(
        new CustomEvent("api:server-error", {
          detail: {
            message: err.message,
            url: err.config?.url,
          },
        }),
      );
      return Promise.reject(err);
    }
    if (err.response?.status === 401 || err.response?.status === 403) {
      window.dispatchEvent(
        new CustomEvent("api:forbidden-error", {
          detail: {
            message: err.message,
            url: err.config?.url,
          },
        }),
      );
      return Promise.reject(err);
    }
    if (err.response?.status === 400) {
      window.dispatchEvent(
        new CustomEvent("api:validation-error", {
          detail: {
            message: err.message,
            url: err.config?.url,
          },
        }),
      );
      return Promise.reject(err);
    }
    if (err.response?.status === 409) {
      window.dispatchEvent(
        new CustomEvent("api:duplicate-error", {
          detail: {
            message: err.message,
            url: err.config?.url,
          },
        }),
      );
      return Promise.reject(err);
    }
    return Promise.reject(err);
  },
);

export const useCustomInstance = <T>(): ((
  config: AxiosRequestConfig,
) => Promise<T>) => {
  return (config: AxiosRequestConfig) => {
    const promise = AXIOS_INSTANCE({ ...config }).then(({ data }) => data);

    return promise;
  };
};

export const useDownloadInstance = <T>(): ((
  config: AxiosRequestConfig,
) => Promise<T>) => {
  return (config: AxiosRequestConfig) => {
    const promise = AXIOS_INSTANCE({ ...config, responseType: "blob" }).then(
      ({ data }) => data,
    );

    return promise;
  };
};
