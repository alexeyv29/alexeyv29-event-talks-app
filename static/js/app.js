// Global State
let allReleases = [];
let filteredReleases = [];
let selectedRelease = null;
let currentTone = 'tech'; // Default style preset

// DOM Elements
const btnRefresh = document.getElementById('btn-refresh');
const refreshIcon = btnRefresh.querySelector('.refresh-icon');
const statusText = document.getElementById('status-text');
const searchInput = document.getElementById('search-input');
const filterPills = document.querySelectorAll('.filter-pill');
const feedList = document.getElementById('release-feed-list');
const emptyState = document.getElementById('empty-state');
const studioWorkspace = document.getElementById('studio-workspace');

// Details Panel Elements
const detailDate = document.getElementById('detail-date');
const detailTag = document.getElementById('detail-tag');
const detailDescription = document.getElementById('detail-description');
const detailLink = document.getElementById('detail-link');

// Tweet Studio Elements
const tweetTextarea = document.getElementById('tweet-textarea');
const charNumerical = document.getElementById('char-numerical');
const charProgressBar = document.getElementById('char-progress-bar');
const mockTweetText = document.getElementById('mock-tweet-text');
const btnTweet = document.getElementById('btn-tweet');
const toneButtons = document.querySelectorAll('.btn-tone');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    fetchReleases(false);
    setupEventListeners();
});

// Event Listeners Configuration
function setupEventListeners() {
    // Refresh click
    btnRefresh.addEventListener('click', () => {
        fetchReleases(true);
    });

    // Search input typing
    searchInput.addEventListener('input', () => {
        applyFilters();
    });

    // Filter pill selection
    filterPills.forEach(pill => {
        pill.addEventListener('click', (e) => {
            filterPills.forEach(p => {
                p.classList.remove('active');
                p.setAttribute('aria-checked', 'false');
            });
            e.currentTarget.classList.add('active');
            e.currentTarget.setAttribute('aria-checked', 'true');
            applyFilters();
        });
    });

    // Live sync composer text
    tweetTextarea.addEventListener('input', () => {
        updateComposerUI(tweetTextarea.value);
    });

    // Tone style switches
    toneButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            toneButtons.forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            currentTone = e.currentTarget.dataset.tone;
            if (selectedRelease) {
                generateAndLoadTweetDraft(selectedRelease, currentTone);
            }
        });
    });

    // Post to X button
    btnTweet.addEventListener('click', () => {
        const text = tweetTextarea.value;
        const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
        window.open(xUrl, '_blank', 'noopener,noreferrer');
    });
}

