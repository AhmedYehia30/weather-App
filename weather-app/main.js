
const API_KEY = '083e8ff9e85f4b4d84e185413262502';
const API_BASE_URL = 'https://api.weatherapi.com/v1/forecast.json';
const DEFAULT_CITY = 'Cairo';
const FORECAST_DAYS = 3;

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const weatherContainer = document.getElementById('weatherContainer');

function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

function formatFullDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'long' });
}

function getDayName(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'long' });
}

function getWindDirection(degree) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 
                        'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degree / 22.5) % 16;
    return directions[index];
}

function showLoading() {
    loadingSpinner.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    weatherContainer.innerHTML = '';
}

function hideLoading() {
    loadingSpinner.classList.add('hidden');
}

function showError(message) {
    hideLoading();
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
    
    setTimeout(() => {
        errorMessage.classList.add('hidden');
    }, 5000);
}

async function fetchWeatherData(query) {
    const url = `${API_BASE_URL}?key=${API_KEY}&q=${encodeURIComponent(query)}&days=${FORECAST_DAYS}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
        if (response.status === 400) {
            throw new Error('City not found. Please check the spelling and try again.');
        }
        throw new Error('Failed to fetch weather data');
    }
    
    return await response.json();
}

function getHumidityIcon() {
    return `<svg class="detail-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;
}

function getWindIcon() {
    return `<svg class="detail-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/></svg>`;
}

function getDirectionIcon() {
    return `<svg class="detail-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16.2 7.8l-4.6 8.4-4.6-8.4"/></svg>`;
}

function createMainCard(dayData, cityName) {
    const dayName = getDayName(dayData.date);
    const fullDate = formatFullDate(dayData.date);
    const avgTemp = Math.round(dayData.day.avgtemp_c);
    const humidity = Math.round(dayData.day.avghumidity);
    const windSpeed = Math.round(dayData.day.maxwind_kph);
    const windDir = getWindDirection(dayData.hour[0]?.wind_degree || 0);
    const condition = dayData.day.condition.text;
    const iconUrl = dayData.day.condition.icon;
    
    return `
        <div class="weather-card main">
            <div class="card-header">
                <span class="day-name">${dayName}</span>
                <span class="full-date">${fullDate}</span>
            </div>
            <div class="city-name">${cityName}</div>
            <div class="temp-section-main">
                <span class="temp-value-large">${avgTemp}<span class="temp-unit-large">°C</span></span>
                <img src="https:${iconUrl}" alt="${condition}" class="weather-icon-large">
            </div>
            <p class="condition-text">${condition}</p>
            <div class="weather-details">
                <div class="detail-item">
                    ${getHumidityIcon()}
                    <span>${humidity}%</span>
                </div>
                <div class="detail-item">
                    ${getWindIcon()}
                    <span>${windSpeed}km/h</span>
                </div>
                <div class="detail-item">
                    ${getDirectionIcon()}
                    <span>${windDir}</span>
                </div>
            </div>
        </div>
    `;
}

function createSmallCard(dayData) {
    const dayName = getDayName(dayData.date);
    const maxTemp = Math.round(dayData.day.maxtemp_c);
    const minTemp = Math.round(dayData.day.mintemp_c);
    const condition = dayData.day.condition.text;
    const iconUrl = dayData.day.condition.icon;
    
    return `
        <div class="weather-card small">
            <div class="card-header">
                <span class="day-name">${dayName}</span>
            </div>
            <img src="https:${iconUrl}" alt="${condition}" class="weather-icon-small">
            <div>
                <span class="temp-value-small">${maxTemp}<span class="temp-unit-small">°C</span></span>
                <span class="temp-min">${minTemp}°</span>
            </div>
            <p class="condition-text">${condition}</p>
        </div>
    `;
}

function renderWeatherCards(forecastDays, cityName) {
    const todayCard = createMainCard(forecastDays[0], cityName);
    const tomorrowCard = createSmallCard(forecastDays[1]);
    const dayAfterCard = createSmallCard(forecastDays[2]);
    
    weatherContainer.innerHTML = todayCard + tomorrowCard + dayAfterCard;
}

async function getWeather(query) {
    if (!query || query.trim() === '') {
        showError('Please enter a city name.');
        return;
    }
    
    showLoading();
    
    try {
        const data = await fetchWeatherData(query);
        renderWeatherCards(data.forecast.forecastday, data.location.name);
        hideLoading();
    } catch (error) {
        console.error('Error:', error);
        showError(error.message || 'Failed to fetch weather data. Please try again.');
    }
}

function handleSearch() {
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
    } else {
        showError('Please enter a city name.');
    }
}

const handleLiveSearch = debounce(() => {
    const city = cityInput.value.trim();
    if (city.length >= 3) {
        getWeather(city);
    }
}, 800);

function getUserLocation() {
    if (!navigator.geolocation) {
        getWeather(DEFAULT_CITY);
        return;
    }
    
    showLoading();
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            getWeather(`${latitude},${longitude}`);
        },
        (error) => {
            console.log('Geolocation error:', error.message);
            getWeather(DEFAULT_CITY);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
}

function initEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    
    cityInput.addEventListener('input', handleLiveSearch);
    
    cityInput.addEventListener('focus', () => {
        errorMessage.classList.add('hidden');
    });
}

function init() {
    initEventListeners();
    getUserLocation();
}

document.addEventListener('DOMContentLoaded', init);
