// ============================================================
// Cache local com expo-sqlite (SQLite nativo)
// TTL configurável por entrada — padrão 24 h
// ============================================================

import * as SQLite from 'expo-sqlite';

// TTL padrões em ms
export const TTL_1H   =   3_600_000;
export const TTL_24H  =  86_400_000;
export const TTL_7D   = 604_800_000;
export const TTL_30D  = 2_592_000_000;

let _db: SQLite.SQLiteDatabase | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (_db) return _db;

  _db = await SQLite.openDatabaseAsync('turismo_cache.db');

  await _db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS cache (
      chave     TEXT PRIMARY KEY,
      valor     TEXT NOT NULL,
      expira_em INTEGER NOT NULL,
      criado_em INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_cache_expira ON cache(expira_em);
  `);

  return _db;
}

// ── Leitura ──────────────────────────────────────────────────

/**
 * Retorna o valor em cache ou `null` se expirado/ausente.
 */
export async function getCache<T>(chave: string): Promise<T | null> {
  try {
    const db = await getDb();
    const agora = Date.now();
    const row = await db.getFirstAsync<{ valor: string }>(
      'SELECT valor FROM cache WHERE chave = ? AND expira_em > ?',
      [chave, agora]
    );
    if (!row) return null;
    return JSON.parse(row.valor) as T;
  } catch {
    return null;
  }
}

// ── Escrita ───────────────────────────────────────────────────

/**
 * Armazena `valor` com TTL em milissegundos (padrão 24 h).
 */
export async function setCache<T>(
  chave: string,
  valor: T,
  ttlMs: number = TTL_24H
): Promise<void> {
  try {
    const db = await getDb();
    const agora = Date.now();
    await db.runAsync(
      `INSERT OR REPLACE INTO cache (chave, valor, expira_em, criado_em)
       VALUES (?, ?, ?, ?)`,
      [chave, JSON.stringify(valor), agora + ttlMs, agora]
    );
  } catch (err) {
    console.warn('[cacheService] Erro ao salvar:', err);
  }
}

// ── Remoção ───────────────────────────────────────────────────

/** Remove entradas expiradas (ideal chamar na inicialização do app). */
export async function purgarCacheExpirado(): Promise<void> {
  try {
    const db = await getDb();
    await db.runAsync('DELETE FROM cache WHERE expira_em < ?', [Date.now()]);
  } catch {
    // silencioso
  }
}

/** Remove uma chave específica. */
export async function invalidarCache(chave: string): Promise<void> {
  try {
    const db = await getDb();
    await db.runAsync('DELETE FROM cache WHERE chave = ?', [chave]);
  } catch {
    // silencioso
  }
}

/** Limpa todo o cache (útil em configurações / debug). */
export async function limparTodoCache(): Promise<void> {
  try {
    const db = await getDb();
    await db.execAsync('DELETE FROM cache');
  } catch {
    // silencioso
  }
}

/** Retorna estatísticas do cache para debug. */
export async function estatisticasCache(): Promise<{
  total: number;
  expirados: number;
  bytes_estimados: number;
}> {
  try {
    const db = await getDb();
    const agora = Date.now();
    const total = await db.getFirstAsync<{ c: number }>(
      'SELECT COUNT(*) as c FROM cache'
    );
    const expirados = await db.getFirstAsync<{ c: number }>(
      'SELECT COUNT(*) as c FROM cache WHERE expira_em < ?', [agora]
    );
    const bytes = await db.getFirstAsync<{ b: number }>(
      'SELECT SUM(LENGTH(valor)) as b FROM cache'
    );
    return {
      total:           total?.c ?? 0,
      expirados:       expirados?.c ?? 0,
      bytes_estimados: bytes?.b ?? 0,
    };
  } catch {
    return { total: 0, expirados: 0, bytes_estimados: 0 };
  }
}
