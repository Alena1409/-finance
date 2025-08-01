let data = [];
let participants = ['алексей', 'андрей', 'марк'];
let currentTab = 'service';
let currentParcelFilter = '';

// Функция: применить фильтр по посылке
function filterByParcel() {
    const input = document.getElementById('filterParcelInput');
    currentParcelFilter = input.value.trim().toLowerCase();
    updateDataTable(); // Перерисовываем таблицу с учётом фильтра
}

// Функция: сбросить фильтр
function clearFilter() {
    document.getElementById('filterParcelInput').value = '';
    currentParcelFilter = '';
    updateDataTable();
}

function switchTab(tab) {
    currentTab = tab;
    document.getElementById('serviceForm').style.display = tab === 'service' ? 'block' : 'none';
    document.getElementById('paymentForm').style.display = tab === 'payment' ? 'block' : 'none';
    document.getElementById('debtForm').style.display = tab === 'debt' ? 'block' : 'none';

    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = [...document.querySelectorAll('.tab-btn')].find(btn => {
        const btnText = btn.textContent.trim();
        return (tab === 'service' && btnText === 'Услуга') ||
            (tab === 'payment' && btnText === 'Приём ДС') ||
            (tab === 'debt' && btnText === 'Оплата долга');
    });
    if (activeBtn) activeBtn.classList.add('active');
}

function toggleContractorFields() {
    const checkbox = document.getElementById('hasContractorCheckbox');
    const fields = document.getElementById('contractorFields');
    fields.style.display = checkbox.checked ? 'block' : 'none';

    if (!checkbox.checked) {
        document.getElementById('contractorNameInput').value = '';
        document.getElementById('contractorAmountInput').value = '';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    updateParticipantSelects();
    // Пример данных
    data = [
        {
            type: 'payment',
            owner: 'алексей',
            receiver: 'алексей',
            amount: 100,
            parcelId: '1',
            description: 'Приём ДС'
        },
        {
            type: 'service',
            owner: 'алексей',
            worker: 'алексей',
            amount: 2,
            parcelId: '1',
            description: 'прием'
        },
        {
            type: 'service',
            owner: 'алексей',
            worker: 'алексей',
            amount: 10,
            contractor: 'деливо',
            contractorAmount: 10,
            parcelId: '1',
            description: 'межгород'
        },
        {
            type: 'service',
            owner: 'алексей',
            worker: 'марк',
            amount: 16,
            contractor: 'эмзар',
            contractorAmount: 16,
            parcelId: '1',
            description: 'трансгран'
        },
        {
            type: 'payment',
            owner: 'марк',
            receiver: 'алексей',
            amount: 100,
            parcelId: '2',
            description: 'Приём ДС'
        },
        {
            type: 'service',
            owner: 'марк',
            worker: 'алексей',
            amount: 2,
            parcelId: '2',
            description: 'прием'
        },
        {
            type: 'service',
            owner: 'марк',
            worker: 'алексей',
            amount: 10,
            contractor: 'деливо',
            contractorAmount: 10,
            parcelId: '2',
            description: 'межгород'
        },
        {
            type: 'service',
            owner: 'марк',
            worker: 'марк',
            amount: 16,
            contractor: 'эмзар',
            contractorAmount: 16,
            parcelId: '2',
            description: 'трансгран'
        }
    ]
    updateTables();
});

function updateParticipantSelects() {
    const selects = [
        '#ownerSelect', '#workerSelect',
        '#ownerPaymentSelect', '#receiverSelect',
        '#payerSelect', '#payeeSelect'
    ];
    const currentValues = {};
    selects.forEach(sel => {
        const el = document.querySelector(sel);
        if (el) {
            currentValues[sel] = el.value;
            el.innerHTML = `<option value="">${el.querySelector('option').textContent}</option>`;
        }
    });

    participants.forEach(p => {
        selects.forEach(sel => {
            const el = document.querySelector(sel);
            if (el) el.innerHTML += `<option value="${p}">${p}</option>`;
        });
    });

    Object.entries(currentValues).forEach(([sel, val]) => {
        if (val && document.querySelector(sel)) document.querySelector(sel).value = val;
    });
}

function addPerson() {
    const input = document.getElementById('newPersonInput');
    const newPerson = input.value.trim().toLowerCase();
    if (newPerson && !participants.includes(newPerson)) {
        participants.push(newPerson);
        updateParticipantSelects();
        input.value = '';
        updateTables();
    }
}

