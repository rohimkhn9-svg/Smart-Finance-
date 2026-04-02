// ============= APP STATE =============
let transactions = [];
let categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Education', 'Entertainment', 'Savings', 'Salary', 'Freelance', 'Healthcare', 'Investment', 'Others'];
let savingsGoals = [];
let monthlyBudget = 0;
let currentCurrency = 'USD';
let currentPage = 'dashboard';
let editingTransactionId = null;

// Exchange rates
const exchangeRates = { TK: 1, USD: 0.012, EUR: 0.011, GBP: 0.0095 };
const currencySymbols = { TK: '৳1', USD: '$', EUR: '€', GBP: '£' };

// ============= INITIALIZATION =============
document.addEventListener('DOMContentLoaded', () => {
    // Hide splash screen after load
    setTimeout(() => {
        const splash = document.getElementById('splashScreen');
        if (splash) {
            splash.style.display = 'none';
            document.getElementById('appContainer').style.display = 'block';
        }
    }, 2500);
    
    loadData();
    initEventListeners();
    initNavigation();
    updateAllDisplays();
    initAds();
    
    // Show welcome toast
    setTimeout(() => showToast('Welcome to MoneyWise! 👋'), 1000);
});

function loadData() {
    const saved = localStorage.getItem('transactions');
    if (saved) transactions = JSON.parse(saved);
    
    const savedGoals = localStorage.getItem('savingsGoals');
    if (savedGoals) savingsGoals = JSON.parse(savedGoals);
    
    const savedBudget = localStorage.getItem('monthlyBudget');
    if (savedBudget) monthlyBudget = parseFloat(savedBudget);
    
    const savedCurrency = localStorage.getItem('currency');
    if (savedCurrency) currentCurrency = savedCurrency;
    
    // Set username
    let userName = localStorage.getItem('userName');
    if (!userName) {
        userName = 'User';
        localStorage.setItem('userName', 'User');
    }
    document.getElementById('userName').textContent = userName;
    document.getElementById('userNameDisplay').textContent = userName;
    
    // Set user since
    let userSince = localStorage.getItem('userSince');
    if (!userSince) {
        userSince = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
        localStorage.setItem('userSince', userSince);
    }
    document.getElementById('userSince').textContent = `Member since ${userSince}`;
}

function saveData() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
    localStorage.setItem('savingsGoals', JSON.stringify(savingsGoals));
    localStorage.setItem('monthlyBudget', monthlyBudget);
    localStorage.setItem('currency', currentCurrency);
}

// ============= EVENT LISTENERS =============
function initEventListeners() {
    // FAB button
    document.getElementById('fabAddTransaction')?.addEventListener('click', () => openTransactionModal());
    document.getElementById('addTransactionBtn')?.addEventListener('click', () => openTransactionModal());
    
    // Modal close
    document.querySelectorAll('.close').forEach(close => {
        close.addEventListener('click', () => {
            document.getElementById('transactionModal').style.display = 'none';
            document.getElementById('goalModal').style.display = 'none';
        });
    });
    
    // Transaction type toggle
    document.getElementById('incomeType')?.addEventListener('click', () => toggleTransactionType('income'));
    document.getElementById('expenseType')?.addEventListener('click', () => toggleTransactionType('expense'));
    
    // Save transaction
    document.getElementById('saveTransaction')?.addEventListener('click', saveTransaction);
    
    // Budget input
    document.getElementById('monthlyBudget')?.addEventListener('change', (e) => {
        monthlyBudget = parseFloat(e.target.value) || 0;
        saveData();
        updateBudgetDisplay();
    });
    
    // Currency selector
    document.getElementById('currencySelect')?.addEventListener('change', (e) => {
        currentCurrency = e.target.value;
        saveData();
        updateAllDisplays();
        showToast(`Currency changed to ${currentCurrency}`);
    });
    
    // Theme selector
    document.getElementById('themeSelect')?.addEventListener('change', (e) => {
        const theme = e.target.value;
        if (theme === 'dark') {
            document.body.classList.add('dark');
        } else if (theme === 'light') {
            document.body.classList.remove('dark');
        } else {
            // Auto
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                document.body.classList.add('dark');
            } else {
                document.body.classList.remove('dark');
            }
        }
        localStorage.setItem('theme', theme);
    });
    
    // Dark mode toggle
    document.getElementById('darkModeToggle')?.addEventListener('click', () => {
        const current = document.getElementById('themeSelect').value;
        if (current === 'dark') {
            document.getElementById('themeSelect').value = 'light';
            document.body.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        } else {
            document.getElementById('themeSelect').value = 'dark';
            document.body.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        }
    });
    
    // Export menu
    document.getElementById('exportMenuBtn')?.addEventListener('click', () => {
        showRewardedAd(() => exportCSV());
    });
    
    // Backup/Restore
    document.getElementById('backupBtn')?.addEventListener('click', backupData);
    document.getElementById('restoreBtn')?.addEventListener('click', restoreData);
    document.getElementById('clearDataBtn')?.addEventListener('click', clearAllData);
    
    // Add Goal
    document.getElementById('addGoalBtn')?.addEventListener('click', () => openGoalModal());
    document.getElementById('saveGoal')?.addEventListener('click', saveGoal);
    
    // Search and filters
    document.getElementById('searchInput')?.addEventListener('input', () => renderTransactions());
    document.getElementById('categoryFilter')?.addEventListener('change', () => renderTransactions());
    document.getElementById('monthFilter')?.addEventListener('change', () => renderTransactions());
    
    // Refresh analytics
    document.getElementById('refreshAnalyticsBtn')?.addEventListener('click', () => renderAnalytics());
    
    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

