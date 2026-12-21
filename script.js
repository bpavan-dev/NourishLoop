
document.addEventListener("DOMContentLoaded", function () {

    const foodForm = document.getElementById("foodForm");
    const foodListings = document.getElementById("foodListings");
    const messageBox = document.getElementById("message");

    const STORAGE_KEY = "nourishloopFoods";

    // Default sample food listings
    const sampleFoods = [
        {
            id: "sample-1",
            hotel: "Green Leaves Restaurant",
            food: "Idli & Sambar",
            quantity: "20 portions",
            location: "Chennai",
            category: "Free",
            price: "0"
        },
        {
            id: "sample-2",
            hotel: "Sample Food Centre",
            food: "Vegetable Rice",
            quantity: "20 portions",
            location: "Chennai",
            category: "Affordable",
            price: "10"
        }
    ];

    function getSavedFoods() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch (error) {
            return [];
        }
    }

    function saveFoods(foods) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(foods));
    }

    function showMessage(message, color = "green") {
        if (!messageBox) return;

        messageBox.textContent = message;
        messageBox.style.color = color;
    }

    // One common card design for every food listing
    function createFoodCard(item) {

        const card = document.createElement("div");
        card.className = "food-card";

        const isFree = item.category === "Free";

        const heading = document.createElement("div");
        heading.className = "food-card-heading";

        const foodName = document.createElement("h3");
        foodName.textContent = item.food;

        const category = document.createElement("span");
        category.className = isFree
            ? "food-tag"
            : "food-tag affordable";

        category.textContent = isFree
            ? "GIVE FREE"
            : "AFFORDABLE";

        heading.append(foodName, category);

        const restaurant = document.createElement("p");
        restaurant.className = "food-restaurant";
        restaurant.textContent = item.hotel;

        const details = document.createElement("div");
        details.className = "food-details";

        function addDetail(label, value) {
            const row = document.createElement("div");
            row.className = "food-detail-row";

            const name = document.createElement("span");
            name.textContent = label;

            const data = document.createElement("strong");
            data.textContent = value;

            row.append(name, data);
            details.appendChild(row);
        }

        addDetail("Location", item.location);
        addDetail("Quantity", item.quantity);
        addDetail(
            "Price",
            isFree ? "Free" : "₹" + item.price
        );

        const button = document.createElement("button");
        button.className = "btn food-action-btn";
        button.textContent = "Reserve Food";

        if (!isFree) {
            button.classList.add("orange");
        }

        button.addEventListener("click", function () {
            window.reserveFood(item.id);
        });

        card.append(
            heading,
            restaurant,
            details,
            button
        );

        card.dataset.category = item.category;

        return card;
    }

    function renderFoods() {
        foodListings.innerHTML = "";

        const sampleCards = sampleFoods.map(createFoodCard);
        const savedCards = getSavedFoods().map(createFoodCard);

        [...sampleCards, ...savedCards].forEach(function (card) {
            foodListings.appendChild(card);
        });
    }

    // Add a new food listing
    if (foodForm) {
        foodForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const hotel = document.getElementById("hotel").value.trim();
            const food = document.getElementById("food").value.trim();
            const quantity = document.getElementById("quantity").value.trim();
            const location = document.getElementById("location").value.trim();
            const category = document.getElementById("category").value;
            const price = document.getElementById("price").value.trim();

            if (!hotel || !food || !quantity || !location || !category) {
                showMessage("Please fill in all required details.", "red");
                return;
            }

            if (category === "Affordable" &&
                (!price || Number(price) <= 0)) {
                showMessage("Please enter a valid affordable price.", "red");
                return;
            }

            if (category === "Free" && price && Number(price) > 0) {
                showMessage("Free food cannot have a price.", "red");
                return;
            }

            const newFood = {
                id: "food-" + Date.now(),
                hotel: hotel,
                food: food,
                quantity: quantity,
                location: location,
                category: category,
                price: category === "Free" ? "0" : price
            };

            const savedFoods = getSavedFoods();
            savedFoods.push(newFood);
            saveFoods(savedFoods);

            renderFoods();
            foodForm.reset();

            showMessage("Food listing added successfully!");
        });
    }

    // Filter food listings
    window.showFood = function (category) {
        const cards = document.querySelectorAll(".food-card");

        cards.forEach(function (card) {
            if (
                category === "All" ||
                card.dataset.category === category
            ) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }
        });
    };

    // Demo reservation action
    window.reserveFood = function (foodId) {
        const message = document.getElementById("reservationMessage");

        if (message) {
            message.textContent =
                "Demo: Your food request has been selected. A real request system will be added later.";
        }
    };

    renderFoods();

});
