import { formatCurrentDate } from './utils.js';

const init = () => {
    renderDashboard();
    setupEvents();
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            p => fetchWeatherByCoords(p.coords.latitude, p.coords.longitude),
            () => fetchWeather('London')
        );
    } else {
        fetchWeather('London');
    }
};

const fetchWeatherByCoords = async (lat, lon) => {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`);
    const data = await res.json();
    updateUI(data.current, "Current Location");
};

const renderDashboard = () => {
    const container = document.getElementById('app-container');
    container.innerHTML = `
        <nav class="nav-rail">
            <span class="material-symbols-outlined nav-item active">home</span>
            <span class="material-symbols-outlined nav-item">location_on</span>
            <span class="material-symbols-outlined nav-item">settings</span>
        </nav>

        <div class="main-wrapper">
            <header class="top-bar">
                <div class="title-area">
                    <h1 class="headline-small">--</h1>
                    <p class="label-medium">${formatCurrentDate()}</p>
                </div>
                <div class="search-box">
                    <span class="material-symbols-outlined">search</span>
                    <input type="text" placeholder="Search city...">
                </div>
            </header>

            <main class="dashboard-grid">
                <section class="hero-card">
                    <p class="label-large">CURRENT WEATHER</p>
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="display-large">--°C</span>
                        <span class="material-symbols-outlined icon-display">cloud</span>
                    </div>
                    <p class="title-large">Loading...</p>
                </section>

                <section class="metrics-grid">
                    <div class="metric-card">
                        <span class="material-symbols-outlined">air</span>
                        <p class="label-medium">Wind</p>
                        <p class="title-medium">-- km/h</p>
                    </div>
                    <div class="metric-card">
                        <span class="material-symbols-outlined">humidity_low</span>
                        <p class="label-medium">Humidity</p>
                        <p class="title-medium">--%</p>
                    </div>
                </section>
            </main>
        </div>

        <nav class="bottom-nav">
            <span class="material-symbols-outlined nav-item active">home</span>
            <span class="material-symbols-outlined nav-item">location_on</span>
            <span class="material-symbols-outlined nav-item">settings</span>
        </nav>
    `;
};

const setupEvents = () => {
    const input = document.querySelector('.search-box input');
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') fetchWeather(e.target.value);
    });

    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            e.target.classList.add('active');
        });
    });
};

const fetchWeather = async (city) => {
    try {
        const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
        const geoData = await geo.json();
        if (!geoData.results) return;

        const { latitude, longitude, name } = geoData.results[0];
        const weather = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`);
        const data = await weather.json();
        
        updateUI(data.current, name);
    } catch (err) { console.error(err); }
};

const updateUI = (current, cityName) => {
    document.querySelector('.top-bar h1').textContent = cityName;
    document.querySelector('.display-large').textContent = `${Math.round(current.temperature_2m)}°C`;
    document.querySelector('.metrics-grid .metric-card:nth-child(1) .title-medium').textContent = `${current.wind_speed_10m} km/h`;
    document.querySelector('.metrics-grid .metric-card:nth-child(2) .title-medium').textContent = `${current.relative_humidity_2m}%`;
    const isCloudy = current.weather_code > 0;
    document.querySelector('.title-large').textContent = isCloudy ? 'Cloudy' : 'Clear Sky';
    document.querySelector('.icon-display').textContent = isCloudy ? 'cloud' : 'sunny';
};

window.addEventListener('DOMContentLoaded', init);