// ============= NAVIGATION =============
function initNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const page = item.dataset.page;
            navigateToPage(page);
        });
    });
}

function navigateToPage(page) {
    currentPage = page;
    
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.page === page);
    });
    
    document.querySelectorAll('.page').forEach(p => {
        p.classList.toggle('active', p.id === `${page}Page`);
    });
    
    if (page === 'transactions') renderTransactions();
    if (page === 'analytics') renderAnalytics();
    if (page === 'budget') renderBudget();
    
    // Show interstitial ad occasionally when navigating
    if (Math.random() < 0.3) {
        setTimeout(() => showInterstitialAd(), 500);
    }
}

// ============= TRANSACTIONS =============
function openTransactionModal(transaction = null) {
    editingTransactionId = transaction?.id || null;
    document.getElementById('modalTitle').textContent = transaction ? 'Edit Transaction' : 'Add Transaction';
    
    if (transaction) {
        document.getElementById('txnAmount').value = transaction.amount;
        document.getElementById('txnCategory').value = transaction.category;
        document.getElementById('txnDate').value = transaction.date;
        document.getElementById('txnNote').value = transaction.note || '';
        toggleTransactionType(transaction.type);
    } else {
        document.getElementById('txnAmount').value = '';
        document.getElementById('txnCategory').value = categories[0];
        document.getElementById('txnDate').value = new Date().toISOString().split('T')[0];
        document.getElementById('txnNote').value = '';
        toggleTransactionType('expense');
    }
    
    populateCategories();
    document.getElementById('transactionModal').style.display = 'flex';
}

function toggleTransactionType(type) {
    const incomeBtn = document.getElementById('incomeType');
    const expenseBtn = document.getElementById('expenseType');
    
    if (type === 'income') {
        incomeBtn.classList.add('active');
        expenseBtn.classList.remove('active');
    } else {
        incomeBtn.classList.remove('active');
        expenseBtn.classList.add('active');
    }
}

function populateCategories() {
    const select = document.getElementById('txnCategory');
    select.innerHTML = '';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        select.appendChild(option);
    });
    
    // Also populate filter
    const filterSelect = document.getElementById('categoryFilter');
    if (filterSelect) {
        const currentValue = filterSelect.value;
        filterSelect.innerHTML = '<option value="">All Categories</option>';
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            filterSelect.appendChild(option);
        });
        filterSelect.value = currentValue;
    }
}

function saveTransaction() {
    const type = document.getElementById('incomeType').classList.contains('active') ? 'income' : 'expense';
    const amount = parseFloat(document.getElementById('txnAmount').value);
    const category = document.getElementById('txnCategory').value;
    const date = document.getElementById('txnDate').value;
    const note = document.getElementById('txnNote').value;
    
    if (!amount || amount <= 0) {
        showToast('Please enter a valid amount');
        return;
    }
    
    if (editingTransactionId) {
        const index = transactions.findIndex(t => t.id === editingTransactionId);
        if (index !== -1) {
            transactions[index] = { ...transactions[index], type, amount, category, date, note };
            showToast('Transaction updated!');
        }
    } else {
        const newTransaction = {
            id: Date.now(),
            type,
            amount,
            category,
            date,
            note
        };
        transactions.push(newTransaction);
        showToast('Transaction added!');
        
        // Show ad after adding transaction
        setTimeout(() => showInterstitialAd(), 500);
    }
    
    saveData();
    updateAllDisplays();
    document.getElementById('transactionModal').style.display = 'none';
    editingTransactionId = null;
}

