
const WHATSAPP_NUMBER = "5511995405664";

// PERÍODO DA AGENDA: DEZEMBRO/2026 ATÉ DEZEMBRO/2027
const FIRST_YEAR = 2026;
const FIRST_MONTH = 11; // Dezembro
const LAST_YEAR = 2027;
const LAST_MONTH = 11; // Dezembro

// Dias especiais de dezembro de 2026
const CLOSED_DAYS = [6, 15, 24, 25, 30, 31];
const PREBOOKED_DAYS = [10, 16];

const STORAGE_KEY = "byHellenNailsBookings2026-12";

const HOURS = [
    "11:00","12:00","13:00","14:00",
    "15:00", "16:00", "17:00"
];

function getAvailableHours(year, month, day) {
  // Dezembro de 2026 mantém os horários antigos
  if (year === 2026 && month === 11) {
    return HOURS;
  }

  const date = new Date(year, month, day);
  const weekDay = date.getDay();

  // Sábado (6) e domingo (0): a partir das 11h
  if (weekDay === 0 || weekDay === 6) {
    return HOURS.filter(hour => hour >= "11:00");
  }

  // Segunda a sexta: a partir das 13h
  return HOURS.filter(hour => hour >= "13:00");
}

const calendarDays = document.getElementById("calendarDays");
const calendarMessage = document.getElementById("calendarMessage");
const timeSelect = document.getElementById("timeSelect");
const serviceSelect = document.getElementById("serviceSelect");
const formFeedback = document.getElementById("formFeedback");
const calendarTitle = document.getElementById("calendarTitle");

const prevMonthButton = document.getElementById("prevMonth");
const nextMonthButton = document.getElementById("nextMonth");

let currentYear = FIRST_YEAR;
let currentMonth = FIRST_MONTH;
let selectedDate = null;


// =========================================
// ARMAZENAMENTO DOS AGENDAMENTOS
// =========================================

function getBookings() {
    try {
        const bookings = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        // Mantém os agendamentos antigos de dezembro de 2026
        return bookings.map(item => ({
            ...item,
            year: item.year ?? 2026,
            month: item.month ?? 11
        }));

    } catch {
        return [];
    }
}

function saveBookings(bookings) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(bookings)
    );
}


// =========================================
// STATUS DOS DIAS
// =========================================

function dayStatus(day) {

    // Dias fechados e pré-reservados de dezembro/2026
    if (currentYear === 2026 && currentMonth === 11) {

        if (CLOSED_DAYS.includes(day)) {
            return "closed";
        }

        if (PREBOOKED_DAYS.includes(day)) {
            return "prebooked";
        }
    }

    const bookings = getBookings();

    if (bookings.some(item =>
        item.year === currentYear &&
        item.month === currentMonth &&
        item.day === day &&
        item.status === "pending"
    )) {
        return "booked";
    }

    return "available";
}


// =========================================
// ATUALIZAR TÍTULO E SETAS
// =========================================

function updateCalendarNavigation() {

    const monthName = new Date(
        currentYear,
        currentMonth,
        1
    ).toLocaleDateString("pt-BR", {
        month: "long"
    });

    const formattedMonth =
        monthName.charAt(0).toUpperCase() + monthName.slice(1);

    calendarTitle.innerHTML =
        `${formattedMonth} <span>${currentYear}</span>`;

    prevMonthButton.disabled =
        currentYear === FIRST_YEAR &&
        currentMonth === FIRST_MONTH;

    nextMonthButton.disabled =
        currentYear === LAST_YEAR &&
        currentMonth === LAST_MONTH;
}


// =========================================
// RENDERIZAR CALENDÁRIO
// =========================================

function renderCalendar() {

    calendarDays.innerHTML = "";

    updateCalendarNavigation();

    const firstWeekday = new Date(
        currentYear,
        currentMonth,
        1
    ).getDay();

    const totalDays = new Date(
        currentYear,
        currentMonth + 1,
        0
    ).getDate();

    const monthName = new Date(
        currentYear,
        currentMonth,
        1
    ).toLocaleDateString("pt-BR", {
        month: "long"
    });

    calendarDays.setAttribute(
        "aria-label",
        `Calendário de ${monthName} de ${currentYear}`
    );

    // Espaços antes do primeiro dia do mês
    for (let i = 0; i < firstWeekday; i++) {

        const blank = document.createElement("span");

        blank.setAttribute("aria-hidden", "true");

        calendarDays.appendChild(blank);
    }

    // Criar os dias do mês
    for (let day = 1; day <= totalDays; day++) {

        const status = dayStatus(day);

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = day;
        button.dataset.day = day;

        const dateText =
            `${day} de ${monthName} de ${currentYear}`;

        let statusText = ", disponível";

        if (status === "closed") {
            statusText = ", sem atendimento";
        } else if (
            status === "prebooked" ||
            status === "booked"
        ) {
            statusText = ", indisponível";
        }

        button.setAttribute(
            "aria-label",
            dateText + statusText
        );

        if (status !== "available") {

            button.disabled = true;

            button.classList.add(
                status === "closed"
                    ? "closed-day"
                    : "prebooked"
            );
        }

        if (
            selectedDate &&
            selectedDate.year === currentYear &&
            selectedDate.month === currentMonth &&
            selectedDate.day === day
        ) {
            button.classList.add("selected");
        }

        button.addEventListener("click", () => {
            selectDay(day);
        });

        calendarDays.appendChild(button);
    }
}


