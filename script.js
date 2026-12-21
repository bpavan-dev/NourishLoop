
/* =====================================
   NOURISHLOOP - JAVASCRIPT
   ===================================== */

// Wait until the page is fully loaded
document.addEventListener("DOMContentLoaded", function () {

  // FOOD SUBMISSION
  const foodForm = document.getElementById("foodForm");

  if (foodForm) {
    foodForm.addEventListener("submit", function (event) {

      event.preventDefault();

      const hotel = document.getElementById("hotel").value.trim();
      const food = document.getElementById("food").value.trim();
      const quantity = document.getElementById("quantity").value.trim();
      const location = document.getElementById("location").value.trim();
      const category = document.getElementById("category").value;
      const price = document.getElementById("price").value;
      const contact = document.getElementById("contact").value.trim();

      if (!hotel || !food || !quantity || !location || !contact) {
        showMessage("Please complete all required fields.", "error");
        return;
      }

      if (category === "Affordable" &&
          (price === "" || Number(price) <= 0)) {
        showMessage("Please enter a valid affordable price.", "error");
        return;
      }

      if (category === "Free" && price !== "" && Number(price) !== 0) {
        showMessage("Free food must have a price of zero.", "error");
        return;
      }

      // Temporary confirmation.
      // Database connection will be added later.
      showMessage(
        "Food details received successfully! Database saving will be added later.",
        "success"
      );

      console.log("Food submission:", {
        hotel,
        food,
        quantity,
        location,
        category,
        price,
        contact
      });

      foodForm.reset();
    });
  }

  // FOOD CATEGORY FILTERING
  window.showFood = function (category) {

    const cards = document.querySelectorAll(
      "#foodListings .card"
    );

    cards.forEach(function (card) {

      const foodCategory = card.dataset.category;

      if (category === "All" || foodCategory === category) {
        card.style.display = "";
      } else {
        card.style.display = "none";
      }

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

    console.log("Selected food:", foodName);
  };

  // MESSAGE DISPLAY
  function showMessage(message, type) {

    const messageBox = document.getElementById("message");

    if (!messageBox) return;

    messageBox.textContent = message;

    messageBox.style.color =
      type === "error" ? "#d32f2f" : "#258449";
  }

});