function addService() {
    const owner = document.getElementById('ownerSelect').value;
    const worker = document.getElementById('workerSelect').value;
    const amount = parseFloat(document.getElementById('amountInput').value);
    const parcelId = document.getElementById('parcelIdInput').value.trim() || null;
    const desc = document.getElementById('descInput').value.trim() || 'Услуга';

    const hasContractor = document.getElementById('hasContractorCheckbox').checked;
    const contractor = hasContractor ? document.getElementById('contractorNameInput').value.trim() : null;
    const contractorAmount = hasContractor ? parseFloat(document.getElementById('contractorAmountInput').value) || 0 : 0;

    if (!owner || !worker || amount <= 0) {
        alert("Заполните: владелец, исполнитель, сумма");
        return;
    }

    if (hasContractor && (!contractor || contractorAmount <= 0)) {
        alert("Заполните данные подрядчика");
        return;
    }

    const record = { type: 'service', owner, worker, amount, parcelId, description: desc };
    if (contractor) {
        record.contractor = contractor;
        record.contractorAmount = contractorAmount;
    }

    data.push(record);
    clearForm('service');
    updateTables();
}

function addPayment() {
    const owner = document.getElementById('ownerPaymentSelect').value;
    const receiver = document.getElementById('receiverSelect').value;
    const amount = parseFloat(document.getElementById('paymentAmountInput').value);
    const parcelId = document.getElementById('paymentParcelIdInput').value.trim() || null;
    const desc = document.getElementById('paymentDescInput').value.trim() || 'Приём ДС';

    if (!owner || !receiver || amount <= 0) {
        alert("Заполните: владелец, кто принял, сумма");
        return;
    }

    data.push({ type: 'payment', owner, receiver, amount, parcelId, description: desc });
    clearForm('payment');
    updateTables();
}

function addDebtPayment() {
    const from = document.getElementById('payerSelect').value;
    const to = document.getElementById('payeeSelect').value;
    const amount = parseFloat(document.getElementById('debtAmountInput').value);
    const parcelId = document.getElementById('debtParcelIdInput').value.trim() || null;
    const desc = document.getElementById('debtDescInput').value.trim() || 'Оплата долга';

    if (!from || !to || amount <= 0) {
        alert("Заполните: кто платит, кому, сумму");
        return;
    }

    data.push({ type: 'debt', from, to, amount, parcelId, description: desc });
    clearForm('debt');
    updateTables();
}

function clearForm(tab) {
    if (tab === 'service') {
        document.getElementById('ownerSelect').value = '';
        document.getElementById('workerSelect').value = '';
        document.getElementById('amountInput').value = '';
        document.getElementById('parcelIdInput').value = '';
        document.getElementById('descInput').value = '';
        document.getElementById('hasContractorCheckbox').checked = false;
        document.getElementById('contractorNameInput').value = '';
        document.getElementById('contractorAmountInput').value = '';
        toggleContractorFields();
    } else if (tab === 'payment') {
        document.getElementById('ownerPaymentSelect').value = '';
        document.getElementById('receiverSelect').value = '';
        document.getElementById('paymentAmountInput').value = '';
        document.getElementById('paymentParcelIdInput').value = '';
        document.getElementById('paymentDescInput').value = '';
    } else if (tab === 'debt') {
        document.getElementById('payerSelect').value = '';
        document.getElementById('payeeSelect').value = '';
        document.getElementById('debtAmountInput').value = '';
        document.getElementById('debtParcelIdInput').value = '';
        document.getElementById('debtDescInput').value = '';
    }
}

function removeRecord(index) {
    data.splice(index, 1);
    updateTables();
}

function updateDataTable() {
    const tbody = document.getElementById('dataTableBody');
    tbody.innerHTML = '';

    // Фильтруем данные
    const filteredData = currentParcelFilter
        ? data.filter(record => {
            const parcelId = record.parcelId || '';
            return parcelId.toLowerCase().includes(currentParcelFilter);
        })
        : data;

    filteredData.forEach((record, index) => {
        const row = tbody.insertRow();
        let from, to, desc = record.description || '–';

        if (record.type === 'service') {
            from = record.owner;
            to = record.worker;
        } else if (record.type === 'payment') {
            from = record.owner;
            to = record.receiver;
        } else {
            from = record.from;
            to = record.to;
        }

        const typeNames = {
            service: 'Услуга',
            payment: 'Приём ДС',
            debt: 'Оплата долга'
        };

        row.innerHTML = `
            <td>${typeNames[record.type]}</td>
            <td>${from}</td>
            <td>${to}</td>
            <td>${record.amount} ₽</td>
            <td>${record.contractor || '–'}</td>
            <td>${record.contractorAmount ? record.contractorAmount + ' ₽' : '–'}</td>
            <td>${record.parcelId || '–'}</td>
            <td>${desc}</td>
            <td><button class="btn btn-danger" onclick="removeRecord(${index})">🗑️</button></td>
        `;
    });

    // Если нет данных — показываем сообщение
    if (filteredData.length === 0) {
        const row = tbody.insertRow();
        row.innerHTML = `<td colspan="9" class="empty-state">Нет операций по посылке "${currentParcelFilter}"</td>`;
    }
}

