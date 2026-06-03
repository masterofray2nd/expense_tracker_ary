/**
 * ========================================================
 * Ary FinExp — main.js
 * Personal Finance & Expense Tracker App
 * Copyright @ Aryanto corp
 * ========================================================
 */

// ============================================
// STATE MANAGEMENT
// ============================================
let transactions = [];
let editMode = false;
let editingId = null;

// ============================================
// DOM ELEMENTS
// ============================================
const transactionForm = document.getElementById('transactionForm');
const incomeList = document.getElementById('incomeList');
const expenseList = document.getElementById('expenseList');
const searchForm = document.getElementById('searchTransactionForm');
const searchInput = document.getElementById('searchTransactionFormTitleInput');

// Dashboard elements
const balanceEl = document.querySelector('.tracker-summary__balance-amount');
const incomeTotalEl = document.querySelector('.tracker-summary__stat-amount--income');
const expenseTotalEl = document.querySelector('.tracker-summary__stat-amount--expense');

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Generate unique ID
function generateId() {
    return +new Date();
}

// Format currency to IDR
function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID').format(amount);
}

// Format date to Indonesian locale
function formatDate(dateString) {
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

// ============================================
// LOCAL STORAGE FUNCTIONS
// ============================================

function saveToLocalStorage() {
    localStorage.setItem('aryFinExp_transactions', JSON.stringify(transactions));
}

function loadFromLocalStorage() {
    const stored = localStorage.getItem('aryFinExp_transactions');
    if (stored) {
        transactions = JSON.parse(stored);
    }
}

// ============================================
// DASHBOARD UPDATE
// ============================================

function updateDashboard() {
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = totalIncome - totalExpense;
    
    balanceEl.textContent = `Rp ${formatCurrency(balance)}`;
    incomeTotalEl.textContent = `Rp ${formatCurrency(totalIncome)}`;
    expenseTotalEl.textContent = `Rp ${formatCurrency(totalExpense)}`;
}

// ============================================
// TRANSACTION ITEM CREATION (DOM MANIPULATION)
// ============================================

function createTransactionItem(transaction) {
    // Create main container
    const itemDiv = document.createElement('div');
    itemDiv.setAttribute('data-testid', 'transactionItem');
    itemDiv.classList.add('tracker-transaction-item');
    
    // Create icon
    const iconDiv = document.createElement('div');
    iconDiv.classList.add('tracker-transaction-item__icon');
    iconDiv.classList.add(transaction.type === 'income' 
        ? 'tracker-transaction-item__icon--income' 
        : 'tracker-transaction-item__icon--expense');
    iconDiv.textContent = transaction.type === 'income' ? '+' : '-';
    
    // Create detail container
    const detailDiv = document.createElement('div');
    detailDiv.classList.add('tracker-transaction-item__detail');
    
    // Title
    const titleEl = document.createElement('h3');
    titleEl.setAttribute('data-testid', 'transactionItemTitle');
    titleEl.classList.add('tracker-transaction-item__title');
    titleEl.textContent = transaction.title;
    
    // Amount
    const amountEl = document.createElement('p');
    amountEl.setAttribute('data-testid', 'transactionItemAmount');
    amountEl.classList.add('tracker-transaction-item__date');
    amountEl.textContent = `Nominal: Rp${formatCurrency(transaction.amount)}`;
    
    // Date
    const dateEl = document.createElement('p');
    dateEl.setAttribute('data-testid', 'transactionItemDate');
    dateEl.classList.add('tracker-transaction-item__date');
    dateEl.textContent = `Tanggal: ${formatDate(transaction.date)}`;
    
    // Type
    const typeEl = document.createElement('p');
    typeEl.setAttribute('data-testid', 'transactionItemType');
    typeEl.classList.add('tracker-transaction-item__date');
    typeEl.textContent = `Tipe: ${transaction.type === 'income' ? 'Uang Masuk' : 'Uang Keluar'}`;
    
    // Right side container
    const rightDiv = document.createElement('div');
    rightDiv.classList.add('tracker-transaction-item__right');
    
    // Amount display
    const amountDisplayEl = document.createElement('p');
    amountDisplayEl.classList.add('tracker-transaction-item__amount');
    amountDisplayEl.classList.add(transaction.type === 'income'
        ? 'tracker-transaction-item__amount--income'
        : 'tracker-transaction-item__amount--expense');
    amountDisplayEl.textContent = `${transaction.type === 'income' ? '+' : '-'} Rp${formatCurrency(transaction.amount)}`;
    
    // Actions container
    const actionsDiv = document.createElement('div');
    actionsDiv.classList.add('tracker-transaction-item__actions');
    
    // Edit Button
    const editBtn = document.createElement('button');
    editBtn.setAttribute('data-testid', 'transactionItemEditButton');
    editBtn.classList.add('tracker-transaction-item__btn');
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => handleEdit(transaction.id));
    
    // Edit Type Button
    const editTypeBtn = document.createElement('button');
    editTypeBtn.setAttribute('data-testid', 'transactionItemEditTypeButton');
    editTypeBtn.classList.add('tracker-transaction-item__btn');
    editTypeBtn.textContent = 'Ubah Tipe';
    editTypeBtn.addEventListener('click', () => handleToggleType(transaction.id));
    
    // Delete Button
    const deleteBtn = document.createElement('button');
    deleteBtn.setAttribute('data-testid', 'transactionItemDeleteButton');
    deleteBtn.classList.add('tracker-transaction-item__btn');
    deleteBtn.textContent = 'Hapus';
    deleteBtn.addEventListener('click', () => handleDelete(transaction.id));
    
    // Assemble the structure
    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(editTypeBtn);
    actionsDiv.appendChild(deleteBtn);
    
    rightDiv.appendChild(amountDisplayEl);
    rightDiv.appendChild(actionsDiv);
    
    detailDiv.appendChild(titleEl);
    detailDiv.appendChild(amountEl);
    detailDiv.appendChild(dateEl);
    detailDiv.appendChild(typeEl);
    
    itemDiv.appendChild(iconDiv);
    itemDiv.appendChild(detailDiv);
    itemDiv.appendChild(rightDiv);
    
    return itemDiv;
}

