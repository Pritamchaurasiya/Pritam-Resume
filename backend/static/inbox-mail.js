// Request a fresh, limited payload only when the signed-in owner chooses to retry.
document.addEventListener("submit", async (event) => {
  const button = event.submitter;
  if (button?.value !== "retry") return;
  event.preventDefault();
  if (!window.confirm("Checked Gmail and Spam? Retry only if this email is missing.")) return;
  const form = event.target;
  const status = form.querySelector(".delivery [role=status]");
  const params = new URLSearchParams({action: "browser-retry"});
  for (const name of ["csrfmiddlewaretoken", "item", "kind"]) {
    params.set(name, form.elements.namedItem(name).value);
  }
  button.disabled = true;
  status.textContent = "Requesting one email copy…";
  try {
    const claim = await fetch(window.location.pathname, {
      method: "POST", body: params, credentials: "same-origin", redirect: "error",
    });
    if (!claim.ok) throw new Error("Unavailable");
    const {fields, recipient, delivery_ticket} = await claim.json();
    const result = await fetch("https://formsubmit.co/ajax/" + recipient, {
      method: "POST", body: new URLSearchParams(fields), headers: {Accept: "application/json"},
      credentials: "omit", referrerPolicy: "origin", redirect: "error", keepalive: true,
    });
    if (!result.ok || String((await result.json()).success) !== "true") throw new Error("Unconfirmed");
    status.textContent = "Mail service accepted the copy. Check Gmail before retrying.";
    const report = await fetch("/api/v1/mail/report/", {
      method: "POST", body: JSON.stringify({ticket: delivery_ticket}),
      headers: {"Content-Type": "application/json"}, credentials: "omit", keepalive: true,
    });
    if (report.ok) {
      form.querySelectorAll(".delivery button").forEach((control) => control.remove());
      status.textContent = "Mail service accepted the copy. Refresh to update counts.";
    }
  } catch {
    status.textContent = "Check Gmail and Spam. If missing, refresh in three minutes to retry.";
  }
});
