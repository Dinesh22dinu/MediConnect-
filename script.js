/* ===========================================================
   DOCTOR DATA (seed) — photos via pravatar.cc placeholder service
   =========================================================== */
const doctors = [
  { id: 1, name: "Dr. Ananya Rao", specialty: "General Physician", experience: "9 yrs experience", rating: 4.8, fee: 500,
    photo: "https://i.pravatar.cc/150?img=47", bio: "Specializes in general wellness, fever, infections, and preventive check-ups." },
  { id: 2, name: "Dr. Karthik Iyer", specialty: "Cardiologist", experience: "14 yrs experience", rating: 4.9, fee: 900,
    photo: "https://i.pravatar.cc/150?img=13", bio: "Focused on heart health, hypertension management, and cardiac screening." },
  { id: 3, name: "Dr. Meera Nair", specialty: "Dermatologist", experience: "7 yrs experience", rating: 4.7, fee: 700,
    photo: "https://i.pravatar.cc/150?img=45", bio: "Treats skin conditions, acne, allergies, and cosmetic dermatology." },
  { id: 4, name: "Dr. Rohan Verma", specialty: "Pediatrician", experience: "11 yrs experience", rating: 4.9, fee: 600,
    photo: "https://i.pravatar.cc/150?img=14", bio: "Child healthcare specialist covering infant to teen wellness and vaccinations." },
  { id: 5, name: "Dr. Sneha Reddy", specialty: "Gynecologist", experience: "10 yrs experience", rating: 4.8, fee: 750,
    photo: "https://i.pravatar.cc/150?img=32", bio: "Women's health specialist covering prenatal care and general gynecology." },
  { id: 6, name: "Dr. Arjun Menon", specialty: "Orthopedic", experience: "13 yrs experience", rating: 4.6, fee: 800,
    photo: "https://i.pravatar.cc/150?img=51", bio: "Specializes in joint pain, fractures, sports injuries, and physiotherapy referrals." },
  { id: 7, name: "Dr. Priya Sharma", specialty: "Dentist", experience: "6 yrs experience", rating: 4.7, fee: 400,
    photo: "https://i.pravatar.cc/150?img=44", bio: "General dentistry, root canal treatment, and cosmetic dental procedures." },
  { id: 8, name: "Dr. Vikram Das", specialty: "ENT Specialist", experience: "8 yrs experience", rating: 4.5, fee: 600,
    photo: "https://i.pravatar.cc/150?img=15", bio: "Ear, nose, and throat specialist treating sinus, hearing, and voice issues." },
];

const TIME_SLOTS = ["09:00 AM","09:30 AM","10:00 AM","10:30 AM","11:00 AM","11:30 AM",
  "02:00 PM","02:30 PM","03:00 PM","03:30 PM","04:00 PM","04:30 PM"];

/* ===========================================================
   STATE
   =========================================================== */
let bookings = JSON.parse(localStorage.getItem("mediconnect_bookings") || "[]");
let activeSpecialty = "all";
let searchTerm = "";
let selectedDoctor = null;
let selectedDate = null;
let selectedTime = null;

function saveBookings(){
  localStorage.setItem("mediconnect_bookings", JSON.stringify(bookings));
}

/* ===========================================================
   NAVIGATION
   =========================================================== */
function showView(name){
  document.querySelectorAll(".view").forEach(v => v.classList.add("hidden"));
  document.getElementById("view-" + name).classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (name === "appointments") renderAppointments();
}

document.querySelectorAll("[data-nav]").forEach(el => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    showView(el.dataset.nav);
  });
});

/* ===========================================================
   SEARCH / DOCTOR LIST
   =========================================================== */
