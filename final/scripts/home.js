import "./site.js";

const grid = document.querySelector("#activity-grid");
const activityStatus = document.querySelector("#activities-status");
const typeFilter = document.querySelector("#type-filter");
const difficultyFilter = document.querySelector("#difficulty-filter");
const dialog = document.querySelector("#activity-dialog");
const weatherButton = document.querySelector("#weather-button");

let activities = [];
let lastDialogTrigger = null;

loadActivities();
weatherButton.addEventListener("click", loadWeather);
dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
    if (lastDialogTrigger) lastDialogTrigger.focus();
});

typeFilter.addEventListener("change", renderActivities);
difficultyFilter.addEventListener("change", renderActivities);

async function loadActivities() {
    try {
        const response = await fetch("data/activities.json");
        if (!response.ok) {
            throw new Error(`Activity data request failed: ${response.status}`);
        }
        activities = await response.json();
        if (!Array.isArray(activities) || activities.length < 15) {
            throw new Error("The activity library must contain at least 15 items.");
        }
        renderActivities();
    } catch (error) {
        console.error("Unable to load activity ideas.", error);
        activityStatus.textContent = "Activity ideas could not be loaded. Please try again later.";
    }
}

function renderActivities() {
    const filteredActivities = activities.filter((activity) => {
        const matchesType = typeFilter.value === "all" || activity.type === typeFilter.value;
        const matchesDifficulty = difficultyFilter.value === "all" || activity.difficulty === difficultyFilter.value;
        return matchesType && matchesDifficulty;
    });

    grid.replaceChildren();
    filteredActivities.forEach((activity) => {
        const card = document.createElement("article");
        card.className = "activity-card";
        const category = document.createElement("p");
        category.className = "card-category";
        category.textContent = activity.type;
        const heading = document.createElement("h3");
        heading.textContent = activity.name;
        const description = document.createElement("p");
        description.className = "card-description";
        description.textContent = activity.description;
        const facts = document.createElement("p");
        facts.className = "card-facts";
        facts.textContent = `${activity.difficulty} · ${activity.duration} min · ${activity.terrain}`;
        const button = document.createElement("button");
        button.className = "card-link";
        button.type = "button";
        button.textContent = "See activity details";
        button.setAttribute("aria-label", `See details for ${activity.name}`);
        button.addEventListener("click", () => showActivity(activity, button));
        card.append(category, heading, description, facts, button);
        grid.append(card);
    });
    activityStatus.textContent = `${filteredActivities.length} ${filteredActivities.length === 1 ? "idea" : "ideas"} to explore.`;
}

function showActivity(activity, trigger) {
    lastDialogTrigger = trigger;
    document.querySelector("#dialog-category").textContent = activity.type;
    document.querySelector("#dialog-title").textContent = activity.name;
    document.querySelector("#dialog-description").textContent = activity.description;
    document.querySelector("#dialog-difficulty").textContent = activity.difficulty;
    document.querySelector("#dialog-duration").textContent = `${activity.duration} minutes`;
    document.querySelector("#dialog-terrain").textContent = activity.terrain;
    document.querySelector("#dialog-equipment").textContent = activity.equipment;
    dialog.showModal();
}

async function loadWeather() {
    const status = document.querySelector("#weather-status");
    const current = document.querySelector("#weather-current");
    const forecast = document.querySelector("#weather-forecast");

    if (!navigator.geolocation) {
        status.textContent = "Location is not available in this browser. You can still browse and plan activities.";
        return;
    }

    weatherButton.disabled = true;
    status.textContent = "Finding your local forecast…";
    try {
        const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: false,
                timeout: 10000,
                maximumAge: 300000
            });
        });
        const { latitude, longitude } = position.coords;
        const params = new URLSearchParams({
            latitude: latitude.toString(),
            longitude: longitude.toString(),
            current: "temperature_2m,weather_code",
            daily: "weather_code,temperature_2m_max,temperature_2m_min",
            forecast_days: "3",
            timezone: "auto"
        });
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
        if (!response.ok) {
            throw new Error(`Forecast request failed: ${response.status}`);
        }
        const weather = await response.json();
        if (!weather.current || !weather.daily || !Array.isArray(weather.daily.time)) {
            throw new Error("Forecast response was missing expected weather data.");
        }

        document.querySelector("#weather-temperature").textContent = Math.round(weather.current.temperature_2m);
        document.querySelector("#weather-description").textContent = describeWeather(weather.current.weather_code);
        document.querySelector("#weather-place").textContent = `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`;
        current.hidden = false;
        forecast.replaceChildren(...weather.daily.time.map((date, index) => {
            const item = document.createElement("li");
            const day = document.createElement("strong");
            day.textContent = new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(new Date(`${date}T12:00:00`));
            const condition = document.createElement("span");
            condition.textContent = describeWeather(weather.daily.weather_code[index]);
            const temperatures = document.createElement("span");
            temperatures.textContent = `${Math.round(weather.daily.temperature_2m_min[index])}° / ${Math.round(weather.daily.temperature_2m_max[index])}°C`;
            item.append(day, condition, temperatures);
            return item;
        }));
        status.textContent = "Local forecast updated.";
    } catch (error) {
        console.error("Unable to load the local forecast.", error);
        status.textContent = error.code === 1
            ? "Location access was declined. Allow location access in your browser to see the forecast."
            : "The forecast could not be loaded right now. You can still browse and plan activities.";
    } finally {
        weatherButton.disabled = false;
    }
}

function describeWeather(code) {
    if (code === 0) return "Clear";
    if ([1, 2].includes(code)) return "Partly cloudy";
    if (code === 3) return "Overcast";
    if ([45, 48].includes(code)) return "Fog";
    if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
    if ([95, 96, 99].includes(code)) return "Thunderstorm";
    return "Conditions unavailable";
}
