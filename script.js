'use strict';

/* 1. Shared data: arrays store membership plan details and month labels. */
const membershipPlans = [
    { id: 'basic', name: 'Basic', price: 25, benefit: '24/7 gym access' },
    { id: 'premium', name: 'Premium', price: 40, benefit: 'Gym access and group classes' },
    { id: 'student', name: 'Student', price: 20, benefit: 'Gym access with student verification' }
];
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function findPlan(planId) {
    for (let i = 0; i < membershipPlans.length; i++) {
        if (membershipPlans[i].id === planId) {
            return membershipPlans[i];
        }
    }
    return null;
}

/* 2. Form validation: every bad field gets its own visible error message. */
function setupRegistration() {
    const form = document.getElementById('registration-form');
    if (!form) return;

    const ageInput = document.getElementById('member-age');
    const planSelect = document.getElementById('member-plan');
    const guardianArea = document.getElementById('guardian-area');
    const guardianCheckbox = document.getElementById('guardian-confirm');
    const status = document.getElementById('form-message');

    const fields = [
        ['member-name', 'name-error'],
        ['member-email', 'email-error'],
        ['member-phone', 'phone-error'],
        ['member-age', 'age-error'],
        ['member-birthday', 'birthday-error'],
        ['member-plan', 'plan-error'],
        ['member-goal', 'goal-error'],
        ['member-time', 'time-error'],
        ['home-location', 'location-error'],
        ['member-terms', 'terms-error'],
        ['guardian-confirm', 'guardian-error']
    ];

    function clearErrors() {
        fields.forEach(function (pair) {
            const input = document.getElementById(pair[0]);
            const message = document.getElementById(pair[1]);
            input.classList.remove('invalid');
            input.removeAttribute('aria-invalid');
            message.textContent = '';
        });
        status.textContent = '';
        status.className = 'status-message';
    }

    // This function has parameters and returns false when a field is invalid.
    function showError(fieldId, messageId, message) {
        const input = document.getElementById(fieldId);
        const output = document.getElementById(messageId);
        input.classList.add('invalid');
        input.setAttribute('aria-invalid', 'true');
        output.textContent = message;
        return false;
    }

    function updateGuardianNotice() {
        const age = Number(ageInput.value.trim());
        const isMinor = ageInput.value.trim() !== '' &&
            Number.isInteger(age) && age >= 15 && age <= 17;
        guardianArea.hidden = !isMinor;
        if (!isMinor) guardianCheckbox.checked = false;
    }

    function planDetails() {
        const output = document.getElementById('plan-details');
        const plan = findPlan(planSelect.value);
        if (!plan) {
            output.textContent = 'Choose a plan to view its benefits.';
            return;
        }
        // switch selects a different message for the chosen membership.
        switch (plan.id) {
            case 'basic':
                output.textContent = 'Basic: $25/month, 24-hour gym access.';
                break;
            case 'premium':
                output.textContent = 'Premium: $40/month, gym access and group classes.';
                break;
            case 'student':
                output.textContent = 'Student: $20/month, student verification is required.';
                break;
            default:
                output.textContent = plan.benefit;
        }
    }

    function ageFromBirthday(birthdayText) {
        const birthday = parseLocalDate(birthdayText);
        if (!birthday) return null;
        const now = new Date();
        let age = now.getFullYear() - birthday.getFullYear();
        const birthdayPassed = (now.getMonth() > birthday.getMonth()) ||
            (now.getMonth() === birthday.getMonth() && now.getDate() >= birthday.getDate());
        if (!birthdayPassed) age--;
        return age;
    }

    function validateForm() {
        clearErrors();
        let valid = true;
        const name = document.getElementById('member-name').value.trim();
        const email = document.getElementById('member-email').value.trim();
        const phone = document.getElementById('member-phone').value.trim();
        const ageText = ageInput.value.trim();
        const birthdayText = document.getElementById('member-birthday').value;
        const goal = document.getElementById('member-goal').value;
        const time = document.getElementById('member-time').value;
        const location = document.getElementById('home-location').value;
        const terms = document.getElementById('member-terms').checked;

        // Basic name and contact checks.
        if (name.length < 2 || !/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(name)) {
            valid = showError('member-name', 'name-error', 'Please enter your full name (at least 2 characters).');
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            valid = showError('member-email', 'email-error', 'Enter an email address like name@example.com.');
        }
        const phoneDigits = phone.replace(/\D/g, '');
        if (phoneDigits.length !== 10) {
            valid = showError('member-phone', 'phone-error', 'Enter a 10-digit phone number.');
        }

        // Check minimum age, minor policy, and unrealistic ages.
        const age = Number(ageText);
        if (ageText === '' || !/^\d+$/.test(ageText) || !Number.isInteger(age)) {
            valid = showError('member-age', 'age-error', 'Age must be a whole number.');
        } else if (age < 15) {
            valid = showError('member-age', 'age-error', 'You must be at least 15 to join.');
        } else if (age > 110) {
            valid = showError('member-age', 'age-error', 'That age is hard to believe! Are you older than the gym itself?');
        } else if (age >= 15 && age <= 17 && !guardianCheckbox.checked) {
            valid = showError('guardian-confirm', 'guardian-error', 'An adult or guardian must accompany members under 18.');
        }

        // Birthday is checked separately and compared with the stated age.
        const parsedBirthday = parseLocalDate(birthdayText);
        if (!parsedBirthday || parsedBirthday > new Date()) {
            valid = showError('member-birthday', 'birthday-error', 'Please select a valid birthday in the past.');
        } else if (ageText !== '' && /^\d+$/.test(ageText) && age <= 110 && age >= 15 && ageFromBirthday(birthdayText) !== age) {
            valid = showError('member-birthday', 'birthday-error', 'Your birthday must match the age you entered.');
        }

        if (!findPlan(planSelect.value)) valid = showError('member-plan', 'plan-error', 'Choose a membership plan.');
        if (!goal) valid = showError('member-goal', 'goal-error', 'Choose a fitness goal.');
        if (!time) valid = showError('member-time', 'time-error', 'Choose your preferred workout time.');
        if (!location) valid = showError('home-location', 'location-error', 'Choose a proposed location.');
        if (!terms) valid = showError('member-terms', 'terms-error', 'You must agree to the example membership policies.');
        return valid;
    }

    ageInput.addEventListener('input', updateGuardianNotice);
    planSelect.addEventListener('change', planDetails);
    form.addEventListener('submit', function (event) {
        event.preventDefault();  // Prevent form submission when there are errors.
        updateGuardianNotice();
        if (!validateForm()) {
            status.textContent = 'Please fix the highlighted fields and try again.';
            status.className = 'status-message error';
            return;
        }
        const plan = findPlan(planSelect.value);
        status.textContent = 'Welcome to Monday\'s Fitness! Your demo registration for the ' +
            plan.name + ' plan passed the checks. No information was sent or saved.';
        status.className = 'status-message success';
    });
    form.addEventListener('reset', function () {
        // A reset event occurs before input values are cleared; restore the display manually.
        guardianArea.hidden = true;
        document.getElementById('plan-details').textContent = 'Choose a plan to view its benefits.';
        clearErrors();
    });
}

