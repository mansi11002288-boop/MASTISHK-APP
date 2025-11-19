// --- Configuration ---
const MOOD_MAP = [
    { label: "Happy", emoji: "🙂", key: "Happy" },
    { label: "Stressed", emoji: "😣", key: "Stressed" },
    { label: "Sad", emoji: "😔", key: "Sad" },
    { label: "Angry", emoji: "😡", key: "Angry" },
    { label: "Confused", emoji: "😕", key: "Confused" },
    { label: "Calm", emoji: "😌", key: "Calm" } 
];

const STORAGE_KEY = 'mastishkMoodHistory'; // STORAGE KEY CHANGED!

// --- DOM Elements ---
const pages = {
    home: document.getElementById('home-page'),
    selection: document.getElementById('selection-page'),
    dashboard: document.getElementById('dashboard-page')
};

const startBtn = document.getElementById('start-tracking-btn');
const updateBtn = document.getElementById('update-mood-btn');
const moodOptionsContainer = document.getElementById('mood-options');
const todaysDateEl = document.getElementById('today-date');
const currentMoodTextEl = document.getElementById('current-mood-text');
const historyTableBody = document.querySelector('#mood-history-table tbody');
const noHistoryMsg = document.getElementById('no-history-msg');
const dashboardPage = document.getElementById('dashboard-page');


// --- Utility Functions ---
function navigateTo(pageId) {
    Object.values(pages).forEach(page => {
        page.classList.add('hidden');
        page.classList.remove('active');
    });
    pages[pageId].classList.remove('hidden');
    pages[pageId].classList.add('active');
}

function getMoodHistory() {
    const historyString = localStorage.getItem(STORAGE_KEY);
    return historyString ? JSON.parse(historyString) : {};
}

function saveMood(moodKey, moodLabel) {
    const history = getMoodHistory();
    const today = new Date().toLocaleDateString('en-CA'); 
    
    history[today] = { key: moodKey, label: moodLabel };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    
    loadDashboard();
}

// --- Trend Chart Generation ---
function generateMoodTrendChart(history) {
    const dates = Object.keys(history).sort((a, b) => new Date(b) - new Date(a));
    const recentHistory = dates.slice(0, 7).map(date => history[date]); 

    const moodCounts = {};
    recentHistory.forEach(entry => {
        moodCounts[entry.label] = (moodCounts[entry.label] || 0) + 1;
    });

    const totalEntries = recentHistory.length;
    
    let chartHTML = '<div class="chart-container"><h3>Mood Frequency (Last 7 Entries)</h3>';

    const sortedMoods = Object.entries(moodCounts)
        .sort(([, countA], [, countB]) => countB - countA);

    if (totalEntries === 0) {
        chartHTML += '<p style="text-align: center; color: #888;">Track mood for a few days to see trends.</p>';
    } else {
        sortedMoods.forEach(([moodLabel, count]) => {
            const percentage = (count / totalEntries) * 100;
            const moodEmoji = MOOD_MAP.find(m => m.label === moodLabel)?.emoji || '';
            
            chartHTML += `
                <div class="chart-bar">
                    <div class="bar-label">${moodLabel} ${moodEmoji}:</div>
                    <div class="bar-fill" style="width: ${percentage}%;"></div>
                    <div class="bar-percentage">${Math.round(percentage)}%</div>
                </div>
            `;
        });
    }

    chartHTML += '</div>';

    let existingChart = document.getElementById('mood-trend-chart');
    if (existingChart) {
        existingChart.remove();
    }
    
    const chartDiv = document.createElement('div');
    chartDiv.id = 'mood-trend-chart';
    chartDiv.innerHTML = chartHTML;

    const historySection = document.querySelector('.history-section');
    dashboardPage.insertBefore(chartDiv, historySection); 
}


// --- Main Functions ---

function generateMoodButtons() {
    moodOptionsContainer.innerHTML = ''; 
    MOOD_MAP.forEach(mood => {
        const button = document.createElement('div');
        button.classList.add('mood-btn');
        button.innerHTML = `<span>${mood.emoji}</span>${mood.label}`;
        button.addEventListener('click', () => saveMood(mood.key, mood.label));
        moodOptionsContainer.appendChild(button);
    });
}

function loadDashboard() {
    navigateTo('dashboard');
    
    const history = getMoodHistory();
    const today = new Date().toLocaleDateString('en-CA');
    const todaysEntry = history[today];
    
    // Display Today's Mood
    todaysDateEl.textContent = new Date().toLocaleDateString();

    if (todaysEntry) {
        const moodEmoji = MOOD_MAP.find(m => m.key === todaysEntry.key)?.emoji || '';
        currentMoodTextEl.textContent = `${todaysEntry.label} ${moodEmoji}`;
    } else {
        currentMoodTextEl.textContent = 'Not tracked today. Please select your mood.';
    }

    // Generate Mood Trend Chart
    generateMoodTrendChart(history);

    // Display History Table
    historyTableBody.innerHTML = '';
    const sortedDates = Object.keys(history).sort((a, b) => new Date(b) - new Date(a));
    
    if (sortedDates.length === 0) {
        noHistoryMsg.classList.remove('hidden');
    } else {
        noHistoryMsg.classList.add('hidden');
        
        sortedDates.forEach(dateStr => {
            const mood = history[dateStr];
            const row = historyTableBody.insertRow();
            
            const displayDate = new Date(dateStr).toLocaleDateString(); 
            const moodEmoji = MOOD_MAP.find(m => m.key === mood.key)?.emoji || '';

            row.insertCell().textContent = displayDate;
            row.insertCell().textContent = `${mood.label} ${moodEmoji}`;
        });
    }
}


// --- Event Listeners and Initialization ---

startBtn.addEventListener('click', () => {
    const history = getMoodHistory();
    const today = new Date().toLocaleDateString('en-CA');

    if (history[today]) {
        loadDashboard();
    } else {
        generateMoodButtons();
        navigateTo('selection');
    }
});

updateBtn.addEventListener('click', () => {
    generateMoodButtons();
    navigateTo('selection');
});

function init() {
    // Hamesha Home Page se shuru karein
    navigateTo('home'); 
}

// Start the application
init();