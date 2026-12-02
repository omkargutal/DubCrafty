/** Named shortcuts to the generated contract types. The contract (../contracts/openapi.yaml) is the source of truth. */
import type { components } from "./schema";

type S = components["schemas"];

export type ProjectSummary = S["ProjectSummary"];
export type Project = S["Project"];
export type ProjectStatus = S["ProjectStatus"];
export type Version = S["Version"];
export type Job = S["Job"];
export type JobState = S["JobState"];
export type VideoInfo = S["VideoInfo"];
export type Catalog = S["Catalog"];
