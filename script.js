const API_KEY = "e9017c45e52a006f9971e2680e89cd27";


// =========================================
// DOM ELEMENTS
// =========================================

const searchButton = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const loading = document.getElementById("loading");
const locationBtn = document.getElementById("locationBtn");
const errorMessage = document.getElementById("errorMessage");


// =========================================
// EVENT LISTENERS
// =========================================

searchButton.addEventListener("click", getWeather);

cityInput.addEventListener("keypress", function (event) {

    if (event.key === "Enter") {
        getWeather();
    }

});

locationBtn.addEventListener("click", getLocationWeather);


// =========================================
// GET WEATHER BY CITY
// =========================================

async function getWeather() {

    const city = cityInput.value.trim();


    // Empty input
    if (city === "") {

        errorMessage.textContent =
            "Please enter a city name.";

        return;
    }


    loading.classList.add("active");
    errorMessage.textContent = "";


    const weatherURL =
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

    const forecastURL =
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;


    try {

        // =========================================
        // CURRENT WEATHER
        // =========================================

        const response = await fetch(weatherURL);

        const data = await response.json();


        if (!response.ok) {

            errorMessage.textContent =
                "City not found. Please try another city.";

            return;
        }


        // =========================================
        // FORECAST
        // =========================================

        const forecastResponse =
            await fetch(forecastURL);

        const forecastData =
            await forecastResponse.json();


        if (!forecastResponse.ok) {

            errorMessage.textContent =
                "Unable to load forecast data.";

            return;
        }


        // =========================================
        // DISPLAY CURRENT WEATHER
        // =========================================

        displayCurrentWeather(data);


        // =========================================
        // DISPLAY FORECAST
        // =========================================

        displayForecast(forecastData.list);


    } catch (error) {

        errorMessage.textContent =
            "Unable to fetch weather data.";

        console.error(error);

    } finally {

        loading.classList.remove("active");

    }

}


// =========================================
// DISPLAY CURRENT WEATHER
// =========================================

function displayCurrentWeather(data) {

    const weather = data.weather[0];


    // City
    document.getElementById("cityName").textContent =
        `${data.name}, ${data.sys.country}`;


    // Weather condition
    document.getElementById("weatherCondition").textContent =
        weather.description;


    // Weather icon
    const weatherIcon =
        document.getElementById("weatherIcon");

    weatherIcon.src =
        `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;

    weatherIcon.alt =
        weather.description;


    // Temperature
    document.getElementById("temperature").textContent =
        Math.round(data.main.temp);


    // Humidity
    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;


    // Wind speed
    document.getElementById("windSpeed").textContent =
        `${(data.wind.speed * 3.6).toFixed(1)} km/h`;


    // Feels like
    document.getElementById("feelsLike").textContent =
        `${Math.round(data.main.feels_like)}°C`;

}


// =========================================
// DISPLAY 5-DAY FORECAST
// =========================================

function displayForecast(forecastList) {

    const forecastContainer =
        document.getElementById("forecastContainer");


    forecastContainer.innerHTML = "";


    const dailyForecast = {};


    // =========================================
    // GROUP FORECASTS BY DATE
    // =========================================

    forecastList.forEach((item) => {

        const date =
            new Date(item.dt * 1000);


        const dateKey =
            date.toLocaleDateString("en-CA");


        if (!dailyForecast[dateKey]) {

            dailyForecast[dateKey] = [];

        }


        dailyForecast[dateKey].push(item);

    });


    // =========================================
    // CREATE FORECAST CARDS
    // =========================================

    Object.values(dailyForecast)
        .slice(0, 5)
        .forEach((dayItems) => {


            // Find forecast closest to 12 PM

            const middayForecast =
                dayItems.reduce((closest, item) => {

                    const hour =
                        new Date(item.dt * 1000).getHours();


                    const closestHour =
                        new Date(closest.dt * 1000).getHours();


                    return Math.abs(hour - 12) <
                        Math.abs(closestHour - 12)
                        ? item
                        : closest;

                });


            const date =
                new Date(middayForecast.dt * 1000);


            const weather =
                middayForecast.weather[0];


            const weatherMain =
                weather.main.toLowerCase();


            // =========================================
            // CREATE CARD
            // =========================================

            const forecastCard =
                document.createElement("div");


            forecastCard.classList.add(
                "forecast-card"
            );


            // =========================================
            // WEATHER CARD COLOR
            // =========================================

            if (weatherMain === "clear") {

                forecastCard.classList.add("sunny");

            } else if (weatherMain === "clouds") {

                forecastCard.classList.add("cloudy");

            } else if (
                weatherMain === "rain" ||
                weatherMain === "drizzle"
            ) {

                forecastCard.classList.add("rainy");

            } else if (
                weatherMain === "thunderstorm"
            ) {

                forecastCard.classList.add("stormy");

            } else if (
                weatherMain === "snow"
            ) {

                forecastCard.classList.add("snowy");

            } else {

                forecastCard.classList.add("misty");

            }


            // =========================================
            // DAY NAME
            // =========================================

            const dayName =
                date.toLocaleDateString("en-US", {
                    weekday: "short"
                });


            // =========================================
            // CARD CONTENT
            // =========================================

            forecastCard.innerHTML = `

                <h3>${dayName}</h3>

                <img
                    src="https://openweathermap.org/img/wn/${weather.icon}@2x.png"
                    alt="${weather.description}"
                >

                <p>
                    ${Math.round(middayForecast.main.temp)}°C
                </p>

                <small>
                    ${weather.description}
                </small>

            `;


            forecastContainer.appendChild(
                forecastCard
            );

        });

}


// =========================================
// USE MY LOCATION
// =========================================

function getLocationWeather() {

    if (!navigator.geolocation) {

        errorMessage.textContent =
            "Geolocation is not supported by your browser.";

        return;
    }


    loading.classList.add("active");

    errorMessage.textContent =
        "Getting your location...";


    navigator.geolocation.getCurrentPosition(

        async function (position) {

            const latitude =
                position.coords.latitude;

            const longitude =
                position.coords.longitude;


            const weatherURL =
                `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;


            const forecastURL =
                `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;


            try {

                // =========================================
                // CURRENT WEATHER
                // =========================================

                const response =
                    await fetch(weatherURL);


                const data =
                    await response.json();


                if (!response.ok) {

                    errorMessage.textContent =
                        "Unable to get weather for your location.";

                    return;
                }


                // =========================================
                // FORECAST
                // =========================================

                const forecastResponse =
                    await fetch(forecastURL);


                const forecastData =
                    await forecastResponse.json();


                if (!forecastResponse.ok) {

                    errorMessage.textContent =
                        "Unable to load forecast data.";

                    return;
                }


                // =========================================
                // DISPLAY WEATHER
                // =========================================

                displayCurrentWeather(data);


                // =========================================
                // DISPLAY FORECAST
                // =========================================

                displayForecast(
                    forecastData.list
                );


                errorMessage.textContent = "";


            } catch (error) {

                errorMessage.textContent =
                    "Unable to fetch weather data.";

                console.error(error);

            } finally {

                loading.classList.remove("active");

            }

        },


        function (error) {

            console.error(error);


            if (error.code === 1) {

                errorMessage.textContent =
                    "Location permission was denied.";

            } else if (error.code === 2) {

                errorMessage.textContent =
                    "Unable to determine your location.";

            } else if (error.code === 3) {

                errorMessage.textContent =
                    "Location request timed out.";

            } else {

                errorMessage.textContent =
                    "Unable to get your location.";

            }


            loading.classList.remove("active");

        }

    );

}