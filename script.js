const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

async function getWeather() {
    const city = cityInput.value.trim();
    const error = document.getElementById("error");

    if (!city) {
        error.textContent = "Enter city name!";
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";
    error.textContent = "";

    try {
        // Find city location
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Location service unavailable");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || !geoData.results.length) {
            throw new Error("City not found!");
        }

        const place = geoData.results[0];

        // Fetch latest available weather data
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`
        );

        if (!response.ok) {
            throw new Error("Weather service unavailable");
        }

        const data = await response.json();
        const current = data.current;

        // Update city details
        document.getElementById("cityName").textContent =
            place.name + ", " + place.country;

        document.getElementById("temperature").textContent =
            current.temperature_2m + "°C";

        document.getElementById("feelsLike").textContent =
            current.apparent_temperature + "°C";

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            current.wind_speed_10m + " km/h";

        document.getElementById("rain").textContent =
            current.precipitation + " mm";

        // Weather condition
        const code = current.weather_code;

        let condition = "Clear Sky";
        let icon = "☀️";

        if (code === 1 || code === 2) {
            condition = "Partly Cloudy";
            icon = "🌤️";
        } else if (code === 3) {
            condition = "Cloudy";
            icon = "☁️";
        } else if (code >= 45 && code <= 48) {
            condition = "Foggy";
            icon = "🌫️";
        } else if (code >= 51 && code <= 67) {
            condition = "Rainy";
            icon = "🌧️";
        } else if (code >= 71 && code <= 77) {
            condition = "Snowy";
            icon = "❄️";
        } else if (code >= 80 && code <= 82) {
            condition = "Rain Showers";
            icon = "🌦️";
        } else if (code >= 95) {
            condition = "Thunderstorm";
            icon = "⛈️";
        }

        document.getElementById("condition").textContent = condition;
        document.getElementById("weatherIcon").textContent = icon;

        // Update 5-day forecast
        const forecast = document.getElementById("forecast");
        forecast.innerHTML = "";

        for (let i = 0; i < 5; i++) {
            const date = new Date(data.daily.time[i] + "T00:00:00");

            const day = date.toLocaleDateString("en-US", {
                weekday: "short"
            });

            forecast.innerHTML += `
                <div class="forecast-card">
                    <p>${day}</p>
                    <div class="forecast-icon">
                        ${getWeatherIcon(data.daily.weather_code[i])}
                    </div>
                    <h3>${data.daily.temperature_2m_max[i]}°</h3>
                    <p>${data.daily.temperature_2m_min[i]}°C</p>
                </div>
            `;
        }

        // Show update time
        error.style.color = "green";
        error.textContent = "Weather updated: " +
            new Date(data.current.time).toLocaleTimeString();

    } catch (err) {
        error.style.color = "red";
        error.textContent = err.message;
    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}

function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    if (code <= 2) return "🌤️";
    if (code === 3) return "☁️";
    if (code <= 48) return "🌫️";
    if (code <= 67) return "🌧️";
    if (code <= 77) return "❄️";
    if (code <= 82) return "🌦️";
    if (code <= 86) return "❄️";
    return "⛈️";
}

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        getWeather();
    }
});