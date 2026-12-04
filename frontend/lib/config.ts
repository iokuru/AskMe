export interface AppConfig {
  apiUrl: string;
  region: string;
  userPoolId: string;
  userPoolClientId: string;
  ocrMode: string;
  standalone?: boolean;
}

const defaultConfig: AppConfig = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080",
  region: "us-east-1",
  userPoolId: "",
  userPoolClientId: "",
  ocrMode: "auto",
  standalone: false,
};

let cachedConfig: AppConfig | null = null;

export async function loadAppConfig(): Promise<AppConfig> {
  if (cachedConfig) {
    return cachedConfig;
  }

  try {
    const res = await fetch("/config.json", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json() as Partial<AppConfig> & {
        api_url?: string;
        user_pool_id?: string;
        user_pool_client_id?: string;
        ocr_mode?: string;
        standalone?: boolean;
      };
      const hasExplicitApi = "apiUrl" in data || "api_url" in data;
      const resolvedApi = process.env.NEXT_PUBLIC_API_URL || data.apiUrl || data.api_url || (hasExplicitApi ? "" : defaultConfig.apiUrl);
      const isStandalone = Boolean(data.standalone) || resolvedApi === "";
      cachedConfig = {
        apiUrl: resolvedApi,
        region: data.region || defaultConfig.region,
        userPoolId: data.userPoolId ?? data.user_pool_id ?? defaultConfig.userPoolId,
        userPoolClientId: data.userPoolClientId ?? data.user_pool_client_id ?? defaultConfig.userPoolClientId,
        ocrMode: data.ocrMode || data.ocr_mode || defaultConfig.ocrMode,
        standalone: isStandalone,
      };
      return cachedConfig;
    }
  } catch {
  }

  cachedConfig = defaultConfig;
  return cachedConfig;
}
