// Ad Management System (Simulated for Play Store)

let adCounter = 0;

// Initialize ads
function initAds() {
    console.log('Ad system initialized');
    
    // Setup banner ad rotation
    setInterval(() => {
        const banner = document.getElementById('bannerAd');
        if (banner && banner.style.display !== 'none') {
            rotateBannerContent();
        }
    }, 30000);
}

// Rotate banner ad content
function rotateBannerContent() {
    const adContent = document.querySelector('#bannerAd .ad-content');
    if (!adContent) return;
    
    const ads = [
        { icon: 'fa-chart-line', text: 'Save 30% more with our tips!' },
        { icon: 'fa-coins', text: 'Invest wisely for future!' },
        { icon: 'fa-credit-card', text: 'Track every rupee!' }
    ];
    
    const random = Math.floor(Math.random() * ads.length);
    adContent.innerHTML = `
        <i class="fas ${ads[random].icon}"></i>
        <span>${ads[random].text}</span>
        <button class="ad-close" onclick="closeBannerAd()">✕</button>
    `;
}

// Show native ad in transaction list
function showNativeAd(position = 5) {
    const container = document.getElementById('nativeAdContainer');
    if (!container) return;
    
    const adDiv = document.createElement('div');
    adDiv.className = 'native-ad-card';
    adDiv.innerHTML = `
        <div class="ad-info">
            <i class="fas fa-chart-simple"></i>
            <span class="ad-text">💰 Save money with smart budgeting!</span>
        </div>
        <button class="ad-button" onclick="showInterstitialAd()">Learn More</button>
    `;
    
    container.appendChild(adDiv);
    
    // Auto remove after 30 seconds
    setTimeout(() => {
        if (adDiv.parentNode) adDiv.remove();
    }, 30000);
}

// Show rewarded ad (for extra features)
function showRewardedAd(callback) {
    const overlay = document.createElement('div');
    overlay.className = 'interstitial-overlay';
    overlay.innerHTML = `
        <div class="interstitial-card">
            <i class="fas fa-gift"></i>
            <h3>Watch Ad to Unlock</h3>
            <p>Watch a short ad to get financial tip!</p>
            <div class="reward-timer">5s</div>
            <button class="watch-ad-btn">Watch Now</button>
            <button class="close-ad-btn" style="margin-top:10px;background:#e5e7eb;">Close</button>
        </div>
    `;
    
    document.body.appendChild(overlay);
    
    let timeLeft = 5;
    const timerDiv = overlay.querySelector('.reward-timer');
    const watchBtn = overlay.querySelector('.watch-ad-btn');
    
    watchBtn.disabled = true;
    watchBtn.style.opacity = '0.5';
    
    const interval = setInterval(() => {
        timeLeft--;
        if (timerDiv) timerDiv.textContent = `${timeLeft}s`;
        
        if (timeLeft <= 0) {
            clearInterval(interval);
            watchBtn.disabled = false;
            watchBtn.style.opacity = '1';
            watchBtn.textContent = 'Claim Reward';
        }
    }, 1000);
    
    watchBtn.onclick = () => {
        clearInterval(interval);
        overlay.remove();
        if (callback) callback();
        showToast('✨ Thanks! Here\'s a saving tip: Track small expenses!');
    };
    
    overlay.querySelector('.close-ad-btn').onclick = () => {
        clearInterval(interval);
        overlay.remove();
    };
}

// Track ad impressions for analytics
function trackAdImpression(adType) {
    let impressions = JSON.parse(localStorage.getItem('adImpressions') || '{}');
    impressions[adType] = (impressions[adType] || 0) + 1;
    localStorage.setItem('adImpressions', JSON.stringify(impressions));
}

// Export functions
window.initAds = initAds;
window.showNativeAd = showNativeAd;
window.showRewardedAd = showRewardedAd;
window.trackAdImpression = trackAdImpression;