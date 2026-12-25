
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

    // SAMPLE FOOD LISTINGS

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
            console.error("Food storage error:", error);
            return [];
        }
    }

    // SAVE FOODS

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

    // GET RESERVATIONS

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

    // SAVE RESERVATIONS

    function saveReservations(reservations) {
        localStorage.setItem(
            RESERVATION_KEY,
            JSON.stringify(reservations)
        );
    }

    // PARSE QUANTITY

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

    // GET QUANTITY INFORMATION

    function getQuantityInfo(food) {

        const parsed = parseQuantity(food.quantity);
        const reservations = getReservations();

        let pending = 0;
        let confirmed = 0;
        let collected = 0;

        reservations.forEach(function (reservation) {

            if (reservation.foodId !== food.id) return;

            const quantity = Number(
                reservation.requestedQuantity || 0
            );

            if (!Number.isFinite(quantity) || quantity <= 0) {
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

    // UPDATE FOOD STATUS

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
    function createButton(text, className, onClick) {
        const button = document.createElement("button");
        button.textContent = text;
        button.className = className;
        button.addEventListener("click", onClick);
        return button;
    }

    // CREATE FOOD CARD
    function createFoodCard(food) {
        const card = document.createElement("div");
        card.className = "food-card";

        const quantityInfo = getQuantityInfo(food);
        const available = quantityInfo.available;

        const category =
            food.category === "free" ? "Free" : "Affordable";

        const priceText =
            category === "Free"
                ? "Free"
                : "₹" + (food.price || 0);

        card.innerHTML = `
            <h3>${food.foodName || food.name || "Food item"}</h3>
            <p><strong>Hotel:</strong> ${food.hotelName || "Food Provider"}</p>
            <p><strong>Category:</strong> ${category}</p>
            <p><strong>Price:</strong> ${priceText}</p>
            <p><strong>Available Quantity:</strong> ${available} packets</p>
            <p><strong>Status:</strong> ${food.status || "Available"}</p>
        `;

        if (available > 0 && food.isSample !== true) {
            const reserveButton = createButton(
                "Reserve Food",
                "reserve-btn",
                function () {
                    window.reserveFood(food.id);
                }
            );

            card.appendChild(reserveButton);
        } else if (available <= 0) {
            const unavailable = document.createElement("p");
            unavailable.textContent = "Currently Unavailable";
            card.appendChild(unavailable);
        }

        // Management buttons for user-added listings
        if (food.isSample !== true) {
            const editButton = createButton(
                "Edit",
                "edit-btn",
                function () {
                    window.editFood(food.id);
                }
            );

            const deleteButton = createButton(
                "Delete",
                "delete-btn",
                function () {
                    window.deleteFood(food.id);
                }
            );

            const statusButton = createButton(
                "Mark Collected",
                "status-btn",
                function () {
                    window.toggleFoodStatus(food.id);
                }
            );

            card.appendChild(editButton);
            card.appendChild(deleteButton);
            card.appendChild(statusButton);
        }

        return card;
    }

    // DISPLAY FOOD LISTINGS
    function renderFoods() {
        console.log("NourishLoop: renderFoods started");

        if (!foodListings) {
            console.error("Food listings container not found");
            return;
        }

        foodListings.innerHTML = "";

        const savedFoods = getSavedFoods();

        const allFoods = [
            ...sampleFoods,
            ...savedFoods
        ];

        console.log("Total food listings:", allFoods.length);

        const filteredFoods = allFoods.filter(function (food) {
            if (activeCategory === "all") {
                return true;
            }

            return food.category === activeCategory;
        });

        if (filteredFoods.length === 0) {
            foodListings.innerHTML =
                "<p>No food listings available in this category.</p>";
            return;
        }

        filteredFoods.forEach(function (food) {
            const card = createFoodCard(food);
            foodListings.appendChild(card);
        });

        console.log("Food cards displayed:", filteredFoods.length);
    }

    // CATEGORY FILTER
    window.showFood = function (category) {
        activeCategory = category || "all";
        renderFoods();
    };
    
    // RESERVE FOOD
    window.reserveFood = function (foodId) {
        const foods = getSavedFoods();

        const foodIndex = foods.findIndex(function (food) {
            return String(food.id) === String(foodId);
        });

        if (foodIndex === -1) {
            alert("Food listing not found.");
            return;
        }

        const food = foods[foodIndex];
        const quantityInfo = getQuantityInfo(food);

        if (quantityInfo.available <= 0) {
            alert("Sorry, no packets are available.");
            renderFoods();
            return;
        }

        const requestedQuantity = Number(
            prompt(
                "How many packets do you need? Available: " +
                quantityInfo.available
            )
        );

        if (
            !Number.isInteger(requestedQuantity) ||
            requestedQuantity <= 0
        ) {
            alert("Please enter a valid packet quantity.");
            return;
        }

        if (requestedQuantity > quantityInfo.available) {
            alert(
                "Only " + quantityInfo.available +
                " packets are available."
            );
            return;
        }

        const reservations = getReservations();

        reservations.push({
            id: Date.now(),
            foodId: food.id,
            quantity: requestedQuantity,
            status: "Pending"
        });

        saveReservations(reservations);

        alert(
            "Reservation successful! " +
            requestedQuantity + " packet(s) reserved."
        );

        renderFoods();
    };


    // EDIT FOOD
    window.editFood = function (foodId) {
        const foods = getSavedFoods();

        const foodIndex = foods.findIndex(function (food) {
            return String(food.id) === String(foodId);
        });

        if (foodIndex === -1) {
            alert("Food listing not found.");
            return;
        }

        const food = foods[foodIndex];

        if (hasActiveReservations(food.id)) {
            alert(
                "This food listing cannot be edited while it has active reservations."
            );
            return;
        }

        const currentName = food.foodName || food.name || "";

        const newName = prompt(
            "Enter food name:",
            currentName
        );

        if (newName === null) return;

        if (newName.trim() === "") {
            alert("Food name cannot be empty.");
            return;
        }

        const newQuantity = prompt(
            "Enter total quantity in packets:",
            food.quantity
        );

        if (newQuantity === null) return;

        const quantity = parseQuantity(newQuantity);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            alert("Enter a valid quantity.");
            return;
        }

        food.foodName = newName.trim();
        food.quantity = quantity;
        food.name = newName.trim();

        foods[foodIndex] = food;
        saveFoods(foods);

        alert("Food listing updated successfully.");
        renderFoods();
    };


    // DELETE FOOD
    window.deleteFood = function (foodId) {
        const foods = getSavedFoods();

        const food = foods.find(function (item) {
            return String(item.id) === String(foodId);
        });

        if (!food) {
            alert("Food listing not found.");
            return;
        }

        if (hasActiveReservations(food.id)) {
            alert(
                "This listing cannot be deleted while it has active reservations."
            );
            return;
        }

        const confirmDelete = confirm(
            "Are you sure you want to delete this food listing?"
        );

        if (!confirmDelete) return;

        const updatedFoods = foods.filter(function (item) {
            return String(item.id) !== String(foodId);
        });

        saveFoods(updatedFoods);

        alert("Food listing deleted successfully.");
        renderFoods();
    };
    
    // MARK FOOD AS COLLECTED
    window.toggleFoodStatus = function (foodId) {
        const foods = getSavedFoods();

        const foodIndex = foods.findIndex(function (food) {
            return String(food.id) === String(foodId);
        });

        if (foodIndex === -1) {
            alert("Food listing not found.");
            return;
        }

        const food = foods[foodIndex];
        const quantityInfo = getQuantityInfo(food);

        if (quantityInfo.available <= 0) {
            alert("No available packets remaining.");
            return;
        }

        const reservations = getReservations();

        reservations.push({
            id: Date.now(),
            foodId: food.id,
            quantity: quantityInfo.available,
            status: "Collected"
        });

        saveReservations(reservations);

        alert("Remaining food marked as collected.");
        renderFoods();
    };


    // ADD FOOD LISTING
    if (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();

            const hotelNameValue =
                hotelInput ? hotelInput.value.trim() : "";

            const foodNameValue =
                foodInput ? foodInput.value.trim() : "";

            const quantityInput =
                document.getElementById("quantity");

            const categoryInput =
                document.getElementById("category");

            const priceInput =
                document.getElementById("price");

            const quantity = quantityInput
                ? parseQuantity(quantityInput.value)
                : 0;

            const categoryValue = categoryInput
                ? categoryInput.value.toLowerCase()
                : "free";

            const category =
                categoryValue === "free"
                    ? "free"
                    : "affordable";

            const price =
                category === "free"
                    ? 0
                    : Number(priceInput ? priceInput.value : 0);

            if (!hotelNameValue || !foodNameValue) {
                alert("Please enter the hotel name and food name.");
                return;
            }

            if (!Number.isInteger(quantity) || quantity <= 0) {
                alert("Please enter a valid packet quantity.");
                return;
            }

            if (
                category === "affordable" &&
                (!Number.isFinite(price) || price < 0)
            ) {
                alert("Please enter a valid price.");
                return;
            }

            const foods = getSavedFoods();

            const newFood = {
                id: Date.now(),
                hotelName: hotelNameValue,
                foodName: foodNameValue,
                name: foodNameValue,
                quantity: quantity,
                category: category,
                price: price,
                status: "Available",
                isSample: false
            };

            foods.push(newFood);
            saveFoods(foods);

            if (messageBox) {
                messageBox.textContent =
                    "Food listing added successfully!";
            } else {
                alert("Food listing added successfully!");
            }

            form.reset();
            renderFoods();
        });
    }


    // INITIAL DISPLAY
    console.log("NourishLoop script loaded successfully.");
    renderFoods();

});

