import "@testing-library/jest-dom/vitest";
import { Storage } from "happy-dom";
import { vi } from "vitest";

// Node's experimental globalThis.localStorage (undefined without --localstorage-file) shadows happy-dom's in the vitest env
vi.stubGlobal("localStorage", new Storage());
