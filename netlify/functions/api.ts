import { Handler, HandlerEvent } from "@netlify/functions";
import { createServer } from "../../server/index";

const app = createServer();

export const handler: Handler = async (event: HandlerEvent) => {
  // Only handle API routes
  if (!event.path?.startsWith("/.netlify/functions/api/")) {
    return {
      statusCode: 404,
      body: JSON.stringify({ error: "Not found" }),
    };
  }

  return new Promise((resolve) => {
    // Convert Netlify event to Express-like request
    const req = {
      method: event.httpMethod,
      path: event.path.replace("/.netlify/functions/api", ""),
      url: event.path.replace("/.netlify/functions/api", ""),
      headers: event.headers,
      body: event.body ? JSON.parse(event.body) : {},
    } as any;

    const res = {
      statusCode: 200,
      headers: {},
      body: "",
      json: (data: any) => {
        res.body = JSON.stringify(data);
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: res.body,
        });
      },
      status: (code: number) => {
        res.statusCode = code;
        return res;
      },
      sendFile: (path: string) => {
        // Not supported in Netlify Functions
        res.statusCode = 404;
        resolve({
          statusCode: 404,
          body: JSON.stringify({ error: "File serving not supported" }),
        });
      },
    } as any;

    // Simulate Express middleware
    app(req, res);
  });
};
