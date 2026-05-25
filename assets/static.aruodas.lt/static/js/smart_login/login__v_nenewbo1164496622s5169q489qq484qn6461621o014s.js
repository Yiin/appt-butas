var registerRecaptchaNeeded = false;
var loginRecaptchaNeeded = false;
function initLoginEvents() {
    let lookupPrivateForm = document.getElementById('popup-v3__lookup-private__form');
    let lookupBrokerForm = document.getElementById('popup-v3__lookup-broker__form');
    if (lookupPrivateForm) {
        lookupEmail(lookupPrivateForm);
    }
    if (lookupBrokerForm) {
        lookupEmail(lookupBrokerForm);
    }

    let registrationAgreement = document.getElementById('agreeRegister');
    if (registrationAgreement) {
        registrationAgreement.addEventListener('change', function() {
            let registerButton = document.getElementById('registerButton');
            if (registerButton) {
                if (this.checked) {
                    registerButton.removeAttribute('disabled');
                } else {
                    registerButton.setAttribute('disabled', 'disabled');
                }
            }
        });
    }

    let registerForm = document.getElementById('popup-v3__register__form');
    if (registerForm) {
        if (!registerForm._hasEvent) {
            registerForm.addEventListener("submit", async (e) => {
                e.preventDefault();

                if (registerRecaptchaNeeded) {
                    grecaptcha.execute("6LeVaHcUAAAAAH692kwoHZKXd6wbJff4-XTHbs63", { action: "submit" })
                        .then(function () {
                            submitRegistration();
                        });
                } else {
                    submitRegistration();
                }
            });
            registerForm._hasEvent = true;
        }
    }

    async function submitRegistration() {
        let submitButton = registerForm.querySelector('button[type="submit"]');
        submitButton.setAttribute('disabled', 'disabled');
        const formData = new FormData(registerForm);
        const response = await fetch(registerForm.action, {
            method: registerForm.method,
            body: formData,
            headers: {
                "X-Requested-With": "XMLHttpRequest",
            },
        });

        if (!response.ok) throw new Error(`Server error: ${response.status}`);

        const data = await response.json();
        if (data.status === false) {
            if (data.errors.password) {
                addLoginError('registerPassword', data.errors.password);
            }
            submitButton.removeAttribute('disabled');
        } else {
            if (data.confirmation.status) {
                changePopupV3View('confirm');
                submitButton.removeAttribute('disabled');

                loadAndInitPopupScripts(data);

                document.getElementById('confirmationAccountEmail').innerHTML = data.email;
                document.getElementById('confirmationEmail').value = data.email;
            }
            if (data.confirmation.errors) {
                addLoginError('registerPassword', data.confirmation.errors);
            }
        }
    }

    let loginForm = document.getElementById('popup-v3__login__form');
    if (loginForm) {
        if (!loginForm._hasEvent) {
            loginForm.addEventListener("submit", async (e) => {
                e.preventDefault();

                if (loginRecaptchaNeeded) {
                    grecaptcha.execute("6LeVaHcUAAAAAH692kwoHZKXd6wbJff4-XTHbs63", { action: "submit" })
                        .then(function () {
                            submitLogin();
                        });
                } else {
                    submitLogin();
                }
            });
            loginForm._hasEvent = true;
        }
    }

    async function submitLogin() {
        let submitButton = loginForm.querySelector('button[type="submit"]');
        submitButton.setAttribute('disabled', 'disabled');
        const formData = new FormData(loginForm);
        const response = await fetch(loginForm.action, {
            method: loginForm.method,
            body: formData,
            headers: {
                "X-Requested-With": "XMLHttpRequest",
            },
        });

        if (!response.ok) throw new Error(`Server error: ${response.status}`);

        const data = await response.json();

        loadAndInitPopupScripts(data);

        if (data.status === false) {
            if (data.smartReject) {
                addLoginError('emailBroker', data.message);
            } else {
                addLoginError('loginPassword', data.message);
            }
        } else {
            if (data.allowedLogins) {
                document.querySelector('.popup-v3__options.multiple-logins').innerHTML = data.loginAccountsHtml;
                changePopupV3View('multiple-logins');
            } else if (data.redirect) {
                handlePopupV3Redirect(data.redirect);
            }
        }
        submitButton.removeAttribute('disabled');
    }

    let changeForm = document.getElementById('popup-v3__change__form');
    if (changeForm) {
        if (!changeForm._hasEvent) {
            changeForm.addEventListener("submit", (e) => {
                e.preventDefault();
                let submitButton = changeForm.querySelector('button[type="submit"]');
                submitButton.setAttribute('disabled', 'disabled');

                const formData = new FormData(changeForm);
                // try {
                fetch(changeForm.action, {
                    method: changeForm.method,
                    body: formData,
                    headers: {
                        "X-Requested-With": "XMLHttpRequest",
                    },
                })
                    .then(res => res.json())
                    .then(data => {
                        if (data.status === false) {
                            addLoginError('changePassword', data.message);
                        } else {
                            handlePopupV3Redirect(data.redirect);
                        }
                        submitButton.removeAttribute('disabled');
                    });
            });
            changeForm._hasEvent = true;
        }
    }

    let loginRemindButton = document.getElementById('loginRemindButton');
    if (loginRemindButton) {
        if (!loginRemindButton._hasEvent) {
            loginRemindButton.addEventListener('click', async function () {
                if (loginRemindButton.hasAttribute('disabled')) {
                    return;
                }

                loginRemindButton.setAttribute('disabled', 'disabled');
                const response = await fetch('/prisijungti/remind/', {
                    method: "POST",
                    body:
                        new URLSearchParams(
                            {
                                email: document.getElementById('loginEmail').value,
                            }
                        ),
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                });
                if (!response.ok) throw new Error(`Server error: ${response.status}`);

                const data = await response.json();

                if (data.status === false) {
                    addLoginError('loginPassword', data.message);
                } else {
                    if (data.status === 'reset') {
                        if (data.confirmation.errors) {
                            addLoginError('loginPassword', data.confirmation.errors);
                        } else {
                            changePopupV3View('confirm');
                            loadAndInitPopupScripts(data);
                            document.getElementById('confirmationAccountEmail').innerHTML = data.email;
                            document.getElementById('confirmationEmail').value = data.email;
                        }
                    } else if (data.status === 'merge') {
                        changePopupV3View('multiple-remind');
                        document.getElementById('loginRemindMultipleEmail').innerHTML = data.email;
                    }
                }

                loginRemindButton.removeAttribute('disabled');
            });
            loginRemindButton._hasEvent = true;
        }
    }

    let loginInputs = document.querySelectorAll('.popup-v3__input');
    for (let i = 0; i < loginInputs.length; i++) {
        loginInputs[i].addEventListener('focus', function () {
            removeLoginError(this.getAttribute('data-error'));
        });
    }

    const showPassButtons = document.querySelectorAll('.popup-v3__input__icon.password_show');
    for (let i = 0; i < showPassButtons.length; i++) {
        showPassButtons[i].addEventListener('click', function () {
            let passowrdInput = this.parentElement.querySelector('input');
            if (passowrdInput.type === 'password') {
                passowrdInput.type = 'text';
                this.classList.add('pass-hide');
            } else {
                passowrdInput.type = 'password';
                this.classList.remove('pass-hide');
            }
        });
    }
}