function deleteTransaction(id) {
    if (confirm('Delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveData();
        updateAllDisplays();
        if (currentPage === 'transactions') renderTransactions();
        showToast('Transaction deleted');
        
        // Show ad after delete
        setTimeout(() => showInterstitialAd(), 300);
    }
}

function editTransaction(id) {
    const transaction = transactions.find(t => t.id === id);
    if (transaction) openTransactionModal(transaction);
}

function renderTransactions() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const categoryFilter = document.getElementById('categoryFilter')?.value || '';
    const monthFilter = document.getElementById('monthFilter')?.value || '';
    
    let filtered = [...transactions];
    
    if (searchTerm) {
        filtered = filtered.filter(t => 
            t.category.toLowerCase().includes(searchTerm) || 
            (t.note && t.note.toLowerCase().includes(searchTerm))
        );
    }
    
    if (categoryFilter) {
        filtered = filtered.filter(t => t.category === categoryFilter);
    }
    
    if (monthFilter) {
        filtered = filtered.filter(t => t.date.startsWith(monthFilter));
    }
    
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const container = document.getElementById('transactionsList');
    if (!container) return;
    
    if (filtered.length === 0) {
        container.innerHTML = '<div class="empty-state">No transactions found</div>';
        return;
    }
    
    container.innerHTML = filtered.map(txn => `
        <div class="transaction-item">
            <div class="transaction-info">
                <div class="transaction-category">
                    <i class="fas fa-${getCategoryIcon(txn.category)}"></i>
                </div>
                <div class="transaction-details">
                    <h4>${txn.category}</h4>
                    <small>${formatDate(txn.date)}</small>
                    ${txn.note ? `<small class="note">${txn.note.substring(0, 20)}</small>` : ''}
                </div>
            </div>
            <div class="transaction-amount ${txn.type}">
                ${formatCurrency(txn.amount)}
            </div>
            <div class="transaction-actions">
                <button onclick="editTransaction(${txn.id})" class="icon-btn-sm"><i class="fas fa-edit"></i></button>
                <button onclick="deleteTransaction(${txn.id})" class="icon-btn-sm"><i class="fas fa-trash"></i></button>
            </div>
        </div>
    `).join('');
    
    // Clear and add native ad
    const nativeContainer = document.getElementById('nativeAdContainer');
    if (nativeContainer) {
        nativeContainer.innerHTML = '';
        if (filtered.length > 3) {
            showNativeAd();
        }
    }
}

// ============= DASHBOARD =============
function updateDashboard() {
    const now = new Date();
    const currentMonth = getCurrentMonth();
    
    let totalIncome = 0;
    let totalExpense = 0;
    let monthlyIncome = 0;
    let monthlyExpense = 0;
    
    transactions.forEach(txn => {
        if (txn.type === 'income') {
            totalIncome += txn.amount;
            if (txn.date.startsWith(currentMonth)) monthlyIncome += txn.amount;
        } else {
            totalExpense += txn.amount;
            if (txn.date.startsWith(currentMonth)) monthlyExpense += txn.amount;
        }
    });
    
    const balance = totalIncome - totalExpense;
    const savings = monthlyIncome - monthlyExpense;
    
    document.getElementById('totalBalance').innerHTML = formatCurrency(balance);
    document.getElementById('totalIncome').innerHTML = formatCurrency(totalIncome);
    document.getElementById('totalExpense').innerHTML = formatCurrency(totalExpense);
    document.getElementById('totalSavings').innerHTML = formatCurrency(savings);
    
    // Recent transactions
    const recent = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    const recentContainer = document.getElementById('recentTransactions');
    if (recentContainer) {
        if (recent.length === 0) {
            recentContainer.innerHTML = '<div class="empty-state">No transactions yet</div>';
        } else {
            recentContainer.innerHTML = recent.map(txn => `
                <div class="transaction-item">
                    <div class="transaction-info">
                        <div class="transaction-category"><i class="fas fa-${getCategoryIcon(txn.category)}"></i></div>
                        <div class="transaction-details">
                            <h4>${txn.category}</h4>
                            <small>${formatDate(txn.date)}</small>
                        </div>
                    </div>
                    <div class="transaction-amount ${txn.type}">${formatCurrency(txn.amount)}</div>
                </div>
            `).join('');
        }
    }
}