function calculateBalances() {
    const balances = {};
    participants.forEach(p => {
        balances[p] = { shouldPay: 0, shouldReceive: 0, balance: 0 };
    });

    // Услуги: владелец должен заплатить исполнителю
    data
        .filter(r => r.type === 'service')
        .forEach(r => {
            if (r.owner !== r.worker) {
                balances[r.owner].shouldPay += r.amount;
                balances[r.worker].shouldReceive += r.amount;
            }
        });

    // Приём ДС: кто принял — должен передать владельцу
    data
        .filter(r => r.type === 'payment')
        .forEach(r => {
            if (r.receiver !== r.owner) {
                balances[r.receiver].shouldPay += r.amount;
                balances[r.owner].shouldReceive += r.amount;
            }
        });

    // Итоговый баланс
    Object.keys(balances).forEach(p => {
        balances[p].balance = balances[p].shouldReceive - balances[p].shouldPay;
    });

    // Оплата долгов: уменьшаем баланс
    data
        .filter(r => r.type === 'debt')
        .forEach(r => {
            balances[r.from].balance += r.amount;
            balances[r.to].balance -= r.amount;
        });

    return balances;
}

function updateBalanceTable() {
    const tbody = document.getElementById('balanceTableBody');
    tbody.innerHTML = '';
    const balances = calculateBalances();
    Object.keys(balances).forEach(person => {
        const b = balances[person];
        const cls = b.balance > 0 ? 'balance-positive' : b.balance < 0 ? 'balance-negative' : 'balance-zero';
        const row = tbody.insertRow();
        row.innerHTML = `
            <td><strong>${person}</strong></td>
            <td>${b.shouldPay.toFixed(2)} ₾</td>
            <td>${b.shouldReceive.toFixed(2)} ₾</td>
            <td class="${cls}">${b.balance > 0 ? '+' : ''}${b.balance.toFixed(2)} ₾</td>
        `;
    });
}

function updateTransfers() {
    const list = document.getElementById('transfersList');
    const balances = calculateBalances();
    const debtors = [], creditors = [];

    Object.keys(balances).forEach(p => {
        const b = balances[p].balance;
        if (b < 0) debtors.push({ name: p, amount: Math.abs(b) });
        else if (b > 0) creditors.push({ name: p, amount: b });
    });

    if (debtors.length === 0 && creditors.length === 0) {
        list.innerHTML = '<div class="empty-state">Все сбалансированы!</div>';
        return;
    }

    const transfers = [];
    let creditorIdx = 0;
    let creditorLeft = creditors.length > 0 ? creditors[0].amount : 0;

    debtors.forEach(debtor => {
        let debtLeft = debtor.amount;
        while (debtLeft > 0 && creditorIdx < creditors.length) {
            const amt = Math.min(debtLeft, creditorLeft);
            transfers.push({ from: debtor.name, to: creditors[creditorIdx].name, amount: amt });
            debtLeft -= amt;
            creditorLeft -= amt;
            if (creditorLeft === 0) {
                creditorIdx++;
                creditorLeft = creditorIdx < creditors.length ? creditors[creditorIdx].amount : 0;
            }
        }
    });

    list.innerHTML = transfers.length === 0
        ? '<div class="empty-state">Нет долгов</div>'
        : transfers.map(t => `
            <div class="transfer-item">
                <div><strong>${t.from}</strong></div>
                <div class="transfer-arrow">→</div>
                <div><strong>${t.to}</strong></div>
                <div style="color: #FF9800; font-weight: bold; font-size: 1.2em;">${t.amount.toFixed(2)} ₾</div>
            </div>
        `).join('');
}

// Заработок за услуги (где участник исполнитель, но не владелец)
function calculateServiceEarnings() {
    const earnings = {};
    participants.forEach(p => earnings[p] = { count: 0, total: 0 });

    data
        .filter(r => r.type === 'service' && r.owner !== r.worker)
        .forEach(r => {
            earnings[r.worker].count += 1;
            earnings[r.worker].total += r.amount;
        });

    return earnings;
}