function loginBrokerView() {
    const observer = new MutationObserver((mutations, obs) => {
        let buttons = document.getElementById('dokobit-identity-container').querySelectorAll('.d-methods-list__method');

        if (buttons.length > 0) {
            buttons.forEach(btn => {
                // Prevent duplicate listeners
                if (!btn.dataset.listenerAdded) {
                    btn.addEventListener('click', () => {
                        let hideContainer = document.querySelector('.popup-v3__broker__hideable');
                        if (hideContainer) {
                            hideContainer.classList.add('hide');
                        }
                    });
                    btn.dataset.listenerAdded = 'true';
                }
            });

            smartLoginBackButtonsEvents();

            // obs.disconnect();
        }
    });

    function smartLoginBackButtonsEvents() {
        let backButtons = document.querySelectorAll('.dokobit-main__back--link');
        if (backButtons.length > 0) {
            backButtons.forEach(btn => {
                if (!btn.dataset.listenerAdded) {
                    btn.addEventListener('click', () => {
                        let hideContainer = document.querySelector('.popup-v3__broker__hideable');
                        if (hideContainer) {
                            hideContainer.classList.remove('hide');
                        }
                        let smartErrorDiv = document.querySelector('.popup-v3__input__error.smart-login');
                        if (smartErrorDiv) {
                            smartErrorDiv.classList.add('hide');
                            smartErrorDiv.innerHTML = '';
                        }
                    });
                    btn.dataset.listenerAdded = 'true';
                }
            });
        }
    }

    observer.observe(document.getElementById('dokobit-identity-container'), {
        childList: true,
        subtree: true
    });

    loginSmart();
}

