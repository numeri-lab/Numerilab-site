import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemaTypes/index.js";

export default defineConfig({
  name: "default",
  title: "NumeriLab — Publications & Revues",
  projectId: "arpf5rat",
  dataset: "production",
  plugins: [structureTool()],
  schema: {
    types: schemaTypes
  }
});
