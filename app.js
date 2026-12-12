const goodDeedButton = document.querySelector("#good-deed");
const missYouButton = document.querySelector("#miss-you");
const ticketList = document.querySelector("#tickets");
const activityList = document.querySelector("#activity");

const storageKey = "little-things-tickets";
const swipeThreshold = 60;

let tickets = [];

function saveTickets(updatedTickets) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(updatedTickets));
  } catch {
    window.alert("Your browser could not save the wallet. Please try again.");
    return;
  }

  tickets = updatedTickets;
  renderWallet();
}

function createTicket(type, question) {
  const reason = window.prompt(question)?.trim();
  if (!reason) return;

  const ticket = {
    type,
    reason,
    createdAt: Date.now(),
    usedAt: null,
  };

  saveTickets([ticket, ...tickets]);
}

function useTicket(ticket) {
  if (ticket.usedAt !== null) return;

  const updatedTickets = tickets.map((item) => {
    if (item === ticket) {
      return { ...item, usedAt: Date.now() };
    }

    return item;
  });

  saveTickets(updatedTickets);
}

function buildTicketRow(ticket) {
  const row = document.createElement("li");
  row.className = "ticket";

  const ticketText = document.createElement("span");
  ticketText.textContent = `${ticket.type} — ${ticket.reason}`;

  const useButton = document.createElement("button");
  useButton.type = "button";
  useButton.textContent = "Use ticket";
  useButton.addEventListener("click", () => useTicket(ticket));

  let swipeStart = null;

  function resetSwipe() {
    swipeStart = null;
    row.classList.remove("is-dragging");
    row.style.transform = "";
  }

  row.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    if (event.target.closest?.("button")) return;

    event.preventDefault();
    swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };

    row.classList.add("is-dragging");
    row.setPointerCapture(event.pointerId);
  });

  row.addEventListener("pointermove", (event) => {
    if (swipeStart?.id !== event.pointerId) return;

    const horizontal = event.clientX - swipeStart.x;
    const offset = Math.max(0, Math.min(horizontal, swipeThreshold));
    row.style.transform = `translateX(${offset}px)`;
  });

  row.addEventListener("pointerup", (event) => {
    if (swipeStart?.id !== event.pointerId) return;

    const horizontal = event.clientX - swipeStart.x;
    const vertical = event.clientY - swipeStart.y;

    resetSwipe();

    if (horizontal >= swipeThreshold && horizontal > Math.abs(vertical)) {
      useTicket(ticket);
    }
  });

  row.addEventListener("pointercancel", resetSwipe);
  row.addEventListener("lostpointercapture", resetSwipe);

  row.append(ticketText, useButton);
  return row;
}

function renderWallet() {
  ticketList.replaceChildren();
  activityList.replaceChildren();

  const events = [];

  for (const ticket of tickets) {
    events.push({ action: "Created", time: ticket.createdAt, ticket });

    if (ticket.usedAt === null) {
      ticketList.append(buildTicketRow(ticket));
    } else {
      events.push({ action: "Used", time: ticket.usedAt, ticket });
    }
  }

  events.sort((a, b) => b.time - a.time);

  for (const { action, time, ticket } of events) {
    const entry = document.createElement("li");
    const date = new Date(time).toLocaleString();

    entry.textContent =
      `${date} — ${action} a ${ticket.type} ticket — ${ticket.reason}`;

    activityList.append(entry);
  }
}

function startWallet() {
  try {
    const savedTickets = localStorage.getItem(storageKey);
    if (savedTickets !== null) tickets = JSON.parse(savedTickets);
  } catch {
    window.alert("The saved wallet could not be loaded.");
    return;
  }

  goodDeedButton.addEventListener("click", () => {
    createTicket("Good Deed", "What thoughtful thing did your partner do?");
  });

  missYouButton.addEventListener("click", () => {
    createTicket("Miss You", "What made you think of your partner today?");
  });

  renderWallet();
}

startWallet();