function renderDoctorGrid(){
  const filtered = doctors.filter(d => {
    const matchesSpec = activeSpecialty === "all" || d.specialty === activeSpecialty;
    const matchesSearch = (d.name + " " + d.specialty).toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSpec && matchesSearch;
  });

  document.getElementById("resultsCount").textContent =
    `${filtered.length} doctor${filtered.length !== 1 ? "s" : ""} found`;

  const grid = document.getElementById("doctorGrid");
  if (filtered.length === 0){
    grid.innerHTML = `<p class="empty-state" style="grid-column:1/-1;">No doctors match your search.</p>`;
    return;
  }

  grid.innerHTML = filtered.map(d => {
    const nextSlot = getNextAvailableSlot(d.id);
    return `
      <div class="doctor-card" data-id="${d.id}">
        <div class="doctor-card-top">
          <img src="${d.photo}" alt="${d.name}">
          <div>
            <p class="doctor-card-name">${d.name}</p>
            <p class="doctor-card-spec">${d.specialty}</p>
            <p class="doctor-card-exp">${d.experience}</p>
          </div>
        </div>
        <div class="doctor-card-meta">
          <span class="rating">★ ${d.rating}</span>
          <span>₹${d.fee} consultation</span>
        </div>
        <div class="doctor-card-next">${nextSlot ? `Next available: ${nextSlot}` : "Fully booked today"}</div>
        <button class="btn btn-primary">View Availability</button>
      </div>
    `;
  }).join("");

  grid.querySelectorAll(".doctor-card").forEach(card => {
    card.addEventListener("click", () => openDoctor(parseInt(card.dataset.id)));
  });
}

function getNextAvailableSlot(doctorId){
  const dates = getUpcomingDates();
  for (const d of dates){
    const booked = getBookedSlots(doctorId, d.iso);
    const free = TIME_SLOTS.find(t => !booked.includes(t));
    if (free) return `${d.label}, ${free}`;
  }
  return null;
}

document.getElementById("searchInput").addEventListener("input", (e) => {
  searchTerm = e.target.value;
  renderDoctorGrid();
});
document.getElementById("searchBtn").addEventListener("click", () => renderDoctorGrid());

document.getElementById("specialtyChips").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  chip.classList.add("active");
  activeSpecialty = chip.dataset.specialty;
  renderDoctorGrid();
});

/* ===========================================================
   DATE HELPERS
   =========================================================== */
function getUpcomingDates(){
  const days = [];
  for (let i = 0; i < 6; i++){
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push({
      iso: d.toISOString().slice(0, 10),
      dow: d.toLocaleDateString("en-US", { weekday: "short" }),
      dnum: d.getDate(),
      label: i === 0 ? "Today" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    });
  }
  return days;
}

function getBookedSlots(doctorId, dateIso){
  return bookings
    .filter(b => b.doctorId === doctorId && b.date === dateIso && b.status !== "cancelled")
    .map(b => b.time);
}

/* ===========================================================
   DOCTOR DETAIL + SLOT SELECTION
   =========================================================== */
function openDoctor(id){
  selectedDoctor = doctors.find(d => d.id === id);
  selectedDate = null;
  selectedTime = null;

  document.getElementById("dDocPhoto").src = selectedDoctor.photo;
  document.getElementById("dDocName").textContent = selectedDoctor.name;
  document.getElementById("dDocSpecialty").textContent = selectedDoctor.specialty;
  document.getElementById("dDocExp").textContent = selectedDoctor.experience;
  document.getElementById("dDocRating").textContent = "★ " + selectedDoctor.rating;
  document.getElementById("dDocFee").textContent = "₹" + selectedDoctor.fee + " consultation fee";
  document.getElementById("dDocBio").textContent = selectedDoctor.bio;

  renderDateTabs();
  showView("doctor");
}

function renderDateTabs(){
  const dates = getUpcomingDates();
  const tabsEl = document.getElementById("dateTabs");
  tabsEl.innerHTML = dates.map((d, i) => `
    <div class="date-tab ${i === 0 ? "active" : ""}" data-date="${d.iso}">
      <span class="dow">${d.dow}</span>
      <span class="dnum">${d.dnum}</span>
    </div>
  `).join("");

  tabsEl.querySelectorAll(".date-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      tabsEl.querySelectorAll(".date-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      selectedDate = tab.dataset.date;
      selectedTime = null;
      renderSlots();
      updateContinueBtn();
    });
  });

  selectedDate = dates[0].iso;
  renderSlots();
  updateContinueBtn();
}

function renderSlots(){
  const booked = getBookedSlots(selectedDoctor.id, selectedDate);
  const grid = document.getElementById("slotGrid");
  grid.innerHTML = TIME_SLOTS.map(t => {
    const isBooked = booked.includes(t);
    const isSelected = t === selectedTime;
    return `<button class="slot-btn ${isSelected ? "selected" : ""}" data-time="${t}" ${isBooked ? "disabled" : ""}>${t}</button>`;
  }).join("");

  grid.querySelectorAll(".slot-btn:not(:disabled)").forEach(btn => {
    btn.addEventListener("click", () => {
      selectedTime = btn.dataset.time;
      renderSlots();
      updateContinueBtn();
    });
  });
}

