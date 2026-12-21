
/* =====================================
   NOURISHLOOP - COMPLETE JAVASCRIPT
   ===================================== */

document.addEventListener("DOMContentLoaded", function () {

  const foodForm = document.getElementById("foodForm");
  const foodListings = document.getElementById("foodListings");
  const messageBox = document.getElementById("message");

  // Load previously saved food listings
  let savedFoods = [];

  try {
    savedFoods = JSON.parse(
      localStorage.getItem("nourishloopFoods") || "[]"
    );

    if (!Array.isArray(savedFoods)) savedFoods = [];
  } catch (error) {
    savedFoods = [];
  }

  // Display messages
  function showMessage(message, type) {
    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.style.color =
      type === "error" ? "#d32f2f" : "#258449";
  }

  // Create a food listing safely
  function createFoodCard(item) {

    const card = document.createElement("div");
    card.className = "card";
    card.dataset.category = item.category;

    const heading = document.createElement("h3");
    heading.textContent = "🍽️ " + item.food;

    const details = [
      "Provider: " + item.hotel,
      "Category: " + item.category,
      "Location: " + item.location,
      "Quantity: " + item.quantity,
      "Contact: " + item.contact,
      item.category === "Free"
        ? "Price: Free"
        : "Price: ₹" + item.price
    ];

    card.appendChild(heading);

    details.forEach(function (detail) {
      const paragraph = document.createElement("p");
      paragraph.textContent = detail;
      card.appendChild(paragraph);
    });

    const button = document.createElement("button");
    button.className =
      item.category === "Free" ? "btn" : "btn orange";

    button.textContent = "Reserve";

    button.addEventListener("click", function () {
      window.reserveFood(item.food);
    });

    card.appendChild(button);

    return card;
  }

  // Add listing to Find Food
  function addFoodListing(item) {

    if (!foodListings) return;

    const card = createFoodCard(item);
    foodListings.appendChild(card);
  }

  // Restore saved listings
  savedFoods.forEach(function (item) {
    if (
      item &&
      item.hotel &&
      item.food &&
      item.quantity &&
      item.location &&
      item.contact &&
      ["Free", "Affordable"].includes(item.category)
    ) {
      addFoodListing(item);
    }
  });

  // FOOD SUBMISSION
  if (foodForm) {

    foodForm.addEventListener("submit", function (event) {

      event.preventDefault();

      const hotel = document.getElementById("hotel").value.trim();
      const food = document.getElementById("food").value.trim();
      const quantity = document.getElementById("quantity").value.trim();
      const location = document.getElementById("location").value.trim();
      const category = document.getElementById("category").value;
      const priceValue = document.getElementById("price").value.trim();
      const contact = document.getElementById("contact").value.trim();

      // Validate required fields
      if (!hotel || !food || !quantity || !location || !contact) {
        showMessage("Please complete all required fields.", "error");
        return;
      }

      // Validate category
      if (!["Free", "Affordable"].includes(category)) {
        showMessage("Please select a valid food category.", "error");
        return;
      }

      // Validate affordable price
      if (category === "Affordable") {

        const price = Number(priceValue);

        if (priceValue === "" || !Number.isFinite(price) || price <= 0) {
          showMessage("Please enter a valid affordable price.", "error");
          return;
        }
      }

      // Validate free food price
      if (category === "Free" &&
          priceValue !== "" &&
          Number(priceValue) !== 0) {

        showMessage("Free food must have a price of zero.", "error");
        return;
      }

      const newFood = {
        id: Date.now().toString(),
        hotel: hotel,
        food: food,
        quantity: quantity,
        location: location,
        category: category,
        price: category === "Free" ? "0" : priceValue,
        contact: contact
      };

      // Save in browser storage
      try {
        savedFoods.push(newFood);

        localStorage.setItem(
          "nourishloopFoods",
          JSON.stringify(savedFoods)
        );

      } catch (error) {
        savedFoods.pop();
        showMessage(
          "Unable to save this listing in browser storage.",
          "error"
        );
        return;
      }

      // Add new listing immediately
      addFoodListing(newFood);

      showMessage(
        "Food listed successfully! Check Find Food.",
        "success"
      );

      foodForm.reset();

    });
  }

  // FOOD CATEGORY FILTERING
  window.showFood = function (category) {

    const cards = document.querySelectorAll(
      "#foodListings .card"
    );

    cards.forEach(function (card) {

      card.style.display =
        category === "All" ||
        card.dataset.category === category
          ? ""
          : "none";

    });
  };

  // FOOD RESERVATION
  window.reserveFood = function (foodName) {

    const message = document.getElementById(
      "reservationMessage"
    );

    if (message) {
      message.textContent =
        "You selected " + foodName +
        ". This is a demo reservation; actual booking is not connected yet.";
    }
  };

});

