
/* =====================================
   NOURISHLOOP - UPDATED JAVASCRIPT
   ===================================== */

document.addEventListener("DOMContentLoaded", function () {

  const foodForm = document.getElementById("foodForm");
  const foodListings = document.getElementById("foodListings");
  const messageBox = document.getElementById("message");

  // LOAD SAVED FOOD LISTINGS

  let savedFoods = [];

  try {
    savedFoods = JSON.parse(
      localStorage.getItem("nourishloopFoods") || "[]"
    );

    if (!Array.isArray(savedFoods)) {
      savedFoods = [];
    }

  } catch (error) {
    savedFoods = [];
  }

  // DISPLAY FORM MESSAGES

  function showMessage(message, type) {

    if (!messageBox) return;

    messageBox.textContent = message;

    messageBox.style.color =
      type === "error" ? "#d32f2f" : "#258449";
  }

  // CREATE FOOD LISTING CARD

  function createFoodCard(item) {

    const card = document.createElement("div");

    card.className = "card food-card";
    card.dataset.category = item.category;

    // CATEGORY LABEL

    const tag = document.createElement("span");

    tag.className =
      item.category === "Free"
        ? "food-tag"
        : "food-tag affordable";

    tag.textContent =
      item.category === "Free"
        ? "GIVE FREE"
        : "AFFORDABLE";

    card.appendChild(tag);

    // FOOD NAME

    const heading = document.createElement("h3");

    heading.textContent = item.food;

    card.appendChild(heading);

    // ADD FOOD DETAILS

    function addDetail(label, value) {

      const paragraph = document.createElement("p");

      const strong = document.createElement("strong");

      strong.textContent = label + ": ";

      paragraph.appendChild(strong);

      paragraph.appendChild(
        document.createTextNode(value)
      );

      card.appendChild(paragraph);
    }

    addDetail("Restaurant", item.hotel);

    addDetail("Location", item.location);

    addDetail("Quantity", item.quantity);

    addDetail("Contact", item.contact);

    addDetail(
      "Price",
      item.category === "Free"
        ? "Free"
        : "₹" + item.price
    );

    // RESERVE FOOD BUTTON

    const button = document.createElement("button");

    button.className =
      item.category === "Free"
        ? "btn"
        : "btn orange";

    button.textContent = "Reserve Food";

    button.addEventListener("click", function () {

      window.reserveFood(item.food);

    });

    card.appendChild(button);

    return card;
  }

  // ADD FOOD TO FIND FOOD SECTION

  function addFoodListing(item) {

    if (!foodListings) return;

    const card = createFoodCard(item);

    foodListings.appendChild(card);
  }

  // RESTORE PREVIOUSLY SAVED FOOD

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

  // FOOD SUBMISSION FORM

  if (foodForm) {

    foodForm.addEventListener("submit", function (event) {

      event.preventDefault();

      const hotel =
        document.getElementById("hotel").value.trim();

      const food =
        document.getElementById("food").value.trim();

      const quantity =
        document.getElementById("quantity").value.trim();

      const location =
        document.getElementById("location").value.trim();

      const category =
        document.getElementById("category").value;

      const priceValue =
        document.getElementById("price").value.trim();

      const contact =
        document.getElementById("contact").value.trim();

      // CHECK REQUIRED FIELDS

      if (
        !hotel ||
        !food ||
        !quantity ||
        !location ||
        !contact
      ) {

        showMessage(
          "Please complete all required fields.",
          "error"
        );

        return;
      }

      // CHECK CATEGORY

      if (!["Free", "Affordable"].includes(category)) {

        showMessage(
          "Please select a valid food category.",
          "error"
        );

        return;
      }

      // CHECK AFFORDABLE PRICE

      if (category === "Affordable") {

        const price = Number(priceValue);

        if (
          priceValue === "" ||
          !Number.isFinite(price) ||
          price <= 0
        ) {

          showMessage(
            "Please enter a valid affordable price.",
            "error"
          );

          return;
        }
      }

      // CHECK FREE FOOD PRICE

      if (
        category === "Free" &&
        priceValue !== "" &&
        Number(priceValue) !== 0
      ) {

        showMessage(
          "Free food must have a price of zero.",
          "error"
        );

        return;
      }

      // CREATE NEW FOOD OBJECT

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

      // SAVE FOOD IN BROWSER STORAGE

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

      // DISPLAY NEW FOOD CARD

      addFoodListing(newFood);

      // SUCCESS MESSAGE

      showMessage(
        "Food listed successfully! Check Find Food.",
        "success"
      );

      // RESET FORM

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
