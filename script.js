
document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "nourishloopFoods";

    const form = document.getElementById("foodForm");
    const foodListings = document.getElementById("foodListings");
    const messageBox = document.getElementById("message");
    const reservationMessage = document.getElementById("reservationMessage");

    const hotelInput = document.getElementById("hotelName");
    const foodInput = document.getElementById("foodName");

    const sampleFoods = [
        {
            id: "sample-1",
            hotel: "Green Leaves Restaurant",
            food: "Idli & Sambar",
            quantity: "20 portions",
            location: "Chennai (Demo location)",
            category: "Free",
            price: "0",
            contact: ""
        },
        {
            id: "sample-2",
            hotel: "Sample Food Centre",
            food: "Vegetable Rice",
            quantity: "15 portions",
            location: "Chennai (Demo location)",
            category: "Affordable",
            price: "10",
            contact: ""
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

    function createFoodCard(item) {

        const card = document.createElement("div");
        card.className = "food-card";
        card.dataset.category = item.category;

        const isFree = item.category === "Free";

        const heading = document.createElement("div");
        heading.className = "food-card-heading";

        const foodName = document.createElement("h3");
        foodName.textContent = item.food;

        const tag = document.createElement("span");
        tag.className = isFree
            ? "food-tag"
            : "food-tag affordable";

        tag.textContent = isFree ? "GIVE FREE" : "AFFORDABLE";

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

        const button = document.createElement("button");

        button.className = isFree
            ? "food-action-btn"
            : "food-action-btn orange";

        button.textContent = "Reserve Food";

        button.addEventListener("click", function () {
            window.reserveFood(item.id);
        });

        card.append(heading, restaurant, details, button);

        return card;
    }

    function renderFoods() {

        if (!foodListings) return;

        foodListings.replaceChildren();

        const savedFoods = getSavedFoods();
        const allFoods = [...sampleFoods, ...savedFoods];

        allFoods.forEach(function (item) {
            foodListings.appendChild(createFoodCard(item));
        });
    }

    window.showFood = function (category) {

        if (!foodListings) return;

        const cards = foodListings.querySelectorAll(".food-card");

        cards.forEach(function (card) {

            card.style.display =
                category === "All" ||
                card.dataset.category === category
                    ? ""
                    : "none";

        });
    };

    window.reserveFood = function (foodId) {

        if (!reservationMessage) return;

        reservationMessage.textContent =
            "Demo only: Food selected. A real reservation system will be added later.";
    };

    if (form) {

        form.addEventListener("submit", function (event) {

            event.preventDefault();

            const hotel = hotelInput.value.trim();
            const food = foodInput.value.trim();

            const quantity = document.getElementById("quantity").value.trim();

            const location = document.getElementById("location").value.trim();

            const categoryValue = document.getElementById("category").value;

            const category =
                categoryValue === "free"
                    ? "Free"
                    : "Affordable";

            const price = document.getElementById("price").value.trim();

            const contact = document.getElementById("contact").value.trim();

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

            if (category === "Free" && price && Number(price) !== 0) {

                messageBox.textContent =
                    "Free food must have a price of 0.";

                return;
            }

            if (
                category === "Affordable" &&
                (!price || !Number.isFinite(Number(price)) || Number(price) <= 0)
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

                price: category === "Free" ? "0" : price,

                contact: contact

            };

            const savedFoods = getSavedFoods();

            savedFoods.push(newFood);

            saveFoods(savedFoods);

            form.reset();

            messageBox.textContent =
                "Food listing added successfully!";

        });

    }

    renderFoods();

});