function updateServiceEarningsTable() {
    const tbody = document.getElementById('serviceEarningsBody');
    tbody.innerHTML = '';
    const earnings = calculateServiceEarnings();

    Object.keys(earnings).forEach(p => {
        const e = earnings[p];
        if (e.total > 0) {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td><strong>${p}</strong></td>
                <td>${e.count}</td>
                <td class="balance-positive">${e.total.toFixed(2)} ₾</td>
            `;
        }
    });

    if (tbody.innerHTML === '') {
        const row = tbody.insertRow();
        row.innerHTML = `<td colspan="3" class="empty-state">Нет выполненных услуг</td>`;
    }
}

// Чистый заработок по накладным
function calculateNetEarnings() {
    const earnings = {};
    participants.forEach(p => {
        earnings[p] = { revenue: 0, serviceExpenses: 0, contractorExpenses: 0, net: 0 };
    });

    // 1. Выручка: все "Приём ДС", где участник — владелец
    data
        .filter(r => r.type === 'payment')
        .forEach(r => {
            earnings[r.owner].revenue += r.amount;
        });

    // 2. Расходы на услуги: услуги, где он — владелец, но не исполнитель
    data
        .filter(r => r.type === 'service' && r.owner !== r.worker)
        .forEach(r => {
            earnings[r.owner].serviceExpenses += r.amount;
        });

    // 3. Расходы на подрядчиков: услуги с подрядчиками, где он — исполнитель
    data
        .filter(r => r.type === 'service' && r.contractor && r.contractorAmount)
        .forEach(r => {
            earnings[r.worker].contractorExpenses += r.contractorAmount;
        });

    // 4. Чистый результат
    Object.keys(earnings).forEach(p => {
        earnings[p].net = earnings[p].revenue - earnings[p].serviceExpenses - earnings[p].contractorExpenses;
    });

    return earnings;
}

function updateNetEarningsTable() {
    const tbody = document.getElementById('netEarningsBody');
    tbody.innerHTML = '';
    const earnings = calculateNetEarnings();

    Object.keys(earnings).forEach(p => {
        const e = earnings[p];
        if (e.revenue > 0 || e.serviceExpenses > 0 || e.contractorExpenses > 0) {
            const row = tbody.insertRow();
            const netClass = e.net > 0 ? 'balance-positive' : e.net < 0 ? 'balance-negative' : 'balance-zero';
            row.innerHTML = `
                <td><strong>${p}</strong></td>
                <td class="balance-positive">${e.revenue.toFixed(2)} ₾</td>
                <td class="balance-negative">${e.serviceExpenses.toFixed(2)} ₾</td>
                <td class="balance-negative">${e.contractorExpenses.toFixed(2)} ₾</td>
                <td class="${netClass}"><strong>${e.net.toFixed(2)} ₾</strong></td>
            `;
        }
    });

    if (tbody.innerHTML === '') {
        const row = tbody.insertRow();
        row.innerHTML = `<td colspan="5" class="empty-state">Нет данных</td>`;
    }
}

// Окончательный доход
function updateFinalIncomeTable() {
    const tbody = document.getElementById('finalIncomeBody');
    tbody.innerHTML = '';
    const netEarnings = calculateNetEarnings();
    const serviceEarnings = calculateServiceEarnings();

    Object.keys(netEarnings).forEach(p => {
        const netE = netEarnings[p];
        const serviceE = serviceEarnings[p];
        const finalIncome = netE.net + serviceE.total;

        if (netE.revenue > 0 || netE.serviceExpenses > 0 || netE.contractorExpenses > 0 || serviceE.total > 0) {
            const row = tbody.insertRow();
            const finalClass = finalIncome > 0 ? 'balance-positive' : finalIncome < 0 ? 'balance-negative' : 'balance-zero';
            row.innerHTML = `
                <td><strong>${p}</strong></td>
                <td class="${netE.net > 0 ? 'balance-positive' : netE.net < 0 ? 'balance-negative' : 'balance-zero'}">${netE.net.toFixed(2)} ₾</td>
                <td class="balance-positive">${serviceE.total.toFixed(2)} ₾</td>
                <td class="${finalClass}"><strong>${finalIncome.toFixed(2)} ₾</strong></td>
            `;
        }
    });

    if (tbody.innerHTML === '') {
        const row = tbody.insertRow();
        row.innerHTML = `<td colspan="4" class="empty-state">Нет данных</td>`;
    }
}

function updateSummaryCards() {
    const balances = calculateBalances();
    const totalOps = data.length;
    const totalAmt = data.reduce((sum, r) => sum + r.amount, 0);
    document.getElementById('participantCount').textContent = Object.keys(balances).length;
    document.getElementById('totalOperations').textContent = totalOps;
    document.getElementById('totalAmount').textContent = totalAmt.toFixed(2) + '  ₾';
}

function updateTables() {
    updateDataTable();
    updateBalanceTable();
    updateTransfers();
    updateSummaryCards();
    updateNetEarningsTable();
    updateServiceEarningsTable();
    updateFinalIncomeTable();
}

// Enter key handlers
document.getElementById('amountInput').addEventListener('keypress', e => e.key === 'Enter' && addService());
document.getElementById('paymentAmountInput').addEventListener('keypress', e => e.key === 'Enter' && addPayment());
document.getElementById('debtAmountInput').addEventListener('keypress', e => e.key === 'Enter' && addDebtPayment());
document.getElementById('newPersonInput').addEventListener('keypress', e => e.key === 'Enter' && addPerson());