/* 3. Date helpers used by the tracker to compare visits reliably. */
function localDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
}

function parseLocalDate(text) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text || '')) return null;
    const parts = text.split('-').map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return localDateString(date) === text ? date : null;
}

function shiftDays(date, numberOfDays) {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    result.setDate(result.getDate() + numberOfDays);
    return result;
}

function mondayOfWeek(date) {
    const day = date.getDay();
    return shiftDays(date, -((day + 6) % 7));
}

/* 4. Each visit date is stored in an array and saved locally on this browser. */
function setupTracker() {
    const addButton = document.getElementById('add-visit');
    if (!addButton) return;

    const storageKey = 'mondaysFitnessVisits_v1';
    const visitInput = document.getElementById('visit-date');
    const status = document.getElementById('tracker-message');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    visitInput.value = localDateString(today);
    visitInput.max = localDateString(today);

    let visitDates = []; // Second primary data array: actual recorded attendance.
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if (Array.isArray(saved)) {
            visitDates = saved.filter(function (item) {
                const date = parseLocalDate(item);
                return date !== null && date <= today;
            }).slice(0, 5000);
        }
    } catch (error) {
        visitDates = [];
    }

    function saveVisits() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(visitDates));
        } catch (error) {
            showStatus('Your browser could not save the dates, but they still work on this page.', true);
        }
    }

    function showStatus(message, isError) {
        status.textContent = message;
        status.className = isError ? 'status-message error' : 'status-message success';
    }

    // Loops through the visits and counts those in a date range (inclusive).
    function countVisits(fromDate, toDate) {
        let count = 0;
        const start = localDateString(fromDate);
        const end = localDateString(toDate);
        for (let i = 0; i < visitDates.length; i++) {
            if (visitDates[i] >= start && visitDates[i] <= end) count++;
        }
        return count;
    }

    function monthStart(date) { return new Date(date.getFullYear(), date.getMonth(), 1); }
    function monthEnd(date) { return new Date(date.getFullYear(), date.getMonth() + 1, 0); }

    // Returns the highest and lowest counts, with readable date labels.
    function findHighLow(periods) {
        if (periods.length === 0) return { high: '—', low: '—' };
        let high = periods[0];
        let low = periods[0];
        for (let i = 1; i < periods.length; i++) {
            if (periods[i].count > high.count) high = periods[i];
            if (periods[i].count < low.count) low = periods[i];
        }
        return { high: high.label + ' (' + high.count + ')',
                 low: low.label + ' (' + low.count + ')' };
    }

    function updateStats() {
        const weekStart = mondayOfWeek(today);
        const yearStart = new Date(today.getFullYear(), 0, 1);
        const fourYearStart = new Date(today.getFullYear() - 3, 0, 1);

        document.getElementById('weekly-count').textContent = countVisits(weekStart, today);
        document.getElementById('monthly-count').textContent = countVisits(monthStart(today), today);
        document.getElementById('yearly-count').textContent = countVisits(yearStart, today);
        document.getElementById('four-year-count').textContent = countVisits(fourYearStart, today);

        const thisWeek = countVisits(weekStart, today);
        const motivation = document.getElementById('motivation-message');
        if (visitDates.length === 0) motivation.textContent = 'Record a gym visit to get started!';
        else if (thisWeek === 0) motivation.textContent = 'You have not recorded a visit this week. Keep Monday in mind!';
        else if (thisWeek < 3) motivation.textContent = 'Good start! Keep showing up this week.';
        else motivation.textContent = 'Great job! You have had an active week.';

        // Create a simple chart for the last six calendar months.
        const chart = document.getElementById('monthly-chart');
        chart.replaceChildren();
        const chartMonths = [];
        for (let offset = 5; offset >= 0; offset--) {
            const date = new Date(today.getFullYear(), today.getMonth() - offset, 1);
            const end = monthEnd(date) > today ? today : monthEnd(date);
            chartMonths.push({ date: date, label: monthNames[date.getMonth()] + ' ' + String(date.getFullYear()).slice(2),
                               count: countVisits(date, end) });
        }
        const maximum = Math.max(1, ...chartMonths.map(function (item) { return item.count; }));
        chartMonths.forEach(function (item) {
            const column = document.createElement('div');
            column.className = 'bar-column';
            const total = document.createElement('span');
            total.className = 'bar-count';
            total.textContent = item.count;
            const bar = document.createElement('div');
            bar.className = 'bar';
            bar.style.height = Math.max(4, Math.round(item.count / maximum * 115)) + 'px';
            const label = document.createElement('span');
            label.className = 'bar-label';
            label.textContent = item.label;
            column.append(total, bar, label);
            chart.appendChild(column);
        });
        chart.setAttribute('aria-label', 'Gym visits: ' + chartMonths.map(function (item) {
            return item.label + ' ' + item.count;
        }).join(', '));

        // Compare the past eight Monday-Sunday weeks.
        const weeks = [];
        for (let offset = 7; offset >= 0; offset--) {
            const start = shiftDays(weekStart, -7 * offset);
            const end = shiftDays(start, 6);
            weeks.push({ label: (start.getMonth() + 1) + '/' + start.getDate(),
                         count: countVisits(start, end > today ? today : end) });
        }
        // Compare twelve months and the four current/prior calendar years.
        const months = [];
        for (let offset = 11; offset >= 0; offset--) {
            const date = new Date(today.getFullYear(), today.getMonth() - offset, 1);
            const end = monthEnd(date);
            months.push({ label: monthNames[date.getMonth()] + ' ' + date.getFullYear(),
                          count: countVisits(date, end > today ? today : end) });
        }
        const years = [];
        for (let year = today.getFullYear() - 3; year <= today.getFullYear(); year++) {
            years.push({ label: String(year),
                         count: countVisits(new Date(year, 0, 1), year === today.getFullYear() ? today : new Date(year, 11, 31)) });
        }
        const weekly = findHighLow(weeks);
        const monthly = findHighLow(months);
        const yearly = findHighLow(years);
        document.getElementById('best-week').textContent = weekly.high;
        document.getElementById('worst-week').textContent = weekly.low;
        document.getElementById('best-month').textContent = monthly.high;
        document.getElementById('worst-month').textContent = monthly.low;
        document.getElementById('best-year').textContent = yearly.high;
        document.getElementById('worst-year').textContent = yearly.low;

        // Create visible recent-visit list items using safe textContent.
        const list = document.getElementById('recent-visits');
        list.replaceChildren();
        const recent = visitDates.slice().sort().reverse().slice(0, 12);
        if (recent.length === 0) {
            const entry = document.createElement('li');
            entry.textContent = 'No visits have been recorded yet.';
            list.appendChild(entry);
        } else {
            recent.forEach(function (text) {
                const entry = document.createElement('li');
                const date = parseLocalDate(text);
                entry.textContent = date.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
                list.appendChild(entry);
            });
        }
    }

    addButton.addEventListener('click', function () {
        const date = parseLocalDate(visitInput.value);
        if (!date || date > today) {
            showStatus('Choose a real date that is not in the future.', true);
            return;
        }
        if (visitDates.length >= 5000) {
            showStatus('This demo has reached its 5,000-visit limit.', true);
            return;
        }
        visitDates.push(localDateString(date));
        saveVisits();
        updateStats();
        showStatus('Visit recorded for ' + visitInput.value + '.', false);
    });

    document.getElementById('remove-visit').addEventListener('click', function () {
        if (visitDates.length === 0) {
            showStatus('There are no visits to remove.', true);
            return;
        }
        const removed = visitDates.pop();
        saveVisits();
        updateStats();
        showStatus('Removed the last recorded visit (' + removed + ').', false);
    });

    document.getElementById('clear-visits').addEventListener('click', function () {
        if (visitDates.length === 0) {
            showStatus('Your visit list is already empty.', true);
            return;
        }
        if (!window.confirm('Delete all saved gym visits from this browser?')) return;
        visitDates = [];
        saveVisits();
        updateStats();
        showStatus('All visits were deleted from this browser.', false);
    });

    document.getElementById('load-samples').addEventListener('click', function () {
        // Example visits make it easier to demonstrate the chart and statistics.
        const exampleDaysAgo = [0, 1, 3, 5, 8, 12, 15, 20, 26, 32, 39, 42, 47,
                                53, 60, 68, 72, 80, 90, 105, 122, 145, 171,
                                210, 260, 330, 390, 420, 460, 510, 750, 910];
        for (let i = 0; i < exampleDaysAgo.length; i++) {
            visitDates.push(localDateString(shiftDays(today, -exampleDaysAgo[i])));
        }
        saveVisits();
        updateStats();
        showStatus('Example visits added for your classroom demo.', false);
    });

    updateStats();
}

/* 5. Run only the features that exist on the current page. */
setupRegistration();
setupTracker();
