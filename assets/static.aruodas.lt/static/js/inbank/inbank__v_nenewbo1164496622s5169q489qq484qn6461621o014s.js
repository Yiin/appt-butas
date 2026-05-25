function initInbankCalculator(selector, inbankParams, actionDomain, calcKey) {
    var container = document.querySelector(selector);
    var amountInputEl = container.querySelector('.inbank-amount');
    var monthsInputEl = container.querySelector('.inbank-months');
    var monthlyInputEl = container.querySelector('.inbank-monthlyPayment');
    var monthlyInputElHidden = container.querySelector('.inbank-monthlyPaymentHidden');
    var amountInputSelect = container.querySelector('.inbank-amount-select');
    var monthsInputSelect = container.querySelector('.inbank-months-select');

    var amountClickArea = container.querySelector('.amount-container .clickArea');
    var monthsClickArea = container.querySelector('.months-container .clickArea');
    var amountInputContainer = container.querySelector('.amount-container .input-container');
    var monthsInputContainer = container.querySelector('.months-container .input-container');
    var loanButton = container.querySelector('.actionButton');

    /** math min */
    const minMonths = Math.min(...Object.values(inbankParams.monthValues));
    const minAmount = Math.min(...Object.values(inbankParams.amountValues));
    const maxMonths = Math.max(...Object.values(inbankParams.monthValues));
    const maxAmount = Math.max(...Object.values(inbankParams.amountValues));

    updateMonthly();

    amountInputEl.addEventListener('focus', function() {
        this.parentElement.classList.add('div-focused');
    });

    amountInputSelect.addEventListener('focus', function() {
        this.parentElement.classList.add('div-focused');
    });

    amountInputEl.addEventListener('blur', function() {
        this.parentElement.classList.remove('div-focused');
    });

    amountInputSelect.addEventListener('blur', function() {
        this.parentElement.classList.remove('div-focused');
    });

    monthsInputEl.addEventListener('focus', function() {
        this.parentElement.classList.add('div-focused');
    });

    monthsInputSelect.addEventListener('focus', function() {
        this.parentElement.classList.add('div-focused');
    });

    monthsInputSelect.addEventListener('blur', function() {
        this.parentElement.classList.remove('div-focused');
    });

    amountInputEl.addEventListener('change', function(e) {
        amountInputEl.value = parseInt(amountInputEl.value);
        if (isNaN(amountInputEl.value)) {
            amountInputEl.value = minAmount;
        }

        if (amountInputEl.value < minAmount) {
            amountInputEl.value = minAmount;
        }

        if (amountInputEl.value > maxAmount) {
            amountInputEl.value = maxAmount;
        }

        amountInputSelect.value = amountInputEl.value;
        updateMonthly();
    });

    monthsInputEl.addEventListener('change', function(e) {
        monthsInputEl.value = parseInt(monthsInputEl.value);
        if (isNaN(amountInputEl.value)) {
            amountInputEl.value = minAmount;
        }

        if (monthsInputEl.value < minMonths) {
            monthsInputEl.value = minMonths;
        }

        if (monthsInputEl.value > maxMonths) {
            monthsInputEl.value = maxMonths;
        }

        monthsInputSelect.value = monthsInputEl.value;
        updateMonthly();
    });

    monthsInputEl.addEventListener('keyup', function(e) {
        removeNonNumeric(monthsInputEl);
        if (monthsInputEl.value.length > 3) {
            monthsInputEl.value = monthsInputEl.value.slice(0, 3);
        }

    });
    amountInputEl.addEventListener('keyup', function(e) {
        removeNonNumeric(amountInputEl);
        if (amountInputEl.value.length > 6) {
            amountInputEl.value = amountInputEl.value.slice(0, 6);
        }
    });

    /** select inputs on focus */
    monthsInputEl.addEventListener('focus', function(e) {
        monthsInputEl.select();
    });

    amountInputEl.addEventListener('focus', function(e) {
        amountInputEl.select();
    });

    amountInputSelect.addEventListener('change', function(e) {
        amountInputEl.value = amountInputSelect.value;
        updateMonthly();
    });

    monthsInputSelect.addEventListener('change', function(e) {
        monthsInputEl.value = monthsInputSelect.value;
        updateMonthly();
    });

    function removeNonNumeric(inputEl) {
        inputEl.value = inputEl.value.replace(/\D/g, '');
    }

    function updateMonthly() {
        var amount = amountInputEl.value;
        var months = monthsInputEl.value;
        var chosenValues = null;

        Object.entries(inbankParams.ranges_v2).forEach(([minAmount, rangeData]) => {
            if (parseInt(amount) >= parseInt(minAmount) &&
                (chosenValues === null || parseInt(minAmount) > parseInt(chosenValues.minAmount))) {
                if (rangeData.terms && typeof rangeData.terms === 'object') {
                    Object.entries(rangeData.terms).forEach(([termKey, term]) => {
                        if (parseInt(months) >= term.termFrom && parseInt(months) <= term.termTo) {
                            chosenValues = {
                                minAmount: minAmount,
                                interestRate: term.interestRate,
                                contractFee: term.contractFee,
                                monthlyFee: term.monthlyFee
                            };
                        }
                    });
                }
            }
        });

        if (!chosenValues) {
            const firstRange = Object.entries(inbankParams.ranges_v2)[0];
            if (firstRange && firstRange[1].terms) {
                const firstTermKey = Object.keys(firstRange[1].terms)[0];
                if (firstTermKey) {
                    const firstTerm = firstRange[1].terms[firstTermKey];
                    chosenValues = {
                        interestRate: firstTerm.interestRate,
                        contractFee: firstTerm.contractFee,
                        monthlyFee: firstTerm.monthlyFee
                    };
                }
            }
        }

        if (chosenValues) {
            var interest = chosenValues.interestRate;
            var contractFee = chosenValues.contractFee;
            var monthlyFee = chosenValues.monthlyFee;

            var monthly = calculateInbankMonthly(amount, months, interest, contractFee, monthlyFee);
            monthlyInputEl.value = monthly.toFixed(0) + ' € / mėn.';
            monthlyInputElHidden.value = monthly.toFixed(0);
            updateLoanUrl();
        }
    }

    function calculateInbankMonthly(amount, term, interest, contractFee, monthlyFee) {
        amount = parseFloat(amount);
        term = parseFloat(term);

        const cf = parseFloat(contractFee / 100);
        let i = parseFloat(interest / 100);
        let mf = parseFloat(monthlyFee);
        mf = (amount * mf / 100 );

        return ((amount + amount * cf * (1 - i / 12)) * i / 12) / (1 - Math.pow((1 + (i / 12)), -term)) + mf;
    }

    function updateLoanUrl() {

        loanButton.setAttribute(
            'href',
                 'https://www.aruodas.lt/inbank-redirect/?amount=' + amountInputEl.value
                + '&term=' + monthsInputEl.value
                + '&uniqueId=' + inbankParams.uniqueId
                + '&productId=' + inbankParams.productCode
        );
    }
}
