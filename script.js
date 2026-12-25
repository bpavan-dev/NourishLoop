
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
    