function lookupEmail(lookupForm) {
    if (!lookupForm._hasEvent) {
        lookupForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const formData = new FormData(lookupForm);
            const response = await fetch(lookupForm.action, {
                method: lookupForm.method,
                body: formData,
                headers: {
                    "X-Requested-With": "XMLHttpRequest",
                },
            });

            if (!response.ok) throw new Error(`Server error: ${response.status}`);

            const data = await response.json();
            if (data.status === false) {
                let errorField = lookupForm.querySelector('input[name="email"]');
                addLoginError(errorField.getAttribute('data-error'), data.message);
            } else {
                if (data.scripts) {
                    loadAndInitPopupScripts(data);
                }

                if (data.found === true) {
                    changePopupV3View('login');
                    document.getElementById('loginAccountEmail').innerHTML = data.email;
                    document.getElementById('loginEmail').value = data.email;
                    document.getElementById('loginPassword').focus();
                } else if (data.found === 'confirm') {
                    changePopupV3View('confirm');
                    document.getElementById('confirmationEmail').innerHTML = data.email;
                } else {
                    changePopupV3View('register');
                    document.getElementById('registerAccountEmail').innerHTML = data.email;
                    document.getElementById('registerEmail').value = data.email;
                    document.getElementById('registerPassword').focus();
                    // initPasswordStrength('registerPassword');
                }
            }
        });
        lookupForm.querySelector('.popup-v3__submit').removeAttribute('disabled');
        lookupForm._hasEvent = true;
    }
}

function remindSuccess(hash, email) {
    changePopupV3View('change-password');
    document.getElementById('changeHash').value = hash;
    document.getElementById('changeAccountEmail').innerHTML = email;
    initPasswordStrength('changePassword');
}

function addLoginError(input, message) {
    let inputWrapper = document.querySelector('.popup-v3__inputs__wrapper.' + input);
    let inputError = inputWrapper.querySelector('.popup-v3__input__error');
    inputWrapper.classList.add('error');
    inputError.classList.remove('hide');
    inputError.innerHTML = message;
}

function removeLoginError(input) {
    let inputWrapper = document.querySelector('.popup-v3__inputs__wrapper.' + input);
    let inputError = inputWrapper.querySelector('.popup-v3__input__error');
    inputWrapper.classList.remove('error');
    inputError.classList.add('hide');
    inputError.innerHTML = '';

    let inputInfo = inputWrapper.querySelector('.popup-v3__input__info');
    if (inputInfo) {
        inputInfo.innerHTML = '';
    }
}

function closePopupAndRemoveConfirmation(params, event) {
    if (event.target.className === 'popup-v3__close') {
        fetch('/confirmation-code/remove/', {
            method: "POST",
            credentials: "include",
            body: new URLSearchParams({hash: params.hash}),
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "Cache-Control": "no-cache"
            },
        });
    }
}

if (location.hash === '#open-login-popup') {
    window.addEventListener("load", (event) => {
        const currentUrl = new URL(window.location.href);
        const lastLocation = currentUrl.searchParams.get('last_location');

        currentUrl.searchParams.delete('last_location');
        currentUrl.hash = '';

        history.replaceState(null, "", currentUrl.toString());

        openV3Popup('/prisijungti/popup/', decodeURI(lastLocation));
    });
}