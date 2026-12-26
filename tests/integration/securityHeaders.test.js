import request from "supertest";
import app from "../../app.js";

const parseCsp = (header) => {
  const directives = {};
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [name, ...values] = trimmed.split(/\s+/);
    directives[name] = values;
  }
  return directives;
};

const expectSecurityHeaders = (headers) => {
  expect(headers["x-powered-by"]).toBeUndefined();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
  expect(headers["x-dns-prefetch-control"]).toBe("off");
  expect(headers["x-download-options"]).toBe("noopen");
  expect(headers["x-permitted-cross-domain-policies"]).toBe("none");
  expect(headers["x-xss-protection"]).toBe("0");
  expect(headers["referrer-policy"]).toBe("no-referrer");
  expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
  expect(headers["cross-origin-resource-policy"]).toBe("same-origin");
  expect(headers["origin-agent-cluster"]).toBe("?1");
  expect(headers["strict-transport-security"]).toBe(
    "max-age=31536000; includeSubDomains"
  );
  expect(headers["permissions-policy"]).toBe(
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
  );
};

describe("Intégration - En-têtes HTTP de sécurité (P17)", () => {
  test("GET / expose les en-têtes Helmet et masque X-Powered-By", async () => {
    const res = await request(app).get("/");

    expect(res.status).toBe(200);
    expectSecurityHeaders(res.headers);

    const csp = parseCsp(res.headers["content-security-policy"]);
    expect(csp["default-src"]).toEqual(["'self'"]);
    expect(csp["base-uri"]).toEqual(["'self'"]);
    expect(csp["object-src"]).toEqual(["'none'"]);
    expect(csp["frame-ancestors"]).toEqual(["'self'"]);
    expect(csp["form-action"]).toEqual(["'self'"]);
    expect(csp["script-src"]).toEqual(["'self'"]);
    expect(csp["script-src-attr"]).toEqual(["'none'"]);
    expect(csp["img-src"]).toEqual(["'self'", "data:"]);
    expect(csp["style-src"]).toContain("'self'");
    expect(csp["style-src"]).toContain("'unsafe-inline'");
  });

  test("la CSP ne force pas HTTPS sur les sous-ressources HTTP locales", async () => {
    const res = await request(app).get("/");

    const csp = parseCsp(res.headers["content-security-policy"]);
    expect(csp["upgrade-insecure-requests"]).toBeUndefined();
  });

  test("les routes existantes et les erreurs conservent les en-têtes de sécurité", async () => {
    const res = await request(app).get("/route-inexistante");

    expect(res.status).toBe(404);
    expectSecurityHeaders(res.headers);
  });

  test("Swagger UI et ses ressources restent accessibles avec les en-têtes de sécurité", async () => {
    const page = await request(app).get("/api-docs/");

    expect(page.status).toBe(200);
    expect(page.headers["content-type"]).toMatch(/text\/html/);
    expectSecurityHeaders(page.headers);

    const csp = parseCsp(page.headers["content-security-policy"]);
    // Swagger UI utilise des scripts locaux et des styles en ligne.
    expect(csp["script-src"]).toEqual(["'self'"]);
    expect(csp["style-src"]).toContain("'unsafe-inline'");
    const inlineStyleCount = (page.text.match(/<style>/g) || []).length;
    expect(inlineStyleCount).toBeGreaterThan(0);

    for (const asset of [
      "/api-docs/swagger-ui.css",
      "/api-docs/swagger-ui-bundle.js",
      "/api-docs/swagger-ui-init.js",
    ]) {
      const res = await request(app).get(asset);
      expect(res.status).toBe(200);
      expectSecurityHeaders(res.headers);
    }

    const spec = await request(app).get("/api-docs.json");
    expect(spec.status).toBe(200);
    expect(spec.headers["content-type"]).toMatch(/application\/json/);
    expectSecurityHeaders(spec.headers);
  });
});
