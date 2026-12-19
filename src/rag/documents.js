import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { OllamaEmbeddings } from "@langchain/ollama";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PGVectorStore } from "@langchain/pgvector";

// Чтение переменных окружения из .env
const rootDir = fileURLToPath(new URL("../..", import.meta.url));
const envPath = join(rootDir, ".env");
if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

// Подключение к LLM и БД
export const baseUrl = (
  process.env.OLLAMA_BASE_URL || "http://localhost:11434"
).replace(/\/v1\/?$/, "");
export const embedModel = process.env.OLLAMA_EMBED_MODEL || "nomic-embed-text";
export const chatModel = process.env.OLLAMA_MODEL || "qwen2.5:1.5b";
export const databaseUrl =
  process.env.DATABASE_URL || "postgres://postgres:password@localhost:5432/app";

// Документы для RAG
export const knowledgeDir = join(rootDir, "data", "knowledge");
export const tableName = "rag_documents";
// Длинный документ режем на куски ~500 символов.
// Перекрытие 80 символов сохраняет смысл на границе двух чанков.
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,
  chunkOverlap: 80,
});

export async function createVectorStore() {
  return PGVectorStore.initialize(new OllamaEmbeddings({
    baseUrl,
    model: embedModel,
  }), {
    postgresConnectionOptions: { connectionString: databaseUrl },
    tableName,
    distanceStrategy: "cosine",
  });
}

// Читаем .txt/.md из data/knowledge и режем их на чанки
export async function loadDocuments() {
  const fileNames = (await readdir(knowledgeDir)).filter((name) =>
    /\.(txt|md)$/i.test(name),
  );

  if (fileNames.length === 0) {
    throw new Error(`Нет документов в ${knowledgeDir}`);
  }

  const documents = [];

  for (const fileName of fileNames) {
    const filePath = join(knowledgeDir, fileName);
    const text = await readFile(filePath, "utf8");

    documents.push({
      pageContent: text.trim(),
      metadata: { source: fileName },
    });
  }

  return splitter.splitDocuments(documents);
}

async function countIndexedChunks(vectorStore) {
  const result = await vectorStore.pool.query(
    `SELECT COUNT(*)::int AS count FROM ${tableName}`,
  );
  return result.rows[0]?.count ?? 0;
}

// Если индекс уже есть — повторно не считаем эмбеддинги.
// reindex=true очищает таблицу и собирает её заново.
export async function ensureIndexed(vectorStore, { reindex = false } = {}) {
  const indexedCount = await countIndexedChunks(vectorStore);

  if (indexedCount > 0 && !reindex) {
    return indexedCount;
  }

  if (reindex && indexedCount > 0) {
    await vectorStore.pool.query(`TRUNCATE TABLE ${tableName}`);
    console.log("Старый индекс очищен");
  }

  const chunks = await loadDocuments();

  await vectorStore.addDocuments(chunks);
  console.log(`Проиндексировано чанков: ${chunks.length}`);
  return chunks.length;
}