// =========================================
// SELECIONAR UMA DATA
// =========================================

function selectDay(day) {

    selectedDate = {
        year: currentYear,
        month: currentMonth,
        day: day
    };

    renderCalendar();

    const date = new Date(
        selectedDate.year,
        selectedDate.month,
        selectedDate.day
    );

    const formattedDate = date.toLocaleDateString("pt-BR");

    calendarMessage.textContent =
        `Data selecionada: ${formattedDate}. Agora escolha um horário.`;

    timeSelect.disabled = false;

    timeSelect.innerHTML =
        '<option value="">Selecione um horário</option>';

    const bookings = getBookings();

    HOURS.forEach(hour => {
      const availableHours = getAvailableHours(
  selectedDate.year,
  selectedDate.month,
  selectedDate.day
);

availableHours.forEach(hour => {
  const option = document.createElement("option");
  option.value = hour;
  option.textContent = hour;
  timeSelect.appendChild(option);
});

        const alreadyUsed = bookings.some(item =>
            item.year === selectedDate.year &&
            item.month === selectedDate.month &&
            item.day === selectedDate.day &&
            item.hour === hour &&
            item.status === "pending"
        );

        if (!alreadyUsed) {

            const option = document.createElement("option");

            option.value = hour;
            option.textContent = hour;

            timeSelect.appendChild(option);
        }
    });

    if (timeSelect.options.length === 1) {

        timeSelect.disabled = true;

        timeSelect.innerHTML =
            '<option value="">Sem horários disponíveis</option>';

        calendarMessage.textContent =
            "Não há horários livres nesta data. Escolha outro dia.";
    }
}


// =========================================
// NAVEGAÇÃO ENTRE OS MESES
// =========================================

function changeMonth(direction) {

    let newMonth = currentMonth + direction;
    let newYear = currentYear;

    if (newMonth < 0) {
        newMonth = 11;
        newYear--;
    }

    if (newMonth > 11) {
        newMonth = 0;
        newYear++;
    }

    // Impedir meses antes de dezembro de 2026
    if (
        newYear < FIRST_YEAR ||
        (newYear === FIRST_YEAR && newMonth < FIRST_MONTH)
    ) {
        return;
    }

    // Impedir meses depois de dezembro de 2027
    if (
        newYear > LAST_YEAR ||
        (newYear === LAST_YEAR && newMonth > LAST_MONTH)
    ) {
        return;
    }

    currentYear = newYear;
    currentMonth = newMonth;

    selectedDate = null;

    timeSelect.disabled = true;

    timeSelect.innerHTML =
        '<option value="">Escolha uma data primeiro</option>';

    calendarMessage.textContent =
        "Escolha uma data disponível para continuar.";

    renderCalendar();
}

prevMonthButton.addEventListener("click", () => {
    changeMonth(-1);
});

nextMonthButton.addEventListener("click", () => {
    changeMonth(1);
});


// =========================================
// PREÇOS DOS SERVIÇOS
// =========================================

function getSelectedPrice() {

    const option = serviceSelect.selectedOptions[0];

    if (!option || !option.dataset.price) {
        return null;
    }

    return Number(option.dataset.price);
}

