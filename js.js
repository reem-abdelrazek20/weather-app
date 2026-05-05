const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const nameCity = document.getElementById("nameCity");
const temp = document.getElementById("temp");

searchBtn.addEventListener("click", () => {
  const cityName = cityInput.value.trim();

  if (!cityName) {
    alert("Please enter a city name!");
    return;
  }

  // search city
  fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${cityName}`)
    .then((res) => res.json())
    .then((data) => {
      const city = data.results[0];

      if (!city) {
        alert("City not found");
        return;
      }

      nameCity.textContent = `${city.name}, ${city.country}`;

      const lat = city.latitude;
      const lon = city.longitude;

      // weather fetch
      return fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`
      );
    })
    .then((res) => res.json())
    .then((weather) => {
      console.log(weather);

      const current = weather.current_weather;
      const daily = weather.daily;
      const hourly = weather.hourly;

      // current temp
      temp.textContent = `${current.temperature}°`;

      // date
      const date = new Date(current.time);

      document.getElementById("date").textContent =
        date.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "short",
          day: "numeric",
        });

      // clock
      document.getElementById("clock").textContent =
        date.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        });

      // wind
      document.getElementById("wind").textContent =
        `${current.windspeed} km/h`;

      // humidity
      document.getElementById("humidity").textContent =
        `${hourly.relative_humidity_2m[0]}%`;

      // feels like
      document.getElementById("feelsLike").textContent =
        `${hourly.apparent_temperature[0]}°`;

      // precipitation
      document.getElementById("precipitation").textContent =
        `${hourly.precipitation[0]} mm`;

      // ================= DAILY =================
      const spans = document.querySelectorAll(".daily span");
      const len = Math.min(spans.length, daily.time.length);

      for (let i = 0; i < len; i++) {
        const dayDate = new Date(daily.time[i]);

        const day = dayDate.toLocaleDateString("en-US", {
          weekday: "short",
        });

        spans[i].textContent =
          `${day}
           ${daily.temperature_2m_max[i]}° 
           ${daily.temperature_2m_min[i]}°`;
      }

      // ================= HOURLY =================
      const hourlyContainer = document.getElementById("hourly");

      // clear old data
      hourlyContainer.replaceChildren();

      for (let i = 0; i < 12; i++) {
        const hourDate = new Date(hourly.time[i]);

        const hour = hourDate.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        });

        const li = document.createElement("li");
        li.classList.add("hour-item");

        li.textContent = hour;

        const span = document.createElement("span");
        span.textContent = `${hourly.temperature_2m[i]}°`;

        li.appendChild(span);
        hourlyContainer.appendChild(li);
      }
    })
    .catch((error) => {
      console.log(error);
    });
});