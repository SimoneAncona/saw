import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: "http://localhost:3000/openapi.json",
    output: {
      httpClient: "axios",
      target: "./src/api/orval/api.ts",
      schemas: {
        type: "zod",
        path: "./src/api/orval/schemas",
      },
      client: "react-query",
      override: {
        mutator: {
          path: "./src/api/apiClient.ts",
          name: "useCustomInstance",
        },
        operations: {
          get_document_api_document__document_id__get: {
            query: {
              useMutation: true,
              useQuery: false,
            },
            mutator: {
              path: "./src/api/apiClient.ts",
              name: "useDownloadInstance",
            },
          },
        },
      },
    },
  },
});