function updateContinueBtn(){
  document.getElementById("continueToBookingBtn").disabled = !(selectedDate && selectedTime);
}

document.getElementById("continueToBookingBtn").addEventListener("click", () => {
  if (!selectedDate || !selectedTime) return;
  fillBookingSummary();
  showView("booking");
});

/* ===========================================================
   PATIENT DETAILS + CONFIRM
   =========================================================== */
function fillBookingSummary(){
  const dateObj = new Date(selectedDate);
  const dateLabel = dateObj.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  document.getElementById("sumDoctor").textContent = selectedDoctor.name;
  document.getElementById("sumSpecialty").textContent = selectedDoctor.specialty;
  document.getElementById("sumDate").textContent = dateLabel;
  document.getElementById("sumTime").textContent = selectedTime;
  document.getElementById("sumFee").textContent = "₹" + selectedDoctor.fee;
}

document.getElementById("patientForm").addEventListener("submit", (e) => {
  e.preventDefault();

  // guard against double-booking if slot was taken in another tab/session
  const stillFree = !getBookedSlots(selectedDoctor.id, selectedDate).includes(selectedTime);
  if (!stillFree){
    alert("Sorry, this slot was just booked by someone else. Please choose another time.");
    showView("doctor");
    renderSlots();
    return;
  }

  const booking = {
    id: "MC" + Date.now().toString().slice(-8),
    doctorId: selectedDoctor.id,
    doctorName: selectedDoctor.name,
    doctorPhoto: selectedDoctor.photo,
    specialty: selectedDoctor.specialty,
    fee: selectedDoctor.fee,
    date: selectedDate,
    time: selectedTime,
    status: "upcoming",
    patient: {
      name: document.getElementById("patientName").value,
      phone: document.getElementById("patientPhone").value,
      email: document.getElementById("patientEmail").value,
      dob: document.getElementById("patientDob").value,
      reason: document.getElementById("patientReason").value,
      firstVisit: document.getElementById("firstVisit").checked,
    },
    createdAt: new Date().toISOString(),
  };

  bookings.push(booking);
  saveBookings();

  const dateLabel = new Date(selectedDate).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  document.getElementById("confirmRef").textContent = "#" + booking.id;
  document.getElementById("cDoctor").textContent = `${booking.doctorName} · ${booking.specialty}`;
  document.getElementById("cDateTime").textContent = `${dateLabel}, ${booking.time}`;
  document.getElementById("cPatient").textContent = booking.patient.name;

  e.target.reset();
  showView("confirm");
});

/* ===========================================================
   MY APPOINTMENTS
   =========================================================== */
function renderAppointments(){
  const upcoming = [...bookings].sort((a, b) => new Date(a.date + " " + a.time) - new Date(b.date + " " + b.time));
  document.getElementById("appointmentsCount").textContent =
    `${upcoming.length} appointment${upcoming.length !== 1 ? "s" : ""}`;

  const list = document.getElementById("appointmentsList");
  if (upcoming.length === 0){
    list.innerHTML = `<div class="empty-state">You have no appointments yet. <a href="#" data-nav="search">Find a doctor →</a></div>`;
    list.querySelector("[data-nav]").addEventListener("click", (e) => { e.preventDefault(); showView("search"); });
    return;
  }

  list.innerHTML = upcoming.map(b => {
    const dateLabel = new Date(b.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    return `
      <div class="appointment-card">
        <img src="${b.doctorPhoto}" alt="${b.doctorName}">
        <div class="appt-info">
          <h4>${b.doctorName}</h4>
          <p>${b.specialty} · Patient: ${b.patient.name}</p>
        </div>
        <span class="appt-datetime">${dateLabel}, ${b.time}</span>
        <span class="appt-status ${b.status}">${b.status}</span>
        ${b.status === "upcoming" ? `<button class="appt-cancel" data-id="${b.id}">Cancel</button>` : ""}
      </div>
    `;
  }).join("");

  list.querySelectorAll(".appt-cancel").forEach(btn => {
    btn.addEventListener("click", () => {
      const booking = bookings.find(b => b.id === btn.dataset.id);
      if (booking && confirm("Cancel this appointment?")){
        booking.status = "cancelled";
        saveBookings();
        renderAppointments();
      }
    });
  });
}

/* ===========================================================
   INIT
   =========================================================== */
renderDoctorGrid();
