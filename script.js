
document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "nourishloopFoods";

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

    // GET SAVED FOOD LISTINGS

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

    // SAVE FOOD LISTINGS

    function saveFoods(foods) {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(foods)
        );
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

        const isFree = item.category === "Free";
        const isAvailable = item.status !== "Collected";

        const heading = document.createElement("div");
        heading.className = "food-card-heading";

        const foodName = document.createElement("h3");
        foodName.textContent = item.food;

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

        addDetail("Location", item.location);
        addDetail("Quantity", item.quantity);

        addDetail(
            "Price",
            isFree ? "Free" : "₹" + item.price
        );

        // AVAILABILITY STATUS

        const status = document.createElement("p");

        status.style.marginTop = "10px";
        status.style.fontWeight = "bold";

        status.style.color = isAvailable
            ? "#286b40"
            : "#b83c3c";

        status.textContent = isAvailable
            ? "● Available"
            : "● Collected";

        // RESERVE BUTTON

        const reserveButton = document.createElement("button");

        reserveButton.className = isFree
            ? "food-action-btn"
            : "food-action-btn orange";

        reserveButton.textContent = isAvailable
            ? "Reserve Food"
            : "Food Collected";

        reserveButton.disabled = !isAvailable;

        if (!isAvailable) {
            reserveButton.style.opacity = "0.5";
            reserveButton.style.cursor = "not-allowed";
        }

        reserveButton.addEventListener("click", function () {

            if (isAvailable) {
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
        // Only user-created listings are manageable.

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
                isAvailable ? "Mark Collected" : "Mark Available",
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
    }

    // CATEGORY FILTER

    window.showFood = function (category) {

        activeCategory = category;

        renderFoods();
    };

    // RESERVE FOOD

    window.reserveFood = function (foodId) {

        if (!reservationMessage) return;

        const item = getSavedFoods().find(
            food => food.id === foodId
        );

        if (item && item.status === "Collected") {

            reservationMessage.textContent =
                "Sorry! This food has already been collected.";

            return;
        }

        reservationMessage.textContent =
            "Demo only: Food selected. A real reservation system will be added later.";
    };

    // EDIT FOOD LISTING

    window.editFood = function (foodId) {

        const foods = getSavedFoods();

        const index = foods.findIndex(
            food => food.id === foodId
        );

        if (index === -1) return;

        const item = foods[index];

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

        const confirmed = confirm(
            "Are you sure you want to delete this food listing?"
        );

        if (!confirmed) return;

        const foods = getSavedFoods().filter(
            food => food.id !== foodId
        );

        saveFoods(foods);

        renderFoods();

        alert("Food listing deleted successfully!");
    };

    // CHANGE AVAILABILITY

    window.toggleFoodStatus = function (foodId) {

        const foods = getSavedFoods();

        const item = foods.find(
            food => food.id === foodId
        );

        if (!item) return;

        if (item.status === "Collected") {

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
                messageBox.textContent =
                    "Please fill in all required details.";

                return;
            }

            if (!/^[0-9]{10}$/.test(contact)) {

                messageBox.textContent =
                    "Please enter a valid 10-digit contact number.";

                return;
            }

            if (
                category === "Free" &&
                price &&
                Number(price) !== 0
            ) {

                messageBox.textContent =
                    "Free food must have a price of 0.";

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

                messageBox.textContent =
                    "Please enter a valid affordable price.";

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

            messageBox.textContent =
                "Food listing added successfully!";

            renderFoods();

        });

    }

    // INITIAL DISPLAY

    renderFoods();

});
