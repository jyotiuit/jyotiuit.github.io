(() => {
  const TRAINS_KEY = "bharat_yatra_demo_trains_v1";
  const BOOKINGS_KEY = "bharat_yatra_demo_bookings_v1";

  const getDefaultDate = (offsetDays = 1) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split("T")[0];
  };

  const DEFAULT_TRAINS = [
    {
      id: 101,
      trainName: "Kashi Vishwanath Express",
      trainNumber: "15128",
      from: "New Delhi",
      to: "Varanasi",
      date: getDefaultDate(1),
      departure: "11:35",
      arrival: "04:40",
      seats: 120,
      fare: 620
    },
    {
      id: 102,
      trainName: "Shiv Ganga SF Express",
      trainNumber: "12560",
      from: "New Delhi",
      to: "Varanasi",
      date: getDefaultDate(1),
      departure: "20:05",
      arrival: "06:10",
      seats: 85,
      fare: 740
    },
    {
      id: 103,
      trainName: "Karnavati Express",
      trainNumber: "12933",
      from: "Mumbai",
      to: "Ahmedabad",
      date: getDefaultDate(1),
      departure: "14:05",
      arrival: "21:25",
      seats: 96,
      fare: 540
    },
    {
      id: 104,
      trainName: "Rajdhani Express",
      trainNumber: "12302",
      from: "New Delhi",
      to: "Howrah",
      date: getDefaultDate(2),
      departure: "16:50",
      arrival: "09:55",
      seats: 64,
      fare: 1850
    }
  ];

  const DEFAULT_BOOKINGS = [
    {
      id: 1,
      pnr: "PNR482910",
      trainId: 101,
      trainName: "Kashi Vishwanath Express",
      trainNumber: "15128",
      from: "New Delhi",
      to: "Varanasi",
      passenger: { name: "Aarav Sharma", age: "26", gender: "Male" },
      travelClass: "3AC",
      seats: 1,
      totalFare: 1240,
      date: getDefaultDate(1)
    }
  ];

  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));

  const readStore = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const writeStore = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
  };

  if (!localStorage.getItem(TRAINS_KEY)) {
    writeStore(TRAINS_KEY, DEFAULT_TRAINS);
  }
  if (!localStorage.getItem(BOOKINGS_KEY)) {
    writeStore(BOOKINGS_KEY, DEFAULT_BOOKINGS);
  }

  // Tabs
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      tabPanels.forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      document.getElementById(btn.dataset.tab)?.classList.add("active");
    });
  });

  // Elements
  const fromInput = document.getElementById("fromStation");
  const toInput = document.getElementById("toStation");
  const dateInput = document.getElementById("journeyDate");
  const adminDateInput = document.getElementById("adminDate");
  const resultsList = document.getElementById("trainResultsList");
  const resultsCount = document.getElementById("resultsCount");
  const quickRoutes = document.getElementById("quickRoutes");

  const bookDrawer = document.getElementById("demoBookForm");
  const selectedTrainLabel = document.getElementById("selectedTrainLabel");
  const bookTrainId = document.getElementById("bookTrainId");
  const travelClassSelect = document.getElementById("travelClass");
  const seatCountInput = document.getElementById("seatCount");
  const farePreview = document.getElementById("farePreview");
  const bookingConfirmation = document.getElementById("bookingConfirmation");

  if (dateInput) dateInput.value = getDefaultDate(1);
  if (adminDateInput) adminDateInput.value = getDefaultDate(1);

  let activeTrainForBooking = null;

  const computeFare = (train, travelClass, seats) => {
    const multiplier = travelClass === "3AC" ? 1.8 : 1;
    return Math.round(Number(train.fare) * multiplier) * Number(seats || 1);
  };

  const updateFarePreview = () => {
    if (!activeTrainForBooking) return;
    const total = computeFare(
      activeTrainForBooking,
      travelClassSelect.value,
      seatCountInput.value
    );
    farePreview.textContent = `₹${total}`;
  };

  const openBookingForm = (train) => {
    activeTrainForBooking = train;
    bookTrainId.value = train.id;
    selectedTrainLabel.textContent = `${train.trainName} (${train.trainNumber})`;
    bookingConfirmation.classList.add("hidden");
    bookDrawer.classList.remove("hidden");
    updateFarePreview();
  };

  const renderTrains = (trains, label) => {
    resultsList.innerHTML = "";
    resultsCount.textContent = `${trains.length} ${trains.length === 1 ? "train" : "trains"} (${label})`;

    if (trains.length === 0) {
      resultsList.innerHTML = `<p class="muted">No matching trains found for this route and date. Try "Show All Trains" or add one in the Admin tab.</p>`;
      return;
    }

    trains.forEach((train) => {
      const item = document.createElement("div");
      item.className = "train-item";

      const info = document.createElement("div");
      const title = document.createElement("h4");
      title.textContent = `${train.trainName} (${train.trainNumber})`;

      const route = document.createElement("p");
      route.className = "train-meta";
      route.textContent = `${train.from} → ${train.to} · Date: ${train.date}`;

      const meta = document.createElement("p");
      meta.className = "train-meta";
      meta.textContent = `Base Fare: ₹${train.fare} · Seats Available: ${train.seats}`;

      info.append(title, route, meta);

      const bookBtn = document.createElement("button");
      bookBtn.type = "button";
      bookBtn.className = "btn btn-primary";
      bookBtn.textContent = "Book Now";
      bookBtn.addEventListener("click", () => openBookingForm(train));

      item.append(info, bookBtn);
      resultsList.appendChild(item);
    });
  };

  const renderQuickRoutes = () => {
    const trains = readStore(TRAINS_KEY, DEFAULT_TRAINS);
    quickRoutes.innerHTML = "";
    const seen = new Set();
    trains.slice(0, 4).forEach((t) => {
      const key = `${t.from}|${t.to}|${t.date}`;
      if (seen.has(key)) return;
      seen.add(key);
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "route-chip";
      chip.textContent = `${t.from} → ${t.to}`;
      chip.addEventListener("click", () => {
        fromInput.value = t.from;
        toInput.value = t.to;
        dateInput.value = t.date;
        const matched = readStore(TRAINS_KEY, DEFAULT_TRAINS).filter(
          (item) =>
            item.from.toLowerCase() === t.from.toLowerCase() &&
            item.to.toLowerCase() === t.to.toLowerCase() &&
            item.date === t.date
        );
        renderTrains(matched, "matched");
      });
      quickRoutes.appendChild(chip);
    });
  };

  document.getElementById("demoSearchForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const from = fromInput.value.trim().toLowerCase();
    const to = toInput.value.trim().toLowerCase();
    const date = dateInput.value;
    const trains = readStore(TRAINS_KEY, DEFAULT_TRAINS);
    const matched = trains.filter(
      (t) =>
        t.from.toLowerCase() === from &&
        t.to.toLowerCase() === to &&
        t.date === date
    );
    renderTrains(matched, "matched");
  });

  document.getElementById("showAllTrainsBtn")?.addEventListener("click", () => {
    renderTrains(readStore(TRAINS_KEY, DEFAULT_TRAINS), "all");
  });

  document.getElementById("cancelBookBtn")?.addEventListener("click", () => {
    bookDrawer.classList.add("hidden");
    activeTrainForBooking = null;
  });

  travelClassSelect?.addEventListener("change", updateFarePreview);
  seatCountInput?.addEventListener("input", updateFarePreview);

  bookDrawer?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!activeTrainForBooking) return;

    const name = document.getElementById("passengerName").value.trim();
    const age = document.getElementById("passengerAge").value.trim();
    const gender = document.getElementById("passengerGender").value;
    const travelClass = travelClassSelect.value;
    const seats = Math.max(1, parseInt(seatCountInput.value, 10) || 1);
    const totalFare = computeFare(activeTrainForBooking, travelClass, seats);
    const pnr = "PNR" + Math.floor(100000 + Math.random() * 900000);

    const booking = {
      id: Date.now(),
      pnr,
      trainId: activeTrainForBooking.id,
      trainName: activeTrainForBooking.trainName,
      trainNumber: activeTrainForBooking.trainNumber,
      from: activeTrainForBooking.from,
      to: activeTrainForBooking.to,
      passenger: { name, age, gender },
      travelClass,
      seats,
      totalFare,
      date: activeTrainForBooking.date
    };

    const bookings = readStore(BOOKINGS_KEY, DEFAULT_BOOKINGS);
    bookings.unshift(booking);
    writeStore(BOOKINGS_KEY, bookings);

    bookDrawer.classList.add("hidden");
    bookingConfirmation.innerHTML = "";
    const heading = document.createElement("h4");
    heading.textContent = "Booking Confirmed!";
    const summary = document.createElement("p");
    summary.innerHTML = `PNR: <strong>${escapeHtml(pnr)}</strong> &middot; ${escapeHtml(booking.trainName)} (${escapeHtml(booking.from)} &rarr; ${escapeHtml(booking.to)}) &middot; ${escapeHtml(seats)} seat(s) in ${escapeHtml(travelClass)} &middot; Total: <strong>₹${escapeHtml(totalFare)}</strong>`;
    const checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "text-link";
    checkBtn.textContent = "Inspect in PNR Status tab →";
    checkBtn.addEventListener("click", () => {
      document.querySelector('[data-tab="pnr-panel"]')?.click();
      document.getElementById("pnrInput").value = pnr;
      renderPnrResult(pnr);
    });
    bookingConfirmation.append(heading, summary, checkBtn);
    bookingConfirmation.classList.remove("hidden");
    renderRecentBookings();
  });

  // PNR Lookup
  const pnrOutput = document.getElementById("pnrOutput");
  const recentBookingsList = document.getElementById("recentBookingsList");

  const renderPnrResult = (pnrValue) => {
    const clean = pnrValue.trim().toUpperCase();
    const bookings = readStore(BOOKINGS_KEY, DEFAULT_BOOKINGS);
    const match = bookings.find((b) => b.pnr.toUpperCase() === clean);

    pnrOutput.innerHTML = "";
    if (!match) {
      pnrOutput.innerHTML = `<p class="muted">No booking found for <code>${escapeHtml(clean)}</code>.</p>`;
      return;
    }

    const card = document.createElement("div");
    card.className = "pnr-ticket";
    card.innerHTML = `
      <h4>Status: Confirmed &middot; ${escapeHtml(match.pnr)}</h4>
      <p><strong>Passenger:</strong> ${escapeHtml(match.passenger.name)} (${escapeHtml(match.passenger.age)}, ${escapeHtml(match.passenger.gender)})</p>
      <p><strong>Train:</strong> ${escapeHtml(match.trainName)} (${escapeHtml(match.trainNumber)})</p>
      <p><strong>Route &amp; Date:</strong> ${escapeHtml(match.from)} &rarr; ${escapeHtml(match.to)} on ${escapeHtml(match.date)}</p>
      <p><strong>Class &amp; Seats:</strong> ${escapeHtml(match.travelClass)} &times; ${escapeHtml(match.seats)} &middot; <strong>Total Fare:</strong> ₹${escapeHtml(match.totalFare)}</p>
    `;
    pnrOutput.appendChild(card);
  };

  const renderRecentBookings = () => {
    const bookings = readStore(BOOKINGS_KEY, DEFAULT_BOOKINGS);
    recentBookingsList.innerHTML = "";
    if (bookings.length === 0) return;

    const label = document.createElement("p");
    label.className = "helper-hint";
    label.textContent = "Recent Demo PNRs (click to check):";
    const row = document.createElement("div");
    row.className = "recent-chip-row";
    bookings.slice(0, 5).forEach((b) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "route-chip";
      chip.textContent = b.pnr;
      chip.addEventListener("click", () => {
        document.getElementById("pnrInput").value = b.pnr;
        renderPnrResult(b.pnr);
      });
      row.appendChild(chip);
    });
    recentBookingsList.append(label, row);
  };

  document.getElementById("demoPnrForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    renderPnrResult(document.getElementById("pnrInput").value);
  });

  // Admin Add Train
  document.getElementById("demoAdminForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const newTrain = {
      id: Date.now(),
      trainName: document.getElementById("adminTrainName").value.trim(),
      trainNumber: document.getElementById("adminTrainNumber").value.trim(),
      from: document.getElementById("adminFrom").value.trim(),
      to: document.getElementById("adminTo").value.trim(),
      date: document.getElementById("adminDate").value,
      seats: parseInt(document.getElementById("adminSeats").value, 10) || 100,
      fare: parseInt(document.getElementById("adminFare").value, 10) || 500
    };

    const trains = readStore(TRAINS_KEY, DEFAULT_TRAINS);
    trains.unshift(newTrain);
    writeStore(TRAINS_KEY, trains);

    const feedback = document.getElementById("adminFeedback");
    feedback.textContent = `Added ${newTrain.trainName} (${newTrain.trainNumber}) for ${newTrain.from} → ${newTrain.to}.`;
    e.target.reset();
    if (adminDateInput) adminDateInput.value = getDefaultDate(1);
    renderQuickRoutes();
    renderTrains(trains, "all");
  });

  document.getElementById("resetDemoBtn")?.addEventListener("click", () => {
    writeStore(TRAINS_KEY, DEFAULT_TRAINS);
    writeStore(BOOKINGS_KEY, DEFAULT_BOOKINGS);
    renderQuickRoutes();
    renderTrains(DEFAULT_TRAINS, "all");
    renderRecentBookings();
    pnrOutput.innerHTML = `<p class="muted">Demo data reset. Try <code>PNR482910</code> or create a new booking.</p>`;
  });

  renderQuickRoutes();
  renderTrains(readStore(TRAINS_KEY, DEFAULT_TRAINS), "all");
  renderRecentBookings();
})();
