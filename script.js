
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

    const sampleFoods = [
        {
            id: "sample-1",
            hotel: "Green Leaves Restaurant",
            food: "Idli & Sambar",
            quantity: "20 portions",
            location: "Chennai (Demo location)",
            category: "Free",
            price: "0",
            contact: "",
            status: "Available"
        },
        {
            id: "sample-2",
            hotel: "Sample Food Centre",
            food: "Vegetable Rice",
            quantity: "15 portions",
            location: "Chennai (Demo location)",
            category: "Affordable",
            price: "10",
            contact: "",
            status: "Available"
        }
    ];

    // GET SAVED FOODS

    function getSavedFoods() {
        try {
            const data = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    // SAVE FOODS

    function saveFoods(foods) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(foods));
    }

    // GET RESERVATIONS

    function getReservations() {
        try {
            const data = JSON.parse(
                localStorage.getItem(RESERVATION_KEY) || "[]"
            );
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    // SAVE RESERVATIONS

    function saveReservations(reservations) {
        localStorage.setItem(
            RESERVATION_KEY,
            JSON.stringify(reservations)
        );
    }

    // READ TOTAL QUANTITY AND UNIT

    function parseQuantity(value) {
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

    // GET RESERVED / COLLECTED QUANTITY

    function getQuantityInfo(food) {

        const parsed = parseQuantity(food.quantity);
        const reservations = getReservations();

        let pending = 0;
        let confirmed = 0;
        let collected = 0;

        reservations.forEach(function (reservation) {

            if (reservation.foodId !== food.id) return;

            const quantity = Number(
                parseQuantity(reservation.requestedQuantity).total ||
                reservation.requestedQuantity ||
                0
            );

            if (!Number.isFinite(quantity) || quantity <= 0) return;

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

    // UPDATE FOOD STATUS AUTOMATICALLY

    function updateFoodStatus(food) {

        const info = getQuantityInfo(food);

        if (info.available > 0) {
            food.status = "Available";
        } else if (
            info.collected >= info.total &&
            info.total > 0
        ) {
            food.status = "Collected";
        } else {
            food.status = "Reserved";
        }

        return info;
    }

    // CHECK ACTIVE RESERVATIONS

    function hasActiveReservations(foodId) {

        return getReservations().some(function (reservation) {
            return (
                reservation.foodId === foodId &&
                (
                    reservation.status === "Pending" ||
                    reservation.status === "Confirmed"
                )
            );
        });
    }

    // CREATE BUTTON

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

    // CREATE FOOD CARD - LAYOUT 1

    function createFoodCard(item, isSample) {

        const card = document.createElement("div");

        card.className = "food-card";
        card.dataset.category = item.category;

        const heading = document.createElement("div");
        heading.className = "food-card-heading";

        const foodName = document.createElement("h3");
        foodName.textContent = item.food;

        const isFree = item.category === "Free";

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
        restaurant.textContent = item.hotel;

        const details = document.createElement("div");
        details.className = "food-details";

        function addDetail(label, value) {

            const row = document.createElement("div");
            row.className = "food-detail-row";

            const left = document.createElement("span");
            left.textContent = label;

            const right = document.createElement("strong");
            right.textContent = value || "Not provided";

            row.append(left, right);
            details.appendChild(row);
        }

        const info = updateFoodStatus(item);

        addDetail("Location", item.location);
        addDetail("Total Quantity", item.quantity);

        addDetail(
            "Available Quantity",
            info.available + (info.unit ? " " + info.unit : "")
        );

        addDetail(
            "Price",
            isFree ? "Free" : "₹" + item.price
        );

        // FOOD STATUS

        const status = document.createElement("p");

        status.style.marginTop = "10px";
        status.style.fontWeight = "bold";

        if (info.available > 0) {
            status.textContent = "● Available";
            status.style.color = "#286b40";
        } else if (
            info.collected >= info.total &&
            info.total > 0
        ) {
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

        reserveButton.textContent =
            info.available <= 0
                ? (
                    info.collected >= info.total &&
                    info.total > 0
                        ? "Food Collected"
                        : "Fully Reserved"
                )
                : "Reserve Food";

        reserveButton.disabled = info.available <= 0;

        if (reserveButton.disabled) {
            reserveButton.style.opacity = "0.5";
            reserveButton.style.cursor = "not-allowed";
        }

        reserveButton.addEventListener("click", function () {
            if (info.available > 0) {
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

        if (!isSample) {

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
        }

        return card;
    }

    // DISPLAY FOOD LISTINGS

    function renderFoods() {

        if (!foodListings) return;

        foodListings.replaceChildren();

        const savedFoods = getSavedFoods();

        const allFoods = [
            ...sampleFoods,
            ...savedFoods
        ];

        allFoods.forEach(function (item) {

            const card = createFoodCard(
                item,
                String(item.id).startsWith("sample-")
            );

            if (
                activeCategory !== "All" &&
                item.category !== activeCategory
            ) {
                card.style.display = "none";
            }

            foodListings.appendChild(card);
        });

        saveFoods(savedFoods);
    }

    // CATEGORY FILTER

    window.showFood = function (category) {
        activeCategory = category;
        renderFoods();
    };

    // RESERVE FOOD - PARTIAL QUANTITY

    window.reserveFood = function (foodId) {

        const foods = getSavedFoods();

        const item = foods.find(
            food => food.id === foodId
        );

        if (!item) {
            if (reservationMessage) {
                reservationMessage.textContent =
                    "Demo food listings cannot be reserved.";
            }
            return;
        }

        const info = getQuantityInfo(item);

        if (info.available <= 0) {
            alert("Sorry! No quantity is currently available.");
            renderFoods();
            return;
        }

        const receiverName = prompt("Enter receiver name:");

        if (!receiverName || !receiverName.trim()) return;

        const receiverContact = prompt(
            "Enter a 10-digit contact number:"
        );

        if (!receiverContact) return;

        if (!/^[0-9]{10}$/.test(receiverContact.trim())) {
            alert("Please enter a valid 10-digit contact number.");
            return;
        }

        const requestedQuantity = prompt(
            "Available: " + info.available +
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

        const reservations = getReservations();

        // RECHECK AVAILABLE STOCK

        const latestInfo = getQuantityInfo(item);

        if (quantity > latestInfo.available) {
            alert("Sorry! The requested quantity is no longer available.");
            return;
        }

        const reservation = {

            id: "reservation-" + Date.now(),

            foodId: item.id,
            hotel: item.hotel,
            food: item.food,

            receiverName: receiverName.trim(),
            receiverContact: receiverContact.trim(),

            requestedQuantity: quantity,
            requestedUnit: info.unit,

            status: "Pending",

            date: new Date().toISOString()
        };

        reservations.push(reservation);

        saveReservations(reservations);

        updateFoodStatus(item);
        saveFoods(foods);

        renderFoods();

        const remaining = getQuantityInfo(item).available;

        if (reservationMessage) {
            reservationMessage.textContent =
                "Reservation request submitted! " +
                quantity + (info.unit ? " " + info.unit : "") +
                " requested. Remaining: " +
                remaining + (info.unit ? " " + info.unit : "") +
                ". Awaiting admin confirmation.";
        } else {
            alert("Reservation request submitted successfully!");
        }
    };

    // EDIT FOOD LISTING

    window.editFood = function (foodId) {

        const foods = getSavedFoods();

        const index = foods.findIndex(
            food => food.id === foodId
        );

        if (index === -1) return;

        const item = foods[index];

        if (hasActiveReservations(foodId)) {
            alert("This food has pending or confirmed reservations and cannot be edited.");
            return;
        }

        const hotel = prompt("Enter hotel name:", item.hotel);
        if (hotel === null) return;

        const food = prompt("Enter food name:", item.food);
        if (food === null) return;

        const quantity = prompt(
            "Enter total food quantity (example: 10 packets):",
            item.quantity
        );
        if (quantity === null) return;

        const parsedQuantity = parseQuantity(quantity);

        if (parsedQuantity.total <= 0) {
            alert("Enter a valid quantity, for example 10 packets.");
            return;
        }

        const location = prompt("Enter location:", item.location);
        if (location === null) return;

        const category = prompt(
            "Enter category: Free or Affordable",
            item.category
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

        const price = prompt("Enter price:", item.price);
        if (price === null) return;

        const contact = prompt(
            "Enter 10-digit contact number:",
            item.contact
        );
        if (contact === null) return;

        if (
            !hotel.trim() ||
            !food.trim() ||
            !location.trim()
        ) {
            alert("Please complete all required details.");
            return;
        }

        if (!/^[0-9]{10}$/.test(contact.trim())) {
            alert("Enter a valid 10-digit contact number.");
            return;
        }

        if (
            normalizedCategory === "free" &&
            price.trim() !== "0"
        ) {
            alert("Free food must have a price of 0.");
            return;
        }

        if (
            normalizedCategory === "affordable" &&
            (
                !Number.isFinite(Number(price)) ||
                Number(price) <= 0
            )
        ) {
            alert("Enter a valid affordable price.");
            return;
        }

        foods[index] = {
            ...item,
            hotel: hotel.trim(),
            food: food.trim(),
            quantity: quantity.trim(),
            location: location.trim(),
            category:
                normalizedCategory === "free"
                    ? "Free"
                    : "Affordable",
            price:
                normalizedCategory === "free"
                    ? "0"
                    : price.trim(),
            contact: contact.trim(),
            status: "Available"
        };

        saveFoods(foods);
        renderFoods();

        alert("Food listing updated successfully!");
    };

    // DELETE FOOD LISTING

    window.deleteFood = function (foodId) {

        const foods = getSavedFoods();

        const item = foods.find(
            food => food.id === foodId
        );

        if (!item) return;

        if (hasActiveReservations(foodId)) {
            alert("This food has pending or confirmed reservations and cannot be deleted.");
            return;
        }

        const confirmed = confirm(
            "Are you sure you want to delete this food listing?"
        );

        if (!confirmed) return;

        saveFoods(
            foods.filter(food => food.id !== foodId)
        );

        renderFoods();

        alert("Food listing deleted successfully!");
    };

    // CHANGE FOOD AVAILABILITY

    window.toggleFoodStatus = function (foodId) {

        const foods = getSavedFoods();

        const item = foods.find(
            food => food.id === foodId
        );

        if (!item) return;

        if (hasActiveReservations(foodId)) {
            alert("This food has pending or confirmed reservations. Manage them through the Admin Dashboard.");
            return;
        }

        const info = getQuantityInfo(item);

        if (info.available <= 0) {
            alert("No available quantity remains.");
            return;
        }

        if (item.status === "Collected") {

            const confirmed = confirm(
                "Make this food available again?"
            );

            if (!confirmed) return;

            item.status = "Available";

        } else {

            const confirmed = confirm(
                "Mark this food as collected?"
            );

            if (!confirmed) return;

            item.status = "Collected";
        }

        saveFoods(foods);
        renderFoods();
    };

    // ADD NEW FOOD LISTING

    if (form) {

        form.addEventListener("submit", function (event) {

            event.preventDefault();

            const hotel = hotelInput.value.trim();
            const food = foodInput.value.trim();

            const quantity =
                document.getElementById("quantity").value.trim();

            const location =
                document.getElementById("location").value.trim();

            const categoryValue =
                document.getElementById("category").value;

            const category =
    "Enter required quantity:"
        );

        if (
            !requestedQuantity ||
            !requestedQuantity.trim()
        ) {
            return;
        }

        const reservations = getReservations();

        // CHECK FOR AN EXISTING PENDING OR CONFIRMED RESERVATION

        const existingReservation = reservations.find(
            reservation =>
                reservation.foodId === foodId &&
                (
                    reservation.status === "Pending" ||
                    reservation.status === "Confirmed"
                )
        );

        if (existingReservation) {
            alert("This food already has an active reservation.");
            return;
        }

        const reservation = {

            id: "reservation-" + Date.now(),

            foodId: item.id,
            hotel: item.hotel,
            food: item.food,

            receiverName: receiverName.trim(),
            receiverContact: receiverContact.trim(),

            requestedQuantity: requestedQuantity.trim(),

            status: "Pending",

            date: new Date().toISOString()
        };

        reservations.push(reservation);

        item.status = "Reserved";
        item.reservationId = reservation.id;

        saveReservations(reservations);
        saveFoods(foods);

        renderFoods();

        if (reservationMessage) {
            reservationMessage.textContent =
                "Reservation request submitted successfully! Awaiting confirmation.";
        } else {
            alert("Reservation request submitted successfully!");
        }
    };

    // EDIT FOOD LISTING

    window.editFood = function (foodId) {

        const foods = getSavedFoods();

        const index = foods.findIndex(
            food => food.id === foodId
        );

        if (index === -1) return;

        const item = foods[index];

        if (item.status === "Reserved") {
            alert("This food has an active reservation and cannot be edited.");
            return;
        }

        const hotel = prompt(
            "Enter hotel name:",
            item.hotel
        );

        if (hotel === null) return;

        const food = prompt(
            "Enter food name:",
            item.food
        );

        if (food === null) return;

        const quantity = prompt(
            "Enter food quantity:",
            item.quantity
        );

        if (quantity === null) return;

        const location = prompt(
            "Enter location:",
            item.location
        );

        if (location === null) return;

        const category = prompt(
            "Enter category: Free or Affordable",
            item.category
        );

        if (category === null) return;

        const normalizedCategory =
            category.trim().toLowerCase();

        if (
            normalizedCategory !== "free" &&
            normalizedCategory !== "affordable"
        ) {
            alert("Please enter Free or Affordable.");
            return;
        }

        const price = prompt(
            "Enter price:",
            item.price
        );

        if (price === null) return;

        const contact = prompt(
            "Enter 10-digit contact number:",
            item.contact
        );

        if (contact === null) return;

        if (
            !hotel.trim() ||
            !food.trim() ||
            !quantity.trim() ||
            !location.trim()
        ) {
            alert("Please complete all required details.");
            return;
        }

        if (!/^[0-9]{10}$/.test(contact.trim())) {
            alert("Enter a valid 10-digit contact number.");
            return;
        }

        if (
            normalizedCategory === "free" &&
            price.trim() !== "0"
        ) {
            alert("Free food must have a price of 0.");
            return;
        }

        if (
            normalizedCategory === "affordable" &&
            (
                !Number.isFinite(Number(price)) ||
                Number(price) <= 0
            )
        ) {
            alert("Enter a valid affordable price.");
            return;
        }

        foods[index] = {
            ...item,

            hotel: hotel.trim(),
            food: food.trim(),
            quantity: quantity.trim(),
            location: location.trim(),

            category:
                normalizedCategory === "free"
                    ? "Free"
                    : "Affordable",

            price:
                normalizedCategory === "free"
                    ? "0"
                    : price.trim(),

            contact: contact.trim()
        };

        saveFoods(foods);

        renderFoods();

        alert("Food listing updated successfully!");
    };

    // DELETE FOOD LISTING

    window.deleteFood = function (foodId) {

        const foods = getSavedFoods();

        const item = foods.find(
            food => food.id === foodId
        );

        if (!item) return;

        if (item.status === "Reserved") {
            alert("This food has an active reservation and cannot be deleted.");
            return;
        }

        const confirmed = confirm(
            "Are you sure you want to delete this food listing?"
        );

        if (!confirmed) return;

        const updatedFoods = foods.filter(
            food => food.id !== foodId
        );

        saveFoods(updatedFoods);

        renderFoods();

        alert("Food listing deleted successfully!");
    };

    // CHANGE FOOD AVAILABILITY

    window.toggleFoodStatus = function (foodId) {

        const foods = getSavedFoods();

        const item = foods.find(
            food => food.id === foodId
        );

        if (!item) return;

        if (item.status === "Reserved") {
            alert("This food has an active reservation. Manage it through the Admin Dashboard.");
            return;
        }

        if (item.status === "Collected") {

            const confirmed = confirm(
                "Make this food available again?"
            );

            if (!confirmed) return;

            item.status = "Available";

        } else {

            const confirmed = confirm(
                "Mark this food as collected?"
            );

            if (!confirmed) return;

            item.status = "Collected";
        }

        saveFoods(foods);

        renderFoods();
    };

    // ADD NEW FOOD LISTING

    if (form) {

        form.addEventListener("submit", function (event) {

            event.preventDefault();

            const hotel = hotelInput.value.trim();
            const food = foodInput.value.trim();

            const quantity =
                document.getElementById("quantity").value.trim();

            const location =
                document.getElementById("location").value.trim();

            const categoryValue =
                document.getElementById("category").value;

            const category =
                categoryValue === "free"
                    ? "Free"
                    : "Affordable";

            const price =
                document.getElementById("price").value.trim();

            const contact =
                document.getElementById("contact").value.trim();

            if (
                !hotel ||
                !food ||
                !quantity ||
                !location ||
                !contact ||
                !categoryValue
            ) {
                if (messageBox) {
                    messageBox.textContent =
                        "Please fill in all required details.";
                }
                return;
            }

            if (!/^[0-9]{10}$/.test(contact)) {

                if (messageBox) {
                    messageBox.textContent =
                        "Please enter a valid 10-digit contact number.";
                }
                return;
            }

            if (
                category === "Free" &&
                price &&
                Number(price) !== 0
            ) {

                if (messageBox) {
                    messageBox.textContent =
                        "Free food must have a price of 0.";
                }
                return;
            }

            if (
                category === "Affordable" &&
                (
                    !price ||
                    !Number.isFinite(Number(price)) ||
                    Number(price) <= 0
                )
            ) {

                if (messageBox) {
                    messageBox.textContent =
                        "Please enter a valid affordable price.";
                }
                return;
            }

            const newFood = {

                id: "food-" + Date.now(),

                hotel: hotel,
                food: food,
                quantity: quantity,
                location: location,
                category: category,

                price:
                    category === "Free"
                        ? "0"
                        : price,

                contact: contact,

                status: "Available"
            };

            const savedFoods = getSavedFoods();

            savedFoods.push(newFood);

            saveFoods(savedFoods);

            form.reset();

            if (messageBox) {
                messageBox.textContent =
                    "Food listing added successfully!";
            }

            renderFoods();
        });
    }

    // INITIAL DISPLAY

    renderFoods();

});
