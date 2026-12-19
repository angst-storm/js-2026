import { ChatOllama } from "@langchain/ollama";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import {
  baseUrl,
  chatModel,
  createVectorStore,
  ensureIndexed,
} from "./documents.js";

// Низкая temperature: ответ должен опираться на найденный текст, а не фантазировать
const llm = new ChatOllama({
  baseUrl,
  model: chatModel,
  temperature: 0.2,
});

const prompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    "Ты ассистент по отчётам лабораторных работ. Отвечай строго на русском языке, кратко и только по контексту. Если ответа нет в контексте — скажи об этом по-русски.",
  ],
  ["human", "Контекст:\n{context}\n\nВопрос: {question}"],
]);

// prompt → модель → обычная строка ответа
const chain = prompt.pipe(llm).pipe(new StringOutputParser());

export async function ask(question, { reindex = false } = {}) {
  const vectorStore = await createVectorStore();

  try {
    // Если таблица пустая, сначала индексируем документы.
    // --reindex очищает таблицу и собирает индекс заново.
    await ensureIndexed(vectorStore, { reindex });

    console.log(`Вопрос: ${question}`);

    // Ищем 3 ближайших по смыслу чанка к вопросу
    const retriever = vectorStore.asRetriever({ k: 3 });
    const documents = await retriever.invoke(question);
    const context = documents.map((document) => document.pageContent).join("\n\n");

    console.log("\nНайденный контекст:");

    for (const document of documents) {
      const preview = document.pageContent.slice(0, 120);
      console.log(`- [${document.metadata.source}] ${preview}...`);
    }

    // В модель уходит только найденный контекст и сам вопрос
    const answer = await chain.invoke({ context, question });

    console.log("\nОтвет:");
    console.log(answer);
    return answer;
  } finally {
    await vectorStore.end();
  }
}

const shouldReindex = process.argv.includes("--reindex");
const questionFromArgs = process.argv
  .slice(2)
  .filter((arg) => arg !== "--reindex")
  .join(" ")
  .trim();

const defaultQuestion =
  "Как устроена двухтокенная аутентификация Access и Refresh?";

await ask(questionFromArgs || defaultQuestion, { reindex: shouldReindex });
