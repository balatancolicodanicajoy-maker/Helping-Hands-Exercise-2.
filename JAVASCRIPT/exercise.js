"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const MIN_DONATION = 50;
  const MAX_DONATION = 10000000;
  const NAME_PATTERN = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]*$/;

  // Application State
  const causes = {
    food: {
      name: "Child Nutrition Drive",
      raised: 18500,
      goal: 30000
    },
    education: {
      name: "School Supplies Kit",
      raised: 12000,
      goal: 25000
    },
    medical: {
      name: "Community Medical Aid",
      raised: 21500,
      goal: 40000
    }
  };

  let totalSupporters = 48;

  // DOM Elements
  const navbar = document.querySelector(".navbar");
  const menuBtn = document.getElementById("menuBtn");
  const menu = document.getElementById("menu");
  const totalRaisedEl = document.getElementById("totalRaised");
  const supporterCountEl = document.getElementById("supporterCount");
  const causeSelect = document.getElementById("causeSelect");
  const customAmountInput = document.getElementById("customAmount");
  const donorNameInput = document.getElementById("donorName");
  const donationForm = document.getElementById("donationForm");
  const formMessage = document.getElementById("formMessage");
  const supporterList = document.getElementById("supporterList");
  const amountButtons = document.querySelectorAll(".amount-btn");
  const supportButtons = document.querySelectorAll(".support-btn");
  const currentYearEl = document.getElementById("currentYear");

  // Guard check in case required DOM nodes are missing
  if (
    !menuBtn ||
    !menu ||
    !totalRaisedEl ||
    !supporterCountEl ||
    !causeSelect ||
    !customAmountInput ||
    !donorNameInput ||
    !donationForm ||
    !formMessage ||
    !supporterList
  ) {
    return;
  }

  const navLinks = menu.querySelectorAll("a");

  // Format integer amount consistently with Philippine Peso symbol
  function formatPHP(amount) {
    return `₱${Math.round(amount).toLocaleString("en-PH")}`;
  }

  // Close mobile menu and sync ARIA state
  function closeMenu() {
    menu.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
  }

  // Sync active state on quick amount buttons
  function syncAmountButtons(selectedValue) {
    amountButtons.forEach((btn) => {
      const isSelected = btn.dataset.amount === String(selectedValue);
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });
  }

  // Update all progress bars and hero summary totals
  function renderStats() {
    let grandTotal = 0;

    Object.entries(causes).forEach(([key, cause]) => {
      grandTotal += cause.raised;

      const card = document.querySelector(`.cause-card[data-cause="${key}"]`);
      if (!card) return;

      const rawPercent = Math.round((cause.raised / cause.goal) * 100);
      const displayPercent = Math.min(100, rawPercent);
      const isComplete = cause.raised >= cause.goal;

      const raisedEl = card.querySelector(".raised-amount");
      const fillEl = card.querySelector(".progress-fill");
      const barEl = card.querySelector(".progress-bar");
      const percentEl = card.querySelector(".progress-percent");

      if (raisedEl) raisedEl.textContent = formatPHP(cause.raised);
      if (fillEl) {
        fillEl.style.width = `${displayPercent}%`;
        fillEl.classList.toggle("is-complete", isComplete);
      }
      if (barEl) barEl.setAttribute("aria-valuenow", String(displayPercent));
      if (percentEl) {
        percentEl.textContent = isComplete
          ? `${displayPercent}% funded — Goal reached!`
          : `${displayPercent}% funded`;
      }
    });

    totalRaisedEl.textContent = formatPHP(grandTotal);
    supporterCountEl.textContent = totalSupporters.toLocaleString("en-PH");
  }

  // Display feedback message below the form
  function showMessage(text, type) {
    formMessage.textContent = text;
    formMessage.className = type ? `form-message ${type}` : "form-message";
  }

  // Safely prepend a new supporter item without using innerHTML
  function addSupporterToList(name, causeName, amount) {
    const listItem = document.createElement("li");

    const infoWrapper = document.createElement("div");
    infoWrapper.className = "supporter-info";

    const nameEl = document.createElement("strong");
    nameEl.textContent = name;

    const causeEl = document.createElement("span");
    causeEl.textContent = causeName;

    infoWrapper.appendChild(nameEl);
    infoWrapper.appendChild(causeEl);

    const badgeEl = document.createElement("strong");
    badgeEl.className = "donation-badge";
    badgeEl.textContent = formatPHP(amount);

    listItem.appendChild(infoWrapper);
    listItem.appendChild(badgeEl);

    supporterList.prepend(listItem);
  }

  // 1. Mobile Navigation Toggle, Outside Click, and Escape Key
  menuBtn.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (navbar && !navbar.contains(event.target) && menu.classList.contains("is-open")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      closeMenu();
      menuBtn.focus();
    }
  });

  // 2. Quick Amount Selection
  amountButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.amount;
      customAmountInput.value = value;
      syncAmountButtons(value);
      showMessage("", "");
    });
  });

  customAmountInput.addEventListener("input", () => {
    syncAmountButtons(customAmountInput.value.trim());
  });

  // 3. "Support This Cause" Card Buttons
  supportButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetCause = button.dataset.targetCause;
      const donateSection = document.getElementById("donate");

      if (causes[targetCause]) {
        causeSelect.value = targetCause;
        if (donateSection) {
          donateSection.scrollIntoView({ behavior: "smooth" });
        }
        customAmountInput.focus();
      }
    });
  });

  // 4. Donation Form Submission & Validation
  donationForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const selectedCauseKey = causeSelect.value;
    const rawAmount = customAmountInput.value.trim();
    const amount = Number(rawAmount);
    const donorName = donorNameInput.value.trim().replace(/\s+/g, " ");

    if (!causes[selectedCauseKey]) {
      showMessage("Please select a valid cause.", "error");
      return;
    }

    if (
      rawAmount === "" ||
      !Number.isInteger(amount) ||
      amount < MIN_DONATION ||
      amount > MAX_DONATION
    ) {
      showMessage(
        `Please enter a whole peso amount between ${formatPHP(MIN_DONATION)} and ${formatPHP(MAX_DONATION)}.`,
        "error"
      );
      customAmountInput.focus();
      return;
    }

    if (donorName.length < 2 || !NAME_PATTERN.test(donorName)) {
      showMessage("Please enter a valid name using letters (at least 2 characters).", "error");
      donorNameInput.focus();
      return;
    }

    // Update state and UI
    causes[selectedCauseKey].raised += amount;
    totalSupporters += 1;

    renderStats();
    addSupporterToList(donorName, causes[selectedCauseKey].name, amount);

    showMessage(
      `Thank you, ${donorName}! Your ${formatPHP(amount)} donation to ${causes[selectedCauseKey].name} has been recorded.`,
      "success"
    );

    // Reset inputs while keeping selected cause active
    donationForm.reset();
    causeSelect.value = selectedCauseKey;
    syncAmountButtons("");
  });

  // 5. Initialize Footer Year & UI
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }
  renderStats();
});