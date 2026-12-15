import { api } from "./client/api";
import { createRemoteStore } from "./client/remoteStore";
import type { LikeState } from "./types";

/** Счётчик «Нравится» (кеш данных из Neon). */
export const likeStore = createRemoteStore<LikeState>({ count: 0, liked: false }, api.getLikes);
