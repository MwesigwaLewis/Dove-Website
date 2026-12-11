import { Redis } from "@upstash/redis";
import { randomUUID } from "node:crypto";

export type MailboxMessage = {
  id: string;
  direction: "inbound" | "outbound";
  text: string;
  createdAt: string;
  deliveryStatus: "received" | "sending" | "sent" | "failed";
};

export type MailboxThread = {
  id: string;
  requestType: "contact" | "viewing";
  name: string;
  email: string;
  phone: string;
  subject: string;
  createdAt: string;
  updatedAt: string;
  notificationStatus: "pending" | "sent" | "failed";
  messages: MailboxMessage[];
};

const INDEX_KEY = "dove:mailbox:threads";
const THREAD_KEY_PREFIX = "dove:mailbox:thread:";

const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;

function getRedis(): Redis {
  if (!redis) {
    throw new Error("Mailbox storage is not configured. Set up Redis/KV environment variables.");
  }
  return redis;
}

export async function createMailboxThread(input: {
  requestType: MailboxThread["requestType"];
  name: string;
  email: string;
  phone: string;
  message: string;
}): Promise<MailboxThread> {
  const now = new Date().toISOString();
  const thread: MailboxThread = {
    id: randomUUID(),
    requestType: input.requestType,
    name: input.name,
    email: input.email,
    phone: input.phone,
    subject: input.requestType === "viewing" ? "Viewing request" : "Website enquiry",
    createdAt: now,
    updatedAt: now,
    notificationStatus: "pending",
    messages: [{
      id: randomUUID(),
      direction: "inbound",
      text: input.message,
      createdAt: now,
      deliveryStatus: "received",
    }],
  };

  await saveMailboxThread(thread);
  await getRedis().lpush(INDEX_KEY, thread.id);
  return thread;
}

export async function getMailboxThreads(): Promise<MailboxThread[]> {
  const ids = await getRedis().lrange<string[]>(INDEX_KEY, 0, 199);
  const threads = await Promise.all(
    ids.map((id) => getRedis().get<MailboxThread>(`${THREAD_KEY_PREFIX}${id}`)),
  );
  return threads.filter((thread): thread is MailboxThread => thread !== null);
}

export async function getMailboxThread(id: string): Promise<MailboxThread | null> {
  return getRedis().get<MailboxThread>(`${THREAD_KEY_PREFIX}${id}`);
}

export async function saveMailboxThread(thread: MailboxThread): Promise<void> {
  await getRedis().set(`${THREAD_KEY_PREFIX}${thread.id}`, thread);
}
