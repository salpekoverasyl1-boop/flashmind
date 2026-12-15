import { api } from "./client/api";
import { createRemoteStore } from "./client/remoteStore";
import type { Activity } from "./types";

/** История занятий по дням (кеш данных из Neon). */
export const activityStore = createRemoteStore<Activity>({}, api.getActivity);