// ============= ANALYTICS =============
function renderAnalytics() {
    // Total transactions count
    document.getElementById('totalTransactions').textContent = transactions.length;
    
    // Average daily spend
    const currentMonth = getCurrentMonth();
    const daysInMonth = new Date().getDate();
    const monthlyExpense = getMonthlyExpense(transactions);
    const avgDaily = daysInMonth > 0 ? monthlyExpense / daysInMonth : 0;
    document.getElementById('avgDailySpend').innerHTML = formatCurrency(avgDaily);
    
    // Expense by category
    const expenseByCategory = {};
    transactions.filter(t => t.type === 'expense').forEach(txn => {
        expenseByCategory[txn.category] = (expenseByCategory[txn.category] || 0) + txn.amount;
    });
    
    const pieCtx = document.getElementById('expensePieChart')?.getContext('2d');
    if (pieCtx) {
        // Destroy existing chart if any
        if (window.pieChart) window.pieChart.destroy();
        window.pieChart = new Chart(pieCtx, {
            type: 'pie',
            data: {
                labels: Object.keys(expenseByCategory).length ? Object.keys(expenseByCategory) : ['No Data'],
                datasets: [{
                    data: Object.keys(expenseByCategory).length ? Object.values(expenseByCategory) : [1],
                    backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec489a', '#06b6d4', '#84cc16']
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }
    
    // Monthly trend
    const monthlyData = {};
    transactions.forEach(txn => {
        const month = txn.date.slice(0, 7);
        if (!monthlyData[month]) monthlyData[month] = { income: 0, expense: 0 };
        if (txn.type === 'income') monthlyData[month].income += txn.amount;
        else monthlyData[month].expense += txn.amount;
    });
    
    const sortedMonths = Object.keys(monthlyData).sort();
    const barCtx = document.getElementById('monthlyBarChart')?.getContext('2d');
    if (barCtx) {
        if (window.barChart) window.barChart.destroy();
        window.barChart = new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: sortedMonths.length ? sortedMonths : ['No Data'],
                datasets: [
                    { label: 'Income', data: sortedMonths.length ? sortedMonths.map(m => monthlyData[m].income) : [0], backgroundColor: '#10b981' },
                    { label: 'Expense', data: sortedMonths.length ? sortedMonths.map(m => monthlyData[m].expense) : [0], backgroundColor: '#ef4444' }
                ]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: 'top' } }
            }
        });
    }
    
    // Smart insight
    let insight = '';
    if (monthlyExpense > monthlyBudget && monthlyBudget > 0) {
        insight = `⚠️ You've exceeded your monthly budget by ${formatCurrency(monthlyExpense - monthlyBudget)}. Consider reducing expenses.`;
    } else if (monthlyExpense > 0 && monthlyBudget > 0) {
        insight = `✅ You're within budget! You have ${formatCurrency(monthlyBudget - monthlyExpense)} left this month.`;
    } else if (Object.keys(expenseByCategory).length > 0) {
        const topCat = Object.entries(expenseByCategory).sort((a,b) => b[1] - a[1])[0];
        insight = `💡 Your top spending category is ${topCat[0]}. Try to reduce it by 10% this month!`;
    } else {
        insight = `📊 Add some transactions to get personalized insights!`;
    }
    document.getElementById('smartInsight').textContent = insight;
}

// ============= BUDGET =============
function renderBudget() {
    document.getElementById('monthlyBudget').value = monthlyBudget;
    updateBudgetDisplay();
    renderSavingsGoals();
}