// ============================================
// RENDER FUNCTIONS
// ============================================

function renderTransactions(filterText = '') {
    // Clear both lists
    incomeList.innerHTML = '';
    expenseList.innerHTML = '';
    
    // Filter transactions based on search text
    let filteredTransactions = transactions;
    if (filterText.trim() !== '') {
        const searchTerm = filterText.toLowerCase();
        filteredTransactions = transactions.filter(t => 
            t.title.toLowerCase().includes(searchTerm)
        );
    }
    
    // Render each transaction to appropriate list
    filteredTransactions.forEach(transaction => {
        const itemElement = createTransactionItem(transaction);
        if (transaction.type === 'income') {
            incomeList.appendChild(itemElement);
        } else {
            expenseList.appendChild(itemElement);
        }
    });
    
    // Update dashboard
    updateDashboard();
}

// ============================================
// EVENT HANDLERS
// ============================================

function handleSubmit(e) {
    e.preventDefault();
    
    const titleInput = document.getElementById('transactionFormTitleInput');
    const amountInput = document.getElementById('transactionFormAmountInput');
    const dateInput = document.getElementById('transactionFormDateInput');
    const typeSelect = document.getElementById('transactionFormTypeSelect');
    
    const title = titleInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const date = dateInput.value;
    const type = typeSelect.value;
    
    // Validation
    if (!title || title === '') {
        alert('Judul transaksi tidak boleh kosong!');
        return;
    }
    
    if (isNaN(amount) || amount < 1) {
        alert('Nominal harus lebih dari 0!');
        return;
    }
    
    if (editMode && editingId !== null) {
        // Update existing transaction
        const index = transactions.findIndex(t => t.id === editingId);
        if (index !== -1) {
            transactions[index] = {
                id: editingId,
                title,
                amount,
                date,
                type
            };
        }
        editMode = false;
        editingId = null;
        transactionForm.querySelector('[data-testid="transactionFormSubmitButton"]').textContent = 'Simpan';
    } else {
        // Add new transaction
        const newTransaction = {
            id: generateId(),
            title,
            amount,
            date,
            type
        };
        transactions.push(newTransaction);
    }
    
    // Save and render
    saveToLocalStorage();
    document.dispatchEvent(new Event('transaction:updated'));
    
    // Reset form
    transactionForm.reset();
}

function handleDelete(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveToLocalStorage();
    document.dispatchEvent(new Event('transaction:updated'));
}

function handleToggleType(id) {
    const index = transactions.findIndex(t => t.id === id);
    if (index !== -1) {
        transactions[index].type = transactions[index].type === 'income' ? 'expense' : 'income';
        saveToLocalStorage();
        document.dispatchEvent(new Event('transaction:updated'));
    }
}

function handleEdit(id) {
    const transaction = transactions.find(t => t.id === id);
    if (transaction) {
        // Fill form with transaction data
        document.getElementById('transactionFormTitleInput').value = transaction.title;
        document.getElementById('transactionFormAmountInput').value = transaction.amount;
        document.getElementById('transactionFormDateInput').value = transaction.date;
        document.getElementById('transactionFormTypeSelect').value = transaction.type;
        
        // Set edit mode
        editMode = true;
        editingId = id;
        transactionForm.querySelector('[data-testid="transactionFormSubmitButton"]').textContent = 'Perbarui';
        
        // Scroll to form
        transactionForm.scrollIntoView({ behavior: 'smooth' });
    }
}

function handleSearch(e) {
    e.preventDefault();
    const searchText = searchInput.value;
    renderTransactions(searchText);
}

function handleSearchInput(e) {
    const searchText = e.target.value;
    renderTransactions(searchText);
}

// ============================================
// CUSTOM EVENT LISTENER
// ============================================

document.addEventListener('transaction:updated', () => {
    renderTransactions(searchInput.value);
});

// ============================================
// FORM SUBMIT WITH EDIT SUPPORT
// ============================================

transactionForm.addEventListener('submit', handleSubmit);

// ============================================
// SEARCH FUNCTIONALITY
// ============================================

searchForm.addEventListener('submit', handleSearch);
searchInput.addEventListener('input', handleSearchInput);

// Note: Edit button handler is now attached directly in createTransactionItem()

// ============================================
// INITIALIZATION
// ============================================

function init() {
    // Load data from localStorage
    loadFromLocalStorage();
    
    // Initial render
    renderTransactions();
    
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('transactionFormDateInput').value = today;
}

// Start the app
init();