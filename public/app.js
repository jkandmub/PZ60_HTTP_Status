"use strict";

const endpoint = document.querySelector("#endpoint");
const getButton = document.querySelector("#send-get");
const postButton = document.querySelector("#send-post");
const itemName = document.querySelector("#item-name");
const badge = document.querySelector("#badge");
const statusText = document.querySelector("#status-text");
const responseBody = document.querySelector("#response-body");
const requestInfo = document.querySelector("#request-info");

function showResult(status, payload, ok, extra = "") {
  badge.textContent = String(status);
  badge.className = "badge " + (ok ? "ok" : "error");
  statusText.textContent = ok ? "Запрос выполнен" : "Ошибка HTTP или сети";
  responseBody.textContent =
    typeof payload === "string" ? payload : JSON.stringify(payload, null, 2);
  requestInfo.textContent = extra;
}

getButton.addEventListener("click", async () => {
  try {
    // TODO 1: запрос к введённому адресу
    const response = await fetch(endpoint.value);

    // TODO 2: собираем информацию о статусе
    const extra = [
      `status: ${response.status} ${response.statusText}`,
      `ok: ${response.ok}`,
      `redirected: ${response.redirected}`,
      response.redirected ? `final URL: ${response.url}` : "",
    ]
      .filter(Boolean)
      .join(" • ");

    // TODO 3: 204 No Content — тела нет, response.json() бросит ошибку
    let payload;
    if (response.status === 204) {
      payload = "(тело ответа отсутствует — 204 No Content)";
    } else {
      try {
        payload = await response.json();
      } catch {
        payload = "(не удалось разобрать JSON)";
      }
    }

    // TODO 4: показываем результат; response.ok определяет ok/error
    showResult(response.status, payload, response.ok, extra);
  } catch (err) {
    // сетевые ошибки, недоступный сервер, CORS и т. п.
    showResult("ERR", String(err), false, `network error: ${err.name}`);
  }
});

postButton.addEventListener("click", async () => {
  try {
    // TODO 5: POST с JSON-телом
    const response = await fetch(endpoint.value, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({ name: itemName.value }),
    });

    // TODO 6: 201 — успех, 400 — ошибка валидации, прочее — по response.ok
    let payload;
    try {
      payload = await response.json();
    } catch {
      payload = "(не удалось разобрать JSON)";
    }

    const extra = [
      `method: POST`,
      `request body: ${JSON.stringify({ name: itemName.value })}`,
      `status: ${response.status} ${response.statusText}`,
    ].join(" • ");

    showResult(response.status, payload, response.ok, extra);
  } catch (err) {
    showResult("ERR", String(err), false, `network error: ${err.name}`);
  }
});