function formatPrice(value) {

    return value.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function updatePrice() {

    const price = getSelectedPrice();

    document.getElementById("servicePrice").textContent =
        price === null
            ? "Selecione um serviço"
            : formatPrice(price);
}

serviceSelect.addEventListener("change", updatePrice);


// =========================================
// BOTÕES DOS COMBOS
// =========================================

document.querySelectorAll(".choose-service").forEach(button => {

    button.addEventListener("click", () => {

        const wanted = button.dataset.service.toLowerCase();

        const option = [...serviceSelect.options].find(item =>
            item.textContent.toLowerCase().startsWith(
                wanted.replace("combo ", "")
            )
        );

        if (option) {
            serviceSelect.value = option.value;
        } else {

            const exact = [...serviceSelect.options].find(item =>
                item.textContent.toLowerCase().includes(
                    wanted.replace("combo ", "")
                )
            );

            if (exact) {
                serviceSelect.value = exact.value;
            }
        }

        updatePrice();

        document.getElementById("agenda").scrollIntoView({
            behavior: "smooth"
        });

        serviceSelect.focus({
            preventScroll: true
        });
    });
});


// =========================================
// ENVIO DO AGENDAMENTO PELO WHATSAPP
// =========================================

document.getElementById("bookingForm").addEventListener("submit", event => {

    event.preventDefault();

    formFeedback.textContent = "";

    const name = document.getElementById("nameInput").value.trim();
    const service = serviceSelect.value;
    const hour = timeSelect.value;
    const home = document.getElementById("homeVisit").checked;
    const notes = document.getElementById("notesInput").value.trim();

    if (!service || !selectedDate || !hour || !name) {

        formFeedback.textContent =
            "Preencha serviço, data, horário e nome para continuar.";

        return;
    }

    const day = selectedDate.day;

    if (dayStatus(day) !== "available") {

        formFeedback.textContent =
            "Essa data não está mais disponível. Escolha outro dia.";

        renderCalendar();

        return;
    }

    const bookings = getBookings();

    const alreadyBooked = bookings.some(item =>
        item.year === selectedDate.year &&
        item.month === selectedDate.month &&
        item.day === selectedDate.day &&
        item.hour === hour &&
        item.status === "pending"
    );

    if (alreadyBooked) {

        formFeedback.textContent =
            "Esse horário acabou de ser selecionado. Escolha outro.";

        selectDay(day);

        return;
    }

    const booking = {
        year: selectedDate.year,
        month: selectedDate.month,
        day: selectedDate.day,
        hour,
        service,
        name,
        home,
        notes,
        status: "pending",
        createdAt: new Date().toISOString()
    };

    bookings.push(booking);

    saveBookings(bookings);

    const date = new Date(
        selectedDate.year,
        selectedDate.month,
        selectedDate.day
    ).toLocaleDateString("pt-BR");

    renderCalendar();

    const message = [
        "Olá, Hellen! Gostaria de solicitar um agendamento.",
        `Nome: ${name}`,
        `Serviço: ${service}`,
        `Data: ${date}`,
        `Horário desejado: ${hour}`,
        `Atendimento: ${home
            ? "A domicílio (consultar taxa adicional)"
            : "No espaço da profissional"}`,
        notes ? `Observações: ${notes}` : "",
        "Se possível, confirme a disponibilidade. Obrigada!"
    ].filter(Boolean).join("\n");

    formFeedback.textContent =
        "Solicitação preparada! O WhatsApp será aberto para você enviar a mensagem.";

    window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener"
    );

    calendarMessage.textContent =
        `O horário ${hour} do dia ${date} ficou reservado neste navegador enquanto aguarda confirmação.`;

    timeSelect.value = "";
});


// =========================================
// MENU MOBILE
// =========================================

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

menuToggle.addEventListener("click", () => {

    const open =
        menuToggle.getAttribute("aria-expanded") !== "true";

    menuToggle.setAttribute("aria-expanded", String(open));

    menuToggle.setAttribute(
        "aria-label",
        open ? "Fechar menu" : "Abrir menu"
    );

    nav.classList.toggle("open", open);
});

nav.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

        nav.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.setAttribute("aria-label", "Abrir menu");
    });
});


// =========================================
// INICIALIZAÇÃO
// =========================================

renderCalendar();
updatePrice();


// =========================================
// BY HELLEN NAILS — INTERAÇÕES E ANIMAÇÕES
// =========================================

document.addEventListener("DOMContentLoaded", function () {

    // EFEITO DE SELEÇÃO DOS COMBOS

    const combos = document.querySelectorAll(".combo-card");

    combos.forEach(function (card) {

        card.addEventListener("click", function () {

            combos.forEach(function (outroCard) {
                outroCard.classList.remove("is-active");
            });

            card.classList.add("is-active");
        });
    });


    // ANIMAÇÕES AO ROLAR A PÁGINA

    const elementos = document.querySelectorAll(
        ".hero-copy, .hero-art, .section-heading, .price-card, .price-aside, .combo-card, .gallery-tile, .booking-card, .contact-card, .about-photo, .about-copy"
    );

    elementos.forEach(function (elemento) {
        elemento.classList.add("motion-reveal");
    });

    document.body.classList.add("motion-ready");

    const observador = new IntersectionObserver(function (entradas) {

        entradas.forEach(function (entrada) {

            if (entrada.isIntersecting) {

                entrada.target.classList.add("is-visible");

                observador.unobserve(entrada.target);
            }
        });

    }, {
        threshold: 0.12
    });

    elementos.forEach(function (elemento) {
        observador.observe(elemento);
    });
});



// =========================================
// ALTERNÂNCIA ENTRE TEMA CLARO E ESCURO
// =========================================

const themeToggle = document.getElementById("themeToggle");
const themeIcon = themeToggle?.querySelector(".theme-toggle-icon");
const THEME_STORAGE_KEY = "byHellenTheme";

function applyTheme(theme) {
    const darkMode = theme === "dark";

    document.body.classList.toggle("dark-mode", darkMode);

    if (themeToggle && themeIcon) {
        themeIcon.textContent = darkMode ? "☀" : "☾";
        themeToggle.setAttribute("aria-pressed", String(darkMode));
        themeToggle.setAttribute(
            "aria-label",
            darkMode ? "Ativar tema claro" : "Ativar tema escuro"
        );
        themeToggle.setAttribute(
            "title",
            darkMode ? "Ativar tema claro" : "Ativar tema escuro"
        );
    }
}

const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
applyTheme(savedTheme === "dark" ? "dark" : "light");

themeToggle?.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("dark-mode")
        ? "light"
        : "dark";

    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    applyTheme(nextTheme);
});
