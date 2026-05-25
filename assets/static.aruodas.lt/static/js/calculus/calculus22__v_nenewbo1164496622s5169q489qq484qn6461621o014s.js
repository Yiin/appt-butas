var bankLogic = {
    luminorRate: 0,//0.05,
    firstRows: 12,
    lastRows: 12,
    coef: 0,
    monthlyPayment: 0,
    paymentXirr: [],
    totalAmountSum: 0,
    interestRate: 0,
    payments: 0,
    loanAmount: 0,
    bankSettings: {
        contract_fee:0,
        dynamic_contract_fee:0.005,
        hypothec_fee_percentage:0,
        hypothec_fee_static:8.60,
        insurance_fee:0,
        maintenance_fee_static:1.30,
        min_down_payment:15,
        minimum_contract_fee:100,
        property_valution_fee:0,
    },
    XIRR: function(values, guess) {
        if (!guess) {
            guess = 0.1;
        }

        var x1 = 0.0;
        var x2 = guess;
        var f1 = this.XNPV(x1, values);
        var f2 = this.XNPV(x2, values);
        var i;
        for (i = 0; i < 100; i++) {
            if ((f1 * f2) < 0.0) {
                break;
            }
            if (Math.abs(f1) < Math.abs(f2)) {
                x1 += 1.6 * (x1 - x2);
                f1 = this.XNPV(x1, values);
            }
            else {
                x2 += 1.6 * (x2 - x1);
                f2 = this.XNPV(x2, values);
            }
        }
        if ((f1 * f2) > 0.0) {
            return null;
        }
        var f = this.XNPV(x1, values);
        var rtb;
        var dx;
        if (f < 0.0) {
            rtb = x1;
            dx = x2 - x1;
        }
        else {
            rtb = x2;
            dx = x1 - x2;
        }
        for (i = 0; i < 100; i++) {
            dx *= 0.5;
            var x_mid = rtb + dx;
            var f_mid = this.XNPV(x_mid, values);
            if (f_mid <= 0.0) {
                rtb = x_mid;
            }
            if ((Math.abs(f_mid) < 1.0e-6) || (Math.abs(dx) < 1.0e-6)) {
                return x_mid;
            }
        }
        return null;
    },
    XNPV: function(rate, values) {
        var xnpv = 0.0;
        var firstDate = new Date(values[0].Date);
        for (var key in values) {
            if (values.hasOwnProperty(key)) {
                var tmp = values[key];
                var value = tmp.Flow;
                var date = new Date(tmp.Date);
                xnpv += value / Math.pow(1 + rate, this.daysBetween(firstDate, date) / 365);
            }
        }
        return xnpv;
    },
    getDateString: function(date) {
        var dd = date.getDate();
        var mm = date.getMonth() + 1;
        var yyyy = date.getFullYear();
        if (dd < 10) {
            dd = '0' + dd;
        }
        if (mm < 10) {
            mm = '0' + mm;
        }
        return yyyy + '-' + mm + '-' + dd;
    },
    daysBetween: function(date1, date2) {
        var oneDay = 24 * 60 * 60 * 1000;
        return Math.round(Math.abs((date1.getTime() - date2.getTime()) / oneDay));
    },
    mortgageLoanCalcAnnuity: function() {
        this.coef = this.interestRate * Math.pow((1 + this.interestRate), this.payments) / (Math.pow(this.interestRate + 1, this.payments) - 1);
        this.monthlyPayment = this.loanAmount * this.coef;
        if (this.monthlyPayment < 0) {
            this.monthlyPayment = 0;
        }
    },
    mortgageLoanDrawTableAnnuity: function() {
        var sumLeft = this.loanAmount;
        var date = new Date();
        for (var index = 1; index <= this.payments; index++) {

            var interestAmount = sumLeft * this.interestRate;
            var creditReturn = this.monthlyPayment - interestAmount;

            sumLeft = sumLeft - creditReturn;
            this.mortgageLoanXirrAndTotal(date, this.monthlyPayment);
        }
    },
    mortgageLoanXirrAndTotal: function(date, installment) {
        date.setMonth(date.getMonth() + 1);
        var dateString = this.getDateString(date);
        this.totalAmountSum += installment;
        this.paymentXirr.push({Date: dateString, Flow: installment});
    },
    getBendrasMetinisProcentas: function(dealAmount, downPayment, totalAmountCostInAll, loanTerm, interest) {
        this.interestRate = interest;
        this.payments = loanTerm * 12;
        this.loanAmount = dealAmount - downPayment;

        var date = new Date();
        var dateString = this.getDateString(date);
        this.paymentXirr.push({Date: dateString, Flow: -dealAmount});
        this.paymentXirr.push({Date: dateString, Flow: parseInt(downPayment)});

        this.mortgageLoanCalcAnnuity();
        this.mortgageLoanDrawTableAnnuity();

        var fees = totalAmountCostInAll - this.totalAmountSum;
        var feesForPayment = fees / this.payments;

        for (var iter = 2; iter < this.paymentXirr.length; ++iter) {
            this.paymentXirr[iter]['Flow'] = this.paymentXirr[iter]['Flow'] + feesForPayment;
        }

        return this.XIRR(this.paymentXirr) * 100;
    },
    getNumbers: function(price, firstPayment, years) {
        this.coef = 0;
        this.monthlyPayment = 0;
        this.paymentXirr = [];
        this.totalAmountSum = 0;
        this.interestRate = 0;
        this.payments = 0;
        this.loanAmount = 0;

        var interestRateMonth = this.luminorRate / 12;
        var loanAmount = price - firstPayment;
        var termMonths = years * 12;
        var monthPayment = loanAmount
            * interestRateMonth
            * Math.pow((1 + interestRateMonth), termMonths)
            / (Math.pow((1 + interestRateMonth), termMonths) -1)
        ;

        var interestResult = termMonths * monthPayment - loanAmount;

        var sutartiesMokestis = loanAmount * this.bankSettings.dynamic_contract_fee;
        if (sutartiesMokestis < this.bankSettings.minimum_contract_fee) {
            sutartiesMokestis = this.bankSettings.minimum_contract_fee;
        }

        var visoBankoMokestis = this.bankSettings.maintenance_fee_static * years * 12;

        var hipotekosMokestis = this.bankSettings.hypothec_fee_static;

        var totalAmountOwed = interestResult + loanAmount + hipotekosMokestis + visoBankoMokestis + sutartiesMokestis;

        var totalInterestPercent = this.getBendrasMetinisProcentas(price, firstPayment, totalAmountOwed, years, interestRateMonth);

        // month payment
        return {
            loanAmount: loanAmount,
            interestResult: interestResult,
            monthPayment: monthPayment,
            totalInterestPercent: totalInterestPercent,
            totalAmountOwed: totalAmountOwed,
            bankSettings: this.bankSettings,
            luminorRate: this.luminorRate,
            sutartiesMokestis: sutartiesMokestis,
        };
    }
};
function initLuminor22Calculator(rate) {
    var minAmount = 10000;
    var maxAmount = 5000000;

    var minYear = 1;
    var maxYear = 30;

    var minPercent = 15;
    var maxPercent = 100;

    var actionBtn = document.querySelector('.luminor-action-btn');
    var monthlyResultEl = document.querySelector('.luminor-result-monthly');
    var interestResultEl = document.querySelector('.luminor-result-interest');
    var totalResultEl = document.querySelector('.luminor-result-total');

    var amountEl = document.querySelector('.luminor-price');
    var yearEl = document.querySelector('.luminor-year');
    var percentEl = document.querySelector('.luminor-percent');
    var firstPaymentEl = document.querySelector('.luminor-firstpayment');
    //var euroEls = document.querySelectorAll('.luminor-content .euro');
    var resultEls = document.querySelectorAll('.luminor-content .inforesult span');

    if (
        actionBtn === null
        || monthlyResultEl === null
        || interestResultEl === null
        || totalResultEl === null
        || amountEl === null
        || yearEl === null
        || percentEl === null
        || firstPaymentEl === null
    ) {
        console.log('Luminor calculator elements not found');
    }

    document.querySelectorAll('.priceWrapper,.yearWrapper,.percentWrapper,.firstPaymentWrapper').forEach(function(el) {
        el.addEventListener('click', function() {
            var input = el.querySelector('input');
            if (input) {
                //focus and go to the end of focus
                input.focus();
                var tmpStr = input.value;
                input.value = '';
                input.value = tmpStr;
            }
        });
    });

    bankLogic.luminorRate = rate;

    function updateResult()
    {
        var price = amountEl.value;
        var years = yearEl.value;
        var firstPayment = firstPaymentEl.value;

        let loanNumbers = bankLogic.getNumbers(price, firstPayment, years);

        //loan amout
        totalResultEl.textContent = loanNumbers.loanAmount;

        //loan interest
        interestResultEl.textContent = Math.round(loanNumbers.interestResult);

        // month payment
        let monthPayment = Math.round(loanNumbers.monthPayment);
        monthlyResultEl.textContent = monthPayment;

        for (let i=0;i<resultEls.length;i++) {
            resultEls[i].classList.remove('notvisible');
        }
    }

    function clearResults() {
        for (var i=0;i<resultEls.length;i++) {
            resultEls[i].classList.add('notvisible');
        }
    }

    function fNum(num) {
        return new Intl.NumberFormat("lt-LT").format(num);
    }

    function initExampleLoan(rate) {
        let exampleLoanElem = document.getElementById('luminorExampleLoan');
        if (!exampleLoanElem) {
            return;
        }

        bankLogic.luminorRate = rate;

        let elampleText = exampleLoanElem.innerHTML;

        let loanNumbers = bankLogic.getNumbers(100000, 20000, 25);
        elampleText = elampleText.replace('{loan}', fNum(80000));
        elampleText = elampleText.replace('{interest_rate}', fNum(loanNumbers.luminorRate * 100));
        elampleText = elampleText.replace('{contract}', fNum(loanNumbers.sutartiesMokestis));
        elampleText = elampleText.replace('{payment}', fNum(Math.round(loanNumbers.monthPayment)));
        elampleText = elampleText.replace('{total_amount}', fNum(Math.round(loanNumbers.totalAmountOwed)));
        elampleText = elampleText.replace('{total_amount_rate}', fNum(Math.round((loanNumbers.totalInterestPercent + Number.EPSILON) * 100) / 100));
        elampleText = elampleText.replace('{term}', 25);
        elampleText = elampleText.replace('{commision_fee}', fNum(loanNumbers.bankSettings.maintenance_fee_static));
        elampleText = elampleText.replace('{hipoteka}', fNum(loanNumbers.bankSettings.hypothec_fee_static));
        exampleLoanElem.innerHTML = elampleText;
    }

    amountEl.addEventListener('change', function(event) {
        var value = amountEl.value;
        value = value.replace(/[^\d]/g, '');

        value = parseInt(value);
        if (value < minAmount || isNaN(value)) {
            value = minAmount;
        }

        if (value > maxAmount) {
            value = maxAmount;
        }

        amountEl.value = value;

        var firstPaymentValue = firstPaymentEl.value;
        firstPaymentValue = parseInt(firstPaymentValue);
        var percent = percentEl.value;
        percent = parseInt(percent);
        firstPaymentValue = Math.round(percent * value / 100);
        firstPaymentEl.value = firstPaymentValue;

        updateResult();
    });

    amountEl.addEventListener('keyup', function(event) {
        var value = amountEl.value;
        value = value.replace(/[^\d]/g, '');
        amountEl.value = value;


        value = parseInt(value);
        if (value < minAmount || isNaN(value) || value > maxAmount) {
            clearResults();
            return;
        }

        amountEl.value = value;

        var firstPaymentValue = firstPaymentEl.value;
        firstPaymentValue = parseInt(firstPaymentValue);
        var percent = percentEl.value;
        percent = parseInt(percent);
        firstPaymentValue = Math.round(percent * value / 100);
        firstPaymentEl.value = firstPaymentValue;

        updateResult();
    });

    yearEl.addEventListener('change', function(event) {
        var value = yearEl.value;
        value = value.replace(/[^\d]/g, '');

        value = parseInt(value);
        if (value < minYear || isNaN(value)) {
            value = minYear;
        }

        if (value > maxYear) {
            value = maxYear;
        }

        yearEl.value = value;

        updateResult();
    });

    yearEl.addEventListener('keyup', function(event) {
        var value = yearEl.value;
        value = value.replace(/[^\d]/g, '');
        yearEl.value = value;

        value = parseInt(value);
        if (value < minYear || isNaN(value) || value > maxYear) {
            clearResults();
            return;
        }

        yearEl.value = value;
        updateResult();
    });

    percentEl.addEventListener('change', function(event) {
        var value = percentEl.value;
        value = value.replace(/[^\d]/g, '');

        value = parseInt(value);
        if (value < minPercent || isNaN(value)) {
            value = minPercent;
        }

        if (value > maxPercent) {
            value = maxPercent;
        }

        percentEl.value = value;

        var amountValue = parseInt(amountEl.value);

        var firstPaymentValue = firstPaymentEl.value;
        firstPaymentValue = parseInt(firstPaymentValue);
        firstPaymentValue = Math.round(value * amountValue / 100);
        firstPaymentEl.value = firstPaymentValue;

        updateResult();
    });

    percentEl.addEventListener('keyup', function(event) {
        var value = percentEl.value;
        value = value.replace(/[^\d]/g, '');
        percentEl.value = value;

        value = parseInt(value);
        if (isNaN(value) || value < minPercent || value > maxPercent) {
            clearResults();
            return;
        }

        percentEl.value = value;
        var amountValue = parseInt(amountEl.value);

        var firstPaymentValue = firstPaymentEl.value;
        firstPaymentValue = parseInt(firstPaymentValue);
        firstPaymentValue = Math.round(value * amountValue / 100);
        firstPaymentEl.value = firstPaymentValue;

        updateResult();
    });

    firstPaymentEl.addEventListener('change', function(event) {
        var value = firstPaymentEl.value;
        value = value.replace(/[^\d]/g, '');
        value = parseInt(value);

        var maxFirstPayment = parseInt(amountEl.value)
        var minFirstPayment = Math.round(0.15 * maxFirstPayment);
        if (value < minFirstPayment || isNaN(value)) {
            value = minFirstPayment;
        }

        if (value > maxFirstPayment) {
            value = maxFirstPayment;
        }


        firstPaymentEl.value = value;
        percentEl.value = Math.round(100 * value/maxFirstPayment);

        updateResult();
    });

    firstPaymentEl.addEventListener('keyup', function(event) {
        var value = firstPaymentEl.value;
        value = value.replace(/[^\d]/g, '');
        firstPaymentEl.value = value;
        value = parseInt(value);
        var maxFirstPayment = parseInt(amountEl.value)
        var minFirstPayment = Math.round(0.15 * maxFirstPayment);
        if (value < minFirstPayment || isNaN(value) || value > maxFirstPayment) {
            clearResults();
            return;
        }

        firstPaymentEl.value = value;
        percentEl.value = Math.round(100 * value/maxFirstPayment);

        updateResult();
    });

    updateResult();

    initExampleLoan(rate);
}
