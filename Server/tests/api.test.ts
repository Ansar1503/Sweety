import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { app } from "../src/app.js";
import { pool } from "../src/db.js";

const server = app.listen(0);
const emails: string[] = [];
let url: string;
before(async () => {
  if (!server.listening) await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw Error("No server address");
  url = "http://localhost:" + address.port;
});
after(async () => {
  server.close();
  await pool.query("DELETE FROM users WHERE email=ANY($1)", [emails]);
  await pool.end();
});

async function request(
  path: string,
  token = "",
  method = "GET",
  body?: unknown,
) {
  const response = await fetch(url + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify(body),
  });
  return {
    status: response.status,
    data: response.status === 204 ? null : await response.json(),
  };
}
async function signup() {
  const email = randomUUID() + "@example.com";
  emails.push(email);
  const body = { email, name: "Test User", password: "SamplePass123" };
  const res = await request("/auth/signup", "", "POST", body);
  assert.equal(res.status, 201);
  return { token: res.data.token, body };
}
const reading = { date: "2024-01-10", slot: 1, value: 100 };
const report = "/reports?date=" + reading.date;

test("Authentication, normalized email and bcrypt storage", async () => {
  const { body } = await signup();
  const { rows } = await pool.query(
    "SELECT password_hash FROM users WHERE email=$1",
    [body.email],
  );
  assert.match(rows[0].password_hash, /^\$2[aby]\$/);
  assert.equal(
    (
      await request("/auth/signup", "", "POST", {
        ...body,
        email: body.email.toUpperCase(),
      })
    ).status,
    409,
  );
  assert.equal((await request("/auth/login", "", "POST", body)).status, 200);
  assert.equal(
    (
      await request("/auth/login", "", "POST", {
        ...body,
        password: "incorrect",
      })
    ).status,
    401,
  );
  assert.equal((await request(report)).status, 401);
});

test("Reading validation, simultaneous inserts and four-slot limit", async () => {
  const { token } = await signup();
  const add = (changes: object) =>
    request("/readings", token, "POST", { ...reading, ...changes });
  for (const change of [
    { value: undefined },
    { value: 39 },
    { value: 601 },
    { value: 41.2 },
    { value: "88" },
    { date: "2023-02-29" },
    { date: "2999-01-01" },
    { slot: 5 },
  ]) {
    assert.equal((await add(change)).status, 400);
  }
  const results = await Promise.all([add({ value: 40 }), add({ value: 40 })]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  for (const slot of [2, 3, 4])
    assert.equal((await add({ slot, value: 600 })).status, 201);
  assert.match((await add({})).data.message, /only 4/);
  const page = await request("/readings?page=2&limit=2", token);
  assert.deepEqual(
    page.data.map((r: { slot: number }) => r.slot),
    [3, 4],
  );
  assert.equal(
    (await request("/readings/" + page.data[0].id, token, "PUT", reading))
      .status,
    409,
  );
});

test("Users can only list, edit and delete their own data", async () => {
  const { token } = await signup();
  const other = (await signup()).token;
  const id = (await request("/readings", token, "POST", reading)).data.id;
  const path = "/readings/" + id;
  assert.deepEqual((await request("/readings", other)).data, []);
  assert.equal((await request(report, other)).data.daily.count, 0);
  assert.equal((await request(path, other, "PUT", reading)).status, 404);
  assert.equal((await request(path, other, "DELETE")).status, 404);
  assert.equal(
    (await request(path, token, "PUT", { ...reading, value: 150 })).status,
    200,
  );
  assert.equal((await request(report, token)).data.daily.average, 150);
  assert.equal((await request(path, token, "DELETE")).status, 204);
  assert.equal((await request(report, token)).data.daily.average, null);
});

test("January reports include December, exclude later dates and round averages", async () => {
  const { token } = await signup();
  for (const [date, slot, value] of [
    ["2023-12-31", 1, 90],
    ["2024-01-01", 1, 80],
    [reading.date, 1, 100],
    [reading.date, 2, 101],
    ["2024-01-11", 1, 400],
  ]) {
    assert.equal(
      (await request("/readings", token, "POST", { date, slot, value })).status,
      201,
    );
  }
  const { daily, toDate, previous, readings } = (await request(report, token))
    .data;
  assert.deepEqual(
    [daily.lowest, daily.highest, daily.average, daily.count, readings.length],
    [100, 101, 100.5, 2, 2],
  );
  assert.deepEqual([toDate.average, toDate.count], [93.7, 3]);
  assert.deepEqual(
    [previous.start, previous.end, previous.count, previous.average],
    ["2023-12-01", "2023-12-31", 1, 90],
  );
  assert.equal(
    (await request("/reports?date=2024-03-12", token)).data.previous.end,
    "2024-02-29",
  );
});
