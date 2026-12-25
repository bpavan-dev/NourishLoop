
document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "nourishloopFoods";
    const RESERVATION_KEY = "nourishloopReservations";

    const form = document.getElementById("foodForm");
    const foodListings = document.getElementById("foodListings");
    const messageBox = document.getElementById("message");
    const reservationMessage = document.getElementById("reservationMessage");

    const hotelInput = document.getElementById("hotelName");
    const foodInput = document.getElementById("foodName");

    let activeCategory = "All";

    // ==========================================
    // STORAGE FUNCTIONS
    // ==========================================

    function getSavedFoods() {
        try {
            const data = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );

            return Array.isArray(data) ? data : [];

        } catch (error) {
            console.error("Food storage error:", error);
            return [];
        }
    }

    function saveFoods(foods) {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(foods)
            );
        } catch (error) {
            console.error("Unable to save foods:", error);
            alert("Unable to save food listings.");
        }
    }

    function getReservations() {
        try {
            const data = JSON.parse(
                localStorage.getItem(RESERVATION_KEY) || "[]"
            );

            return Array.isArray(data) ? data : [];

        } catch (error) {
            console.error("Reservation storage error:", error);
            return [];
        }
    }

    function saveReservations(reservations) {
        try {
            localStorage.setItem(
                RESERVATION_KEY,
                JSON.stringify(reservations)
            );
        } catch (error) {
            console.error("Unable to save reservations:", error);
            alert("Unable to save reservation.");
        }
    }

    // ==========================================
    // FOOD DATA COMPATIBILITY
    // ==========================================

    function getFoodName(food) {
        return food.food || food.foodName || food.name || "Food item";
    }

    function getHotelName(food) {
        return food.hotel || food.hotelName || "Food Provider";
    }

    function getCategory(food) {
        const value = String(food.category || "").toLowerCase();

        return value === "free" ? "Free" : "Affordable";
    }

    function getReservationQuantity(reservation) {
        const value =
            reservation.requestedQuantity !== undefined
                ? reservation.requestedQuantity
                : reservation.quantity;

        return parseQuantity(value).total;
    }

    function getReservationUnit(reservation) {
        if (reservation.requestedUnit) {
            return reservation.requestedUnit;
        }

        const value =
            reservation.requestedQuantity !== undefined
                ? reservation.requestedQuantity
                : reservation.quantity;

        return parseQuantity(value).unit;
    }

    // ==========================================
    // QUANTITY PARSING
    // ==========================================

    function parseQuantity(value) {

        if (
            typeof value === "number" &&
            Number.isFinite(value)
        ) {
            return {
                total: value,
                unit: ""
            };
        }

        const match = String(value || "").trim().match(
            /^(\d+(?:\.\d+)?)\s*(.*)$/
        );

        if (!match) {
            return {
                total: 0,
                unit: ""
            };
        }

        return {
            total: Number(match[1]),
            unit: match[2].trim()
        };
    }

    // ==========================================
    // QUANTITY INFORMATION
    // ==========================================

    function getQuantityInfo(food) {

        const parsed = parseQuantity(food.quantity);
        const reservations = getReservations();

        let pending = 0;
        let confirmed = 0;
        let collected = 0;

        reservations.forEach(function (reservation) {

            if (
                String(reservation.foodId) !== String(food.id)
            ) {
                return;
            }

            const quantity = getReservationQuantity(reservation);

            if (
                !Number.isFinite(quantity) ||
                quantity <= 0
            ) {
                return;
            }

            if (reservation.status === "Pending") {
                pending += quantity;
            }

            if (reservation.status === "Confirmed") {
                confirmed += quantity;
            }

            if (reservation.status === "Collected") {
                collected += quantity;
            }
        });

        const used = pending + confirmed + collected;

        return {
            total: parsed.total,
            unit: parsed.unit,
            pending: pending,
            confirmed: confirmed,
            collected: collected,
            used: used,
            available: Math.max(0, parsed.total - used)
        };
    }

    // ==========================================
    // AUTOMATIC FOOD STATUS
    // ==========================================

    function updateFoodStatus(food) {

        const info = getQuantityInfo(food);

        if (info.available <= 0) {

            if (
                info.total > 0 &&
                info.collected >= info.total
            ) {
                food.status = "Collected";
            } else {
                food.status = "Reserved";
            }

        } else if (food.status !== "Collected") {
            food.status = "Available";
        }

        return info;
    }

    // ==========================================
    // ACTIVE RESERVATION CHECK
    // ==========================================

    function hasActiveReservations(foodId) {

        return getReservations().some(function (reservation) {

            return (
                String(reservation.foodId) === String(foodId) &&
                (
                    reservation.status === "Pending" ||
                    reservation.status === "Confirmed"
                )
            );
        });
    }

    // ==========================================
    // BUTTON CREATION
    // ==========================================

    function createButton(text, background, action) {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = text;

        button.style.background = background;
        button.style.color = "white";
        button.style.border = "none";
        button.style.padding = "10px 13px";
        button.style.borderRadius = "7px";
        button.style.cursor = "pointer";
        button.style.fontWeight = "bold";

        button.addEventListener("click", action);

        return button;
    }

    // ==========================================
    // FOOD CARD - LAYOUT 1
    // ==========================================

    function createFoodCard(item) {

        const card = document.createElement("div");

        card.className = "food-card";
        card.dataset.category = getCategory(item);

        const heading = document.createElement("div");
        heading.className = "food-card-heading";

        const foodName = document.createElement("h3");
        foodName.textContent = getFoodName(item);

        const category = getCategory(item);
        const isFree = category === "Free";

        const tag = document.createElement("span");

        tag.className = isFree
            ? "food-tag"
            : "food-tag affordable";

        tag.textContent = isFree
            ? "GIVE FREE"
            : "AFFORDABLE";

        heading.append(foodName, tag);

        const restaurant = document.createElement("p");

        restaurant.className = "food-restaurant";
        restaurant.textContent = getHotelName(item);

        const details = document.createElement("div");
        details.className = "food-details";

        function addDetail(label, value) {

            const row = document.createElement("div");
            row.className = "food-detail-row";

            const left = document.createElement("span");
            left.textContent = label;

            const right = document.createElement("strong");
            right.textContent =
                value !== undefined && value !== null && value !== ""
                    ? value
                    : "Not provided";

            row.append(left, right);
            details.appendChild(row);
        }

        const info = updateFoodStatus(item);

        addDetail("Location", item.location);
        addDetail("Total Quantity", item.quantity);

        addDetail(
            "Available Quantity",
            info.available +
                (info.unit ? " " + info.unit : "")
        );

        addDetail(
            "Price",
            isFree ? "Free" : "₹" + (item.price || "0")
        );

        addDetail("Contact", item.contact);

        // FOOD STATUS

        const status = document.createElement("p");

        status.style.marginTop = "10px";
        status.style.fontWeight = "bold";

        if (item.status === "Collected") {

            status.textContent = "● Collected";
            status.style.color = "#b83c3c";

        } else if (info.available > 0) {

            status.textContent = "● Available";
            status.style.color = "#286b40";

        } else if (info.collected >= info.total && info.total > 0) {

            status.textContent = "● Collected";
            status.style.color = "#b83c3c";

        } else {

            status.textContent = "● Fully Reserved";
            status.style.color = "#d97706";
        }

        // RESERVE BUTTON

        const reserveButton = document.createElement("button");

        reserveButton.className = isFree
            ? "food-action-btn"
            : "food-action-btn orange";

        const unavailable =
            info.available <= 0 ||
            item.status === "Collected";

        reserveButton.textContent = unavailable
            ? (
                item.status === "Collected" ||
                (
                    info.total > 0 &&
                    info.collected >= info.total
                )
                    ? "Food Collected"
                    : "Fully Reserved"
            )
            : "Reserve Food";

        reserveButton.disabled = unavailable;

        if (unavailable) {
            reserveButton.style.opacity = "0.5";
            reserveButton.style.cursor = "not-allowed";
        }

        reserveButton.addEventListener("click", function () {

            if (!unavailable) {
                window.reserveFood(item.id);
            }
        });

        card.append(
            heading,
            restaurant,
            details,
            status,
            reserveButton
        );

        // MANAGEMENT BUTTONS
        // Only saved food listings can be managed.

        const management = document.createElement("div");

        management.style.display = "flex";
        management.style.flexWrap = "wrap";
        management.style.gap = "8px";
        management.style.marginTop = "12px";

        const editButton = createButton(
            "Edit",
            "#286b40",
            function () {
                window.editFood(item.id);
            }
        );

        const availabilityButton = createButton(
            item.status === "Collected"
                ? "Mark Available"
                : "Mark Collected",
            "#d97706",
            function () {
                window.toggleFoodStatus(item.id);
            }
        );

        const deleteButton = createButton(
            "Delete",
            "#b83c3c",
            function () {
                window.deleteFood(item.id);
            }
        );

        if (hasActiveReservations(item.id)) {

            [editButton, availabilityButton, deleteButton]
                .forEach(function (button) {
                    button.disabled = true;
                    button.style.opacity = "0.5";
                    button.style.cursor = "not-allowed";
                });
        }

        management.append(
            editButton,
            availabilityButton,
            deleteButton
        );

        card.appendChild(management);

        return card;
    }

    // ==========================================
    // DISPLAY FOOD LISTINGS
    // ==========================================

    function renderFoods() {

        if (!foodListings) return;

        foodListings.replaceChildren();

        const savedFoods = getSavedFoods();

        const filteredFoods = savedFoods.filter(function (item) {

            if (activeCategory === "All") {
                return true;
            }

            return getCategory(item) === activeCategory;
        });

        if (filteredFoods.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.textContent =
                "No food listings available in this category.";

            foodListings.appendChild(emptyMessage);
            return;
        }

        filteredFoods.forEach(function (item) {

            const card = createFoodCard(item);

            foodListings.appendChild(card);
        });

        // Save status updates without deleting existing listings.
        saveFoods(savedFoods);
    }

    // ==========================================
    // CATEGORY FILTER
    // ==========================================

    window.showFood = function (category) {

        const selected = String(category || "All").toLowerCase();

        if (selected === "free") {
            activeCategory = "Free";
        } else if (selected === "affordable") {
            activeCategory = "Affordable";
        } else {
            activeCategory = "All";
        }

        renderFoods();
    };

    // ==========================================
    // RESERVE FOOD - PARTIAL QUANTITY
    // ==========================================

    window.reserveFood = function (foodId) {

        const foods = getSavedFoods();

        const item = foods.find(function (food) {
            return String(food.id) === String(foodId);
        });

        if (!item) {
            alert("Food listing not found.");
            return;
        }

        const info = getQuantityInfo(item);

        if (
            info.available <= 0 ||
            item.status === "Collected"
        ) {
            alert("Sorry! No quantity is currently available.");
            renderFoods();
            return;
        }

        const receiverName = prompt("Enter receiver name:");

        if (!receiverName || !receiverName.trim()) {
            return;
        }

        const receiverContact = prompt(
            "Enter a 10-digit contact number:"
        );

        if (!receiverContact) {
            return;
        }

        if (!/^[0-9]{10}$/.test(receiverContact.trim())) {
            alert("Please enter a valid 10-digit contact number.");
            return;
        }

        const requestedQuantity = prompt(
            "Available: " +
                info.available +
                (info.unit ? " " + info.unit : "") +
                "\nEnter the number of units you need:"
        );

        if (
            requestedQuantity === null ||
            !requestedQuantity.trim()
        ) {
            return;
        }

        const quantity = Number(requestedQuantity.trim());

        if (
            !Number.isFinite(quantity) ||
            quantity <= 0 ||
            quantity > info.available
        ) {
            alert(
                "Please enter a valid quantity between 1 and " +
                info.available + "."
            );
            return;
        }

        // RECHECK STOCK BEFORE SAVING

        const latestInfo = getQuantityInfo(item);

        if (quantity > latestInfo.available) {
            alert(
                "Sorry! The requested quantity is no longer available."
            );
            renderFoods();
            return;
        }

        const reservations = getReservations();

        const reservation = {

            id: "reservation-" + Date.now(),

            foodId: item.id,
            hotel: getHotelName(item),
            food: getFoodName(item),

            receiverName: receiverName.trim(),
            receiverContact: receiverContact.trim(),

            requestedQuantity: quantity,
            requestedUnit: info.unit,

            status: "Pending",

            date: new Date().toISOString()
        };

        reservations.push(reservation);

        saveReservations(reservations);

        renderFoods();

        const remaining = getQuantityInfo(item).available;

        if (reservationMessage) {

            reservationMessage.textContent =
                "Reservation request submitted! " +
                quantity +
                (info.unit ? " " + info.unit : "") +
                " requested. Remaining: " +
                remaining +
                (info.unit ? " " + info.unit : "") +
                ". Awaiting admin confirmation.";

        } else {

            alert("Reservation request submitted successfully!");
        }
    };

    // ==========================================
    // EDIT FOOD LISTING
    // ==========================================

    window.editFood = function (foodId) {

        const foods = getSavedFoods();

        const index = foods.findIndex(function (food) {
            return String(food.id) === String(foodId);
        });

        if (index === -1) {
            alert("Food listing not found.");
            return;
        }

        const item = foods[index];

        if (hasActiveReservations(foodId)) {
            alert(
                "This food has pending or confirmed reservations and cannot be edited."
            );
            return;
        }

        const hotel = prompt(
            "Enter hotel name:",
            getHotelName(item)
        );

        if (hotel === null) return;

        const food = prompt(
            "Enter food name:",
            getFoodName(item)
        );

        if (food === null) return;

        const quantity = prompt(
            "Enter total food quantity (example: 10 packets):",
            item.quantity
        );

        if (quantity === null) return;

        const parsedQuantity = parseQuantity(quantity);

        if (
            parsedQuantity.total <= 0 ||
            !Number.isFinite(parsedQuantity.total)
        ) {
            alert(
                "Enter a valid quantity, for example 10 packets."
            );
            return;
        }

        const location = prompt(
            "Enter location:",
            item.location || ""
        );

        if (location === null) return;

        const category = prompt(
            "Enter category: Free or Affordable",
            getCategory(item)
        );

        if (category === null) return;

        const normalizedCategory = category.trim().toLowerCase();

        if (
            normalizedCategory !== "free" &&
            normalizedCategory !== "affordable"
        ) {
            alert("Please enter Free or Affordable.");
            return;
        }

        const price = prompt(
            "Enter price:",
            item.price || "0"
        );

        if (price === null) return;

        const contact = prompt(
            "Enter 10-digit contact number:",
            item.contact || ""
        );

        if (contact === null) return;

        if (
            !hotel.trim() ||
            !food.trim() ||
            !location.trim()
        ) {
            alert("Please complete all required detai
