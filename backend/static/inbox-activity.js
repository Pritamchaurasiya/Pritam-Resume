// Keep in-progress notes and quotes in place when a new enquiry arrives.
(() => {
  const panel = document.querySelector("[data-activity]");
  const status = document.getElementById("activity");
  const link = document.getElementById("incoming");
  const sound = document.getElementById("sound");
  if (!panel) return;
  const copy = document.getElementById("copy-template");
  if (copy) {
    copy.hidden = false;
    copy.addEventListener("click", async () => {
      const text = document.getElementById("alert-template");
      try {
        await navigator.clipboard.writeText(text.value);
        copy.textContent = "Template copied";
      } catch {
        text.focus();
        text.select();
        copy.textContent = "Copy the selected text";
      }
    });
  }
  if (!window.fetch || !window.AbortController) return;
  let audio,
    timer,
    pending = false,
    enabled = false,
    stopped = false;
  let { orders, messages } = panel.dataset;
  const title = document.title;
  const waiting = "Checking every 45 seconds while this tab is visible.";
  status.textContent = waiting;
  function tone() {
    if (!enabled || audio?.state !== "running") return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.connect(gain).connect(audio.destination);
    const now = audio.currentTime;
    oscillator.frequency.setValueAtTime(620, now);
    oscillator.frequency.setValueAtTime(860, now + 0.1);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.37);
    oscillator.start(now);
    oscillator.stop(now + 0.4);
  }
  if (window.AudioContext) {
    sound.hidden = false;
    sound.addEventListener("click", async () => {
      try {
        audio ||= new AudioContext();
        await audio.resume();
        enabled = !enabled;
        sound.setAttribute("aria-pressed", String(enabled));
        sound.textContent = enabled ? "Sound on" : "Sound off";
        tone();
      } catch {
        sound.hidden = true;
      }
    });
  }
  function schedule() {
    clearTimeout(timer);
    if (!stopped && !document.hidden) timer = setTimeout(check, 45000);
  }
  async function check() {
    if (pending || stopped || document.hidden) return;
    pending = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 80000);
    try {
      const result = await fetch(panel.dataset.activity, {
        credentials: "same-origin",
        cache: "no-store",
        signal: controller.signal,
      });
      if (result.redirected || result.status === 401 || result.status === 403) {
        stopped = true;
        status.textContent =
          "Your session ended. Sign in again to check the inbox.";
        link.hidden = sound.hidden = true;
        return;
      }
      if (!result.ok) throw new Error();
      const latest = await result.json();
      if (
        typeof latest.orders !== "string" ||
        typeof latest.messages !== "string"
      )
        throw new Error();
      const newOrder = latest.orders > orders;
      const newMessage = latest.messages > messages;
      if (newOrder || newMessage) {
        orders = latest.orders;
        messages = latest.messages;
        const label =
          newOrder && newMessage
            ? "New website requests and messages"
            : newOrder
              ? "New website request"
              : "New contact message";
        document.title = label + " · " + title;
        status.textContent =
          label + ". Save your edits before opening the latest enquiries.";
        link.hidden = false;
        if (!document.hidden) tone();
      } else if (link.hidden) status.textContent = waiting;
    } catch {
      if (link.hidden)
        status.textContent =
          "Connection interrupted. I’ll check again shortly.";
    } finally {
      pending = false;
      clearTimeout(timeout);
      schedule();
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTimeout(timer);
    else check();
  });
  window.addEventListener("online", check);
  schedule();
})();
