// Vérifie le SSO du lab : node infra/lab/smoke-test.mjs
// test-user-1 obtient une session Rallly, test-user-2 est refusé par Authentik.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import http from "node:http";

const env = Object.fromEntries(
  readFileSync(new URL(".env", import.meta.url), "utf8")
    .split(/\r?\n/)
    .filter((line) => /^\w+=/.test(line))
    .map((line) => line.split(/=(.*)/s).slice(0, 2)),
);
const RALLLY = "http://rallly.localhost:8088";
const AUTH = "http://auth.localhost:8088";

function client() {
  const jars = {};
  // Toujours 127.0.0.1 : *.localhost ne se résout pas partout hors navigateur.
  return async function request(url, { method = "GET", body } = {}) {
    const { host, pathname, search } = new URL(url);
    const jar = (jars[host] ??= {});
    const headers = {
      host,
      origin: `http://${host}`,
      accept: "application/json",
      cookie: Object.entries(jar)
        .map(([k, v]) => `${k}=${v}`)
        .join("; "),
    };
    if (body) headers["content-type"] = "application/json";
    if (jar.authentik_csrf) headers["x-authentik-csrf"] = jar.authentik_csrf;
    const res = await new Promise((resolve, reject) => {
      const req = http.request(
        {
          host: "127.0.0.1",
          port: 8088,
          path: pathname + search,
          method,
          headers,
        },
        (r) => {
          let text = "";
          r.on("data", (c) => (text += c));
          r.on("end", () =>
            resolve({ status: r.statusCode, headers: r.headers, text }),
          );
        },
      );
      req.on("error", reject);
      req.end(body && JSON.stringify(body));
    });
    for (const cookie of res.headers["set-cookie"] ?? []) {
      const [, name, value] = cookie.match(/^([^=]+)=([^;]*)/);
      jar[name] = value;
    }
    res.location =
      res.headers.location && new URL(res.headers.location, url).href;
    return res;
  };
}

// Suit les redirections et les étapes de flux Authentik jusqu'à Rallly ou un refus.
async function signIn(username) {
  const request = client();
  const start = await request(`${RALLLY}/api/better-auth/sign-in/oauth2`, {
    method: "POST",
    body: { providerId: "oidc", callbackURL: "/" },
  });
  // 429 : Rallly limite les connexions, relancer après une minute
  assert.equal(start.status, 200, `sign-in ${start.status} : ${start.text}`);
  let url = JSON.parse(start.text).url;
  for (let step = 0; step < 20; step++) {
    const res = await request(url);
    const flow = new URL(url).pathname.match(/^\/if\/flow\/([^/]+)/);
    if (!flow) {
      // fin du parcours : Rallly ne redirige plus vers un autre callback
      if (url.startsWith(RALLLY) && !res.location?.includes("/callback/")) {
        const session = await request(`${RALLLY}/api/better-auth/get-session`);
        return { allowed: true, email: JSON.parse(session.text)?.user?.email };
      }
      // la policy est évaluée à l'autorisation : page de refus, sans redirection
      if (res.text.includes("Request has been denied"))
        return { allowed: false };
      assert.ok(res.location, `pas de redirection (${res.status}) sur ${url}`);
      url = res.location;
      continue;
    }
    const executor = `${AUTH}/api/v3/flows/executor/${flow[1]}/?query=${encodeURIComponent(new URL(url).search.slice(1))}`;
    let reply = await request(executor);
    for (let stage = 0; stage < 10; stage++) {
      while (reply.location) reply = await request(reply.location);
      const challenge = JSON.parse(reply.text);
      if (challenge.component === "ak-stage-access-denied")
        return { allowed: false };
      if (challenge.component === "xak-flow-redirect") {
        url = new URL(challenge.to, AUTH).href;
        break;
      }
      const answer = {
        "ak-stage-identification": { uid_field: username },
        "ak-stage-password": { password: env.DEMO_PASSWORD },
      }[challenge.component];
      assert.ok(answer, `étape inattendue : ${reply.text.slice(0, 300)}`);
      reply = await request(executor, {
        method: "POST",
        body: { component: challenge.component, ...answer },
      });
    }
  }
  throw new Error("trop d'étapes");
}

assert.deepEqual(await signIn("test-user-1"), {
  allowed: true,
  email: "test-user-1@example.com",
});
console.log("OK  test-user-1 (rally Users) : connecté à Rallly");
assert.deepEqual(await signIn("test-user-2"), { allowed: false });
console.log("OK  test-user-2 (rally Externes) : refusé par Authentik");