// Fetch Release Notes
async function fetchReleases(force = false) {
    // Show spinner & loading state
    refreshIcon.classList.add('refresh-loading');
    statusText.textContent = force ? "Syncing with GCP..." : "Fetching notes...";
    
    if (force) {
        feedList.innerHTML = `
            <div class="shimmer-card"></div>
            <div class="shimmer-card"></div>
            <div class="shimmer-card"></div>
        `;
    }

    try {
        const url = `/api/releases${force ? '?force=true' : ''}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("HTTP error " + response.status);
        
        const data = await response.json();
        
        allReleases = data.releases || [];
        applyFilters();

        // Update status text
        if (data.cached) {
            statusText.textContent = `Cached (Synced ${data.cache_age_seconds}s ago)`;
        } else {
            statusText.textContent = "Feed Live & Updated";
        }
    } catch (error) {
        console.error("Error fetching release notes:", error);
        statusText.textContent = "Offline. Connection error.";
        feedList.innerHTML = `<div class="empty-state" style="padding:20px;">
            <p style="color:var(--color-deprecated)">⚠️ Error fetching release notes from server.</p>
            <button class="btn-secondary" style="margin-top:12px;" onclick="fetchReleases(true)">Retry Connection</button>
        </div>`;
    } finally {
        refreshIcon.classList.remove('refresh-loading');
    }
}

// Apply Search and Type Filters
function applyFilters() {
    const searchQuery = searchInput.value.toLowerCase().trim();
    const activePill = document.querySelector('.filter-pill.active');
    const selectedType = activePill ? activePill.dataset.type : 'all';

    filteredReleases = allReleases.filter(release => {
        const matchesSearch = 
            release.clean_text.toLowerCase().includes(searchQuery) ||
            release.type.toLowerCase().includes(searchQuery) ||
            release.date.toLowerCase().includes(searchQuery);
            
        const matchesType = 
            selectedType === 'all' || 
            release.type.toLowerCase() === selectedType;

        return matchesSearch && matchesType;
    });

    renderReleaseFeed();
}

// Render feed cards to sidebar
function renderReleaseFeed() {
    if (filteredReleases.length === 0) {
        feedList.innerHTML = `
            <div class="empty-state" style="padding: 40px 20px;">
                <p>No release notes found matching the filters.</p>
            </div>
        `;
        return;
    }

    feedList.innerHTML = '';
    
    filteredReleases.forEach(release => {
        const card = document.createElement('div');
        card.className = 'release-card';
        if (selectedRelease && selectedRelease.id === release.id) {
            card.classList.add('selected');
        }

        // Color tag classes
        const tagClass = `tag-${release.type.toLowerCase()}`;

        // Truncate snippet
        const titleSnippet = release.clean_text.substring(0, 110) + (release.clean_text.length > 110 ? '...' : '');

        card.innerHTML = `
            <div class="card-meta">
                <span class="card-date">${release.date}</span>
                <span class="type-tag ${tagClass}">${release.type}</span>
            </div>
            <div class="card-title-snippet">${titleSnippet}</div>
        `;

        card.addEventListener('click', () => {
            selectReleaseCard(release, card);
        });

        feedList.appendChild(card);
    });
}

// Handle card selection
function selectReleaseCard(release, cardElement) {
    selectedRelease = release;

    // Toggle card selection CSS
    document.querySelectorAll('.release-card').forEach(c => c.classList.remove('selected'));
    cardElement.classList.add('selected');

    // Show Workspace
    emptyState.classList.add('hidden');
    studioWorkspace.classList.remove('hidden');

    // Populate Details Panel
    detailDate.textContent = release.date;
    detailTag.textContent = release.type;
    detailTag.className = `type-tag tag-${release.type.toLowerCase()}`;
    detailDescription.innerHTML = release.description;
    
    if (release.link) {
        detailLink.href = release.link;
        detailLink.style.display = 'inline-flex';
    } else {
        detailLink.style.display = 'none';
    }

    // Generate Tweet Draft based on current tone selection
    generateAndLoadTweetDraft(release, currentTone);
}

// Intelligent Tweet draft composer
function generateAndLoadTweetDraft(release, tone) {
    const rawDesc = release.clean_text;
    const link = release.link || '';
    
    let draft = "";
    
    // Max characters = 280
    // We calculate lengths of static elements to truncate descriptions dynamically
    if (tone === 'tech') {
        const intro = `🔧 GCP BigQuery Update (${release.type}): `;
        const hashtags = `\n\nDetails: ${link}\n#BigQuery #GCP`;
        const allowedDescLength = 280 - intro.length - hashtags.length;
        
        let truncatedDesc = rawDesc;
        if (rawDesc.length > allowedDescLength) {
            truncatedDesc = rawDesc.substring(0, allowedDescLength - 3) + "...";
        }
        
        draft = `${intro}${truncatedDesc}${hashtags}`;
        
    } else if (tone === 'excited') {
        const intro = `🚀 Exciting new BigQuery feature alert! `;
        const hashtags = `\n\nCheck out the docs here: ${link}\n#BigQuery #GoogleCloud #DataAnalytics`;
        const allowedDescLength = 280 - intro.length - hashtags.length;
        
        let truncatedDesc = rawDesc;
        if (rawDesc.length > allowedDescLength) {
            truncatedDesc = rawDesc.substring(0, allowedDescLength - 3) + "...";
        }
        
        draft = `${intro}${truncatedDesc}${hashtags}`;
        
    } else if (tone === 'minimal') {
        const hashtags = `\n\n#BigQuery #GCP ${link}`;
        const allowedDescLength = 280 - hashtags.length - 2; // Subtract separator space
        
        let truncatedDesc = rawDesc;
        if (rawDesc.length > allowedDescLength) {
            truncatedDesc = rawDesc.substring(0, allowedDescLength - 3) + "...";
        }
        
        draft = `${truncatedDesc}${hashtags}`;
    }

    tweetTextarea.value = draft;
    updateComposerUI(draft);
}

// Live update Character Meter and Mock Preview
function updateComposerUI(text) {
    const charCount = text.length;
    
    // Character counter text
    charNumerical.textContent = `${charCount} / 280`;

    // Reset warnings
    charNumerical.classList.remove('warning', 'danger');

    // Circle progress calculations
    const radius = 11;
    const circumference = 2 * Math.PI * radius; // 69.11
    
    const percentage = Math.min(100, (charCount / 280) * 100);
    const offset = circumference - (circumference * percentage) / 100;
    
    charProgressBar.style.strokeDashoffset = offset;

    // Apply color grades based on count
    if (charCount > 280) {
        charProgressBar.style.stroke = 'var(--color-deprecated)'; // Red
        charNumerical.classList.add('danger');
        btnTweet.disabled = true;
        btnTweet.style.opacity = '0.5';
    } else if (charCount >= 240) {
        charProgressBar.style.stroke = 'var(--color-changed)'; // Amber warning
        charNumerical.classList.add('warning');
        btnTweet.disabled = false;
        btnTweet.style.opacity = '1';
    } else {
        charProgressBar.style.stroke = 'var(--primary)'; // Sky Blue
        btnTweet.disabled = false;
        btnTweet.style.opacity = '1';
    }

    // Update Mock Tweet Card text with highlighted elements
    mockTweetText.innerHTML = formatTweetPreview(text);
}

// Highlights handles, hashtags, and links inside preview card
function formatTweetPreview(text) {
    if (!text) return "";

    // Escape basic HTML tags to prevent XSS in preview
    let escaped = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    // Regex for highlights
    const hashtagRegex = /(#[a-zA-Z0-9_]+)/g;
    const handleRegex = /(@[a-zA-Z0-9_]+)/g;
    const urlRegex = /(https?:\/\/[^\s]+)/g;

    escaped = escaped.replace(urlRegex, '<span class="tweet-link">$1</span>');
    escaped = escaped.replace(hashtagRegex, '<span class="tweet-link">$1</span>');
    escaped = escaped.replace(handleRegex, '<span class="tweet-link">$1</span>');

    return escaped;
}
