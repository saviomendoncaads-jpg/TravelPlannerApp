/**
 * Cliente HTTP base para Azure Functions / Azure API Management
 * O app nunca conecta direto ao Azure SQL — sempre via API layer.
 */

const AZURE_API_BASE_URL = process.env.EXPO_PUBLIC_AZURE_API_URL ?? 'https://SEU_APP.azurewebsites.net/api';
const AZURE_FUNCTION_KEY  = process.env.EXPO_PUBLIC_AZURE_FUNCTION_KEY ?? '';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: unknown;
  token?: string;       // JWT do usuário logado (opcional — Zero Friction)
  timeoutMs?: number;
}

interface ApiResponse<T> {
  dados: T | null;
  erro: string | null;
  status: number;
}

async function chamadaApi<T>(
  endpoint: string,
  opcoes: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { method = 'GET', body, token, timeoutMs = 10_000 } = opcoes;

  const cabecalhos: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-functions-key': AZURE_FUNCTION_KEY,
  };

  // Token JWT só é enviado quando o usuário está logado — não bloqueia navegação anônima
  if (token) {
    cabecalhos['Authorization'] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const resposta = await fetch(`${AZURE_API_BASE_URL}${endpoint}`, {
      method,
      headers: cabecalhos,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!resposta.ok) {
      // Nunca lança 401 em rotas públicas — a API deve ter rotas abertas e protegidas
      const mensagem = `Erro ${resposta.status}: ${resposta.statusText}`;
      return { dados: null, erro: mensagem, status: resposta.status };
    }

    const dados = (await resposta.json()) as T;
    return { dados, erro: null, status: resposta.status };

  } catch (err: unknown) {
    clearTimeout(timeout);
    const mensagem = err instanceof Error ? err.message : 'Erro de rede desconhecido';
    return { dados: null, erro: mensagem, status: 0 };
  }
}

export const api = {
  get: <T>(endpoint: string, token?: string) =>
    chamadaApi<T>(endpoint, { method: 'GET', token }),

  post: <T>(endpoint: string, body: unknown, token?: string) =>
    chamadaApi<T>(endpoint, { method: 'POST', body, token }),

  put: <T>(endpoint: string, body: unknown, token?: string) =>
    chamadaApi<T>(endpoint, { method: 'PUT', body, token }),

  del: <T>(endpoint: string, token?: string) =>
    chamadaApi<T>(endpoint, { method: 'DELETE', token }),
};

export { AZURE_API_BASE_URL };
