async function openV3Popup(popupUrl, newLocation, closeCallback, closeCallbackParams) {
    await parent.setLastLocation(newLocation);

    const response = await fetch(popupUrl);
    const data = await response.json();

    if (!data.html) {
        return;
    }

    const scrollY = window.scrollY;
    document.documentElement.style.setProperty('--scroll-y', `${scrollY}px`);
    document.querySelector('html').classList.add('popupv3-open');

    let wrapper = document.getElementById('popupV3PlaceHolder');
    wrapper.innerHTML = data.html;

    loadAndInitPopupScripts(data);

    let popupContainer = document.querySelector('.popup-v3__container');
    document.addEventListener('click', (e) => {
        // Check if click is inside popup
        if (popupContainer && popupContainer.contains(e.target)) {
            e.stopPropagation();
        }
    });

    const popupClose = document.querySelector('.popup-v3__close');
    if (popupClose) {
        popupClose.addEventListener('click', function (Event) {
            closeV3Popup(closeCallback, closeCallbackParams, Event);
        });
    }
}

async function closeV3Popup(closeCallback, closeCallbackParams, event) {
    document.getElementById('popupV3PlaceHolder').innerHTML = '';
    document.querySelector('html').classList.remove('popupv3-open');
    const scrollY = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--scroll-y') || '0');
    window.scrollTo(0, scrollY);

    await parent.clearLastLocation();

    if (typeof closeCallback === "function") {
        closeCallback(closeCallbackParams, event);
    }
}

function handlePopupV3Redirect(newUrl) {
    const currentUrl = window.top.location.href.split('#')[0];
    const targetUrl = newUrl.split('#')[0];

    if (currentUrl === targetUrl) {
        const hash = newUrl.split('#')[1] || '';
        window.top.location.hash = hash;
        window.top.location.reload();
        return;
    }

    window.top.location.href = newUrl;
}

function changePopupV3View(view) {
    let views = document.querySelectorAll('.popup-v3__options');
    for (let i = 0; i < views.length; i++) {
        if (views[i].classList.contains(view)) {
            views[i].classList.add('active');
            if (view === 'broker') {
                loginBrokerView();
            }
        } else {
            views[i].classList.remove('active');
        }
    }
}

async function loadAndInitPopupScripts(data) {
    try {
        const scriptsToLoad = data.scripts || [];
        await Promise.all(scriptsToLoad.map(src => loadExternalScript(src)));

        if (data.init) {
            eval(data.init);
        }
    } catch (error) {
        console.error("Failed to load one or more scripts:", error);
    }
}

function popupV3ScrollCalc(element, container) {
    let width = container.clientWidth;
    let scrollWidth = element.scrollWidth;
    let scrolledLeft = element.scrollLeft;

    if (scrollWidth > width) {
        container.classList.add('scroll-right');
        if (scrolledLeft > 0) {
            container.classList.add('scroll-left');
        }
    }

    if (parseInt(scrollWidth - width) === parseInt(scrolledLeft)) {
        container.classList.remove('scroll-right');
    }
    if (parseInt(scrolledLeft) === 0) {
        container.classList.remove('scroll-left');
    }
}

function popupV3ButtonScroll(direction, container, gap) {
    const firstItem = container.querySelector('.popup-v3__swiper__item');
    if (!firstItem) {
        console.error("No items to scroll.");
        return;
    }

    const itemStyle = window.getComputedStyle(firstItem);
    const itemWidth = firstItem.offsetWidth + gap;

    container.scrollLeft += itemWidth * direction;
}

function popupV3InitScrollingEvents() {
    let scrollableWrappers = document.querySelectorAll('.popup-v3__swiper__inner.scrollable');
    for (let i = 0; i < scrollableWrappers.length; i++) {
        let outerWrapper = scrollableWrappers[i].parentElement;
        popupV3ScrollCalc(scrollableWrappers[i], outerWrapper);
        scrollableWrappers[i].addEventListener('scroll', function() {
            popupV3ScrollCalc(this, this.parentElement);
        });

        let scrollRightBtn = outerWrapper.querySelector('.popup-v3__swiper__button.right');
        let scrollLeftBtn = outerWrapper.querySelector('.popup-v3__swiper__button.left');
        if (scrollLeftBtn) {
            scrollLeftBtn.addEventListener('click', () => popupV3ButtonScroll(-1, scrollableWrappers[i], 4));
        }
        if (scrollRightBtn) {
            scrollRightBtn.addEventListener('click', () => popupV3ButtonScroll(1, scrollableWrappers[i], 4));
        }
    }
}

function popupV3InitDaysTimeEvents() {
    let chooseDays = document.querySelectorAll('.popup-v3__swiper__inner.days input');
    var timeWrappers = document.querySelectorAll('.popup-v3__swiper__outer.hours');

    for (let i = 0; i < chooseDays.length; i++ ) {
        chooseDays[i].addEventListener('change', function() {
            popupV3RemoveError(document.querySelector('.popup-v3__swiper__wrapper.day'));
            popupV3RemoveError(document.querySelector('.popup-v3__swiper__wrapper.hour'));

            for (let j = 0; j < timeWrappers.length; j++) {
                timeWrappers[j].classList.add('hide');
                let radioButtonsTime = timeWrappers[j].querySelectorAll('input');
                for (const radioButtonTime of radioButtonsTime) {
                    radioButtonTime.checked = false;
                    radioButtonTime.addEventListener('click', function() {
                        popupV3RemoveError(document.querySelector('.popup-v3__swiper__wrapper.hour'));
                    });
                }
            }
            if (this.checked) {
                for (let j = 0; j < timeWrappers.length; j++) {
                    if (timeWrappers[j].getAttribute('data-day') == this.value) {
                        timeWrappers[j].classList.remove('hide');

                        //calc scroll
                        let timeInnerScrollable = timeWrappers[j].querySelector('.popup-v3__swiper__inner.scrollable');
                        if (timeInnerScrollable) {
                            popupV3ScrollCalc(timeInnerScrollable, timeWrappers[j]);
                        }

                        //hide title
                        let timeHideTitle = timeWrappers[j].querySelector('.popup-v3__swiper__inner.hide-title');
                        if (timeHideTitle) {
                            document.querySelector('.popup-v3__swiper__wrapper.hour .popup-v3__swiper__title').classList.add('hide');
                        } else {
                            document.querySelector('.popup-v3__swiper__wrapper.hour .popup-v3__swiper__title').classList.remove('hide');
                        }
                    } else {
                        timeWrappers[j].classList.add('hide');
                    }
                }
            }
        });
    }
}

function popupV3AddError(wrapper, message) {
    let inputError = wrapper.querySelector('.popup-v3__input__error');
    wrapper.classList.add('error');
    inputError.classList.remove('hide');
    inputError.innerHTML = message;
}

function popupV3RemoveError(wrapper) {
    let inputError = wrapper.querySelector('.popup-v3__input__error');
    wrapper.classList.remove('error');
    inputError.classList.add('hide');
    inputError.innerHTML = '';

    let inputInfo = wrapper.querySelector('.popup-v3__input__info');
    if (inputInfo) {
        inputInfo.innerHTML = '';
    }
}