function updateBudgetDisplay() {
    const monthlyExpense = getMonthlyExpense(transactions);
    const remaining = monthlyBudget - monthlyExpense;
    const percentage = monthlyBudget > 0 ? (monthlyExpense / monthlyBudget) * 100 : 0;
    
    const fill = document.getElementById('budgetProgressFill');
    if (fill) fill.style.width = `${Math.min(percentage, 100)}%`;
    
    const status = document.getElementById('budgetStatus');
    if (status) {
        if (remaining < 0) {
            status.innerHTML = `<span style="color: #ef4444">⚠️ Overspent by ${formatCurrency(Math.abs(remaining))}</span>`;
        } else {
            status.innerHTML = `Remaining: ${formatCurrency(remaining)}`;
        }
    }
}

function renderSavingsGoals() {
    const container = document.getElementById('savingsGoalsList');
    if (!container) return;
    
    if (savingsGoals.length === 0) {
        container.innerHTML = '<div class="empty-state">No savings goals yet. Add your first goal!</div>';
        return;
    }
    
    container.innerHTML = savingsGoals.map(goal => {
        const progress = (goal.saved || 0) / goal.target * 100;
        return `
            <div class="goal-card">
                <h4>${escapeHtml(goal.name)}</h4>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${Math.min(progress, 100)}%"></div>
                </div>
                <p>${formatCurrency(goal.saved || 0)} / ${formatCurrency(goal.target)} (${Math.round(progress)}%)</p>
                <button onclick="addToGoal(${goal.id})" class="small-btn">Add Savings</button>
                <button onclick="deleteGoal(${goal.id})" class="small-btn danger" style="margin-left:0.5rem;">Delete</button>
            </div>
        `;
    }).join('');
}

function openGoalModal() {
    document.getElementById('goalModal').style.display = 'flex';
}

function saveGoal() {
    const name = document.getElementById('goalName').value;
    const target = parseFloat(document.getElementById('goalTarget').value);
    
    if (!name || !target || target <= 0) {
        showToast('Please enter valid goal name and amount');
        return;
    }
    
    savingsGoals.push({ id: Date.now(), name, target, saved: 0 });
    saveData();
    renderSavingsGoals();
    document.getElementById('goalModal').style.display = 'none';
    document.getElementById('goalName').value = '';
    document.getElementById('goalTarget').value = '';
    showToast('Goal created!');
}

function addToGoal(goalId) {
    showRewardedAd(() => {
        const amount = parseFloat(prompt('Enter amount to add to savings:'));
        if (amount && amount > 0) {
            const goal = savingsGoals.find(g => g.id === goalId);
            if (goal) {
                goal.saved = (goal.saved || 0) + amount;
                saveData();
                renderSavingsGoals();
                showToast(`Added ${formatCurrency(amount)} to goal!`);
            }
        }
    });
}

function deleteGoal(goalId) {
    if (confirm('Delete this savings goal?')) {
        savingsGoals = savingsGoals.filter(g => g.id !== goalId);
        saveData();
        renderSavingsGoals();
        showToast('Goal deleted');
    }
}

function updateAllDisplays() {
    updateDashboard();
    if (currentPage === 'transactions') renderTransactions();
    if (currentPage === 'analytics') renderAnalytics();
    if (currentPage === 'budget') renderBudget();
}

// ============= DATA MANAGEMENT =============
function exportCSV() {
    if (transactions.length === 0) {
        showToast('No transactions to export');
        return;
    }
    
    const headers = ['Date', 'Type', 'Category', 'Amount', 'Note'];
    const rows = transactions.map(t => [t.date, t.type, t.category, t.amount, t.note || '']);
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moneywise_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Data exported!');
}

function backupData() {
    const data = { transactions, savingsGoals, monthlyBudget, categories };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moneywise_backup_${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup created!');
}

function restoreData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = e => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = event => {
            try {
                const data = JSON.parse(event.target.result);
                transactions = data.transactions || [];
                savingsGoals = data.savingsGoals || [];
                monthlyBudget = data.monthlyBudget || 0;
                categories = data.categories || categories;
                saveData();
                updateAllDisplays();
                showToast('Data restored successfully!');
            } catch (err) {
                showToast('Invalid backup file');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

function clearAllData() {
    if (confirm('⚠️ This will delete ALL your data. Are you sure?')) {
        transactions = [];
        savingsGoals = [];
        monthlyBudget = 0;
        saveData();
        updateAllDisplays();
        showToast('All data cleared');
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Export functions to global
window.navigateToPage = navigateToPage;
window.editTransaction = editTransaction;
window.deleteTransaction = deleteTransaction;
window.addToGoal = addToGoal;
window.deleteGoal = deleteGoal;