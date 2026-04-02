// Utility Functions

// Format currency
function formatCurrency(amount, currency = null) {
    const curr = currency || localStorage.getItem('currency') || 'INR';
    const symbols = {
        INR: '₹', USD: '$', EUR: '€', GBP: '£'
    };
    const symbol = symbols[curr] || '₹';
    return `${symbol} ${amount.toFixed(2)}`;
}

// Format date
function formatDate(dateStr) {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
}

// Get category icon
function getCategoryIcon(category) {
    const icons = {
        Food: 'utensils', Transport: 'car', Shopping: 'shopping-bag',
        Bills: 'file-invoice', Education: 'graduation-cap', Entertainment: 'film',
        Savings: 'piggy-bank', Salary: 'briefcase', Freelance: 'laptop-code',
        Healthcare: 'hospital', Investment: 'chart-line', Others: 'tag'
    };
    return icons[category] || 'tag';
}

// Show toast notification
function showToast(message, duration = 3000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = message;
    container.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// Get current month
function getCurrentMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

// Calculate monthly expense
function getMonthlyExpense(transactions) {
    const currentMonth = getCurrentMonth();
    return transactions
        .filter(t => t.type === 'expense' && t.date.startsWith(currentMonth))
        .reduce((sum, t) => sum + t.amount, 0);
}

// Calculate monthly income
function getMonthlyIncome(transactions) {
    const currentMonth = getCurrentMonth();
    return transactions
        .filter(t => t.type === 'income' && t.date.startsWith(currentMonth))
        .reduce((sum, t) => sum + t.amount, 0);
}

// Show interstitial ad (simulated)
function showInterstitialAd(callback) {
    const overlay = document.createElement('div');
    overlay.className = 'interstitial-overlay';
    overlay.innerHTML = `
        <div class="interstitial-card">
            <i class="fas fa-ad"></i>
            <h3>Advertisement</h3>
            <p>Track your expenses better with MoneyWise!</p>
            <button onclick="this.closest('.interstitial-overlay').remove(); ${callback ? 'callback()' : ''}">Continue</button>
        </div>
    `;
    document.body.appendChild(overlay);
}

// Close banner ad
function closeBannerAd() {
    const banner = document.getElementById('bannerAd');
    if (banner) banner.style.display = 'none';
}

// Export functions to global
window.formatCurrency = formatCurrency;
window.formatDate = formatDate;
window.getCategoryIcon = getCategoryIcon;
window.showToast = showToast;
window.getCurrentMonth = getCurrentMonth;
window.getMonthlyExpense = getMonthlyExpense;
window.getMonthlyIncome = getMonthlyIncome;
window.showInterstitialAd = showInterstitialAd;
window.closeBannerAd = closeBannerAd;