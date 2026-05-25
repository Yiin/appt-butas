var webPushStatus = '';
var pushButtonsStatus = [];
var WebNotification;

document.addEventListener("DOMContentLoaded", function () {
        webPushStatus = '';
        WebNotification = (function () {
            var pushAction = document.getElementsByClassName('pushAction');
            pushButtonsStatus = [];
            var pushSubscribeLock = {};
            if (typeof isApp === 'undefined') {
                isApp = 0;
            }

            if (isApp) {
                pushEventsAndChecks();
                return {
                    searchPushAgreeEvent: searchPushAgreeEvent,
                    pushEventsAndChecks: pushEventsAndChecks,
                    chatPushAgreeEvent: chatPushAgreeEvent,
                    getNotificationStatus: getNotificationStatus,
                    hideChatPushButtons: hideChatPushButtons,
                    hideSearchPushButtons: hideSearchPushButtons
                };
            } else {
                if (typeof firebase == 'undefined') {
                    console.error('firebase not found');
                    return;
                }

                if (window.location.protocol === 'https:' &&
                    'Notification' in window &&
                    'serviceWorker' in navigator &&
                    'localStorage' in window &&
                    'fetch' in window &&
                    'postMessage' in window &&
                    'PushManager' in window &&
                    navigator.serviceWorker
                ) {
                    return {
                        searchPushAgreeEvent: searchPushAgreeEvent,
                        pushEventsAndChecks: pushEventsAndChecks,
                        chatPushAgreeEvent: chatPushAgreeEvent,
                        getNotificationStatus: getNotificationStatus,
                        hideChatPushButtons: hideChatPushButtons,
                        hideSearchPushButtons: hideSearchPushButtons
                    };
                }
            }

            function getNotificationStatus()
            {
                if (typeof Notification == 'undefined') {
                    return '';
                }

                return Notification.permission;
            }

            function pushEventsAndChecks()
            {
                if (!isMobile()) {
                    var checkSearchIds = searchPushActionEvents();
                    if (getNotificationStatus() !== 'default') {
                        if (getNotificationStatus() == 'denied') {
                            hideSearchPushButtons();
                        } else {
                            checkSubscribeCall(checkSearchIds);
                        }
                    }
                    return;
                }

                if (getNotificationStatus() === 'denied') {
                    hideSearchPushButtons();
                    hideChatPushButtons();
                    return;
                }

                var checkSearchIds = searchPushActionEvents();
                if (getNotificationStatus() !== 'default') {
                    checkSubscribeCall(checkSearchIds);
                }
            }

            function searchPushActionEvents()
            {
                pushAction = document.getElementsByClassName('pushAction');
                var checkSearchIds = [];
                for (var i = 0; i < pushAction.length; i++) {
                    var searchId = pushAction[i].getAttribute('data-search');
                    checkSearchIds.push(searchId);
                    if (pushAction[i].getAttribute('data-push-bound') === '1') {
                        continue;
                    }
                    pushAction[i].setAttribute('data-push-bound', '1');
                    pushAction[i].addEventListener('click', searchPushClickEventListenerFunction, false);
                }

                return checkSearchIds;
            }

            function searchPushClickEventListenerFunction(e)
            {
                e.preventDefault();
                if (!isApp) {
                    if (!isMobile() && getNotificationStatus() == 'denied') {
                        showNotificationHelp(e);
                    } else if (getNotificationStatus() == 'default') {
                        var element = getSearchElementFromEvent(e);
                        var searchId = getSearchIdFromElement(element);
                        if (typeof allowPushAlert === "function") {
                            allowPushAlert(searchId);
                        } else {
                            location.href = element.href;
                        }
                    } else {
                        firebase.requestPermissionAndGetToken(
                            function (token) {
                                currentPushToken = token;
                                setCookieCall('push_token', currentPushToken, 1);
                                searchPushClick(e);
                            }
                        );
                    }
                } else {
                    searchPushClick(e);
                }
            }

            function getSearchElementFromEvent(e)
            {
                var element = e.target;
                if (e.target.parentNode.getAttribute('data-search')) {
                    element = e.target.parentNode;
                }
                if (e.target.parentNode.parentNode.getAttribute('data-search')) {
                    element = e.target.parentNode.parentNode;
                }

                return element;
            }

            function getSearchIdFromElement(element)
            {
                var searchId = element.getAttribute('data-search');

                return searchId;
            }

            function searchPushAgreeEvent()
            {
                if (document.getElementsByClassName('pushAgreeSearch').length) {
                    var pushAgree = document.getElementsByClassName('pushAgreeSearch');
                    if (pushAgree[0].getAttribute('data-push-agree-bound') === '1') {
                        return;
                    }
                    pushAgree[0].setAttribute('data-push-agree-bound', '1');
                    pushAgree[0].addEventListener(
                        'click',
                        function (e) {
                            e.preventDefault();
                            var element = e.target;
                            var searchId = element.getAttribute('data-search');
                            var redirect = element.getAttribute('href');
                            if (!isApp) {
                                firebase.requestPermissionAndGetToken(
                                    function (token) {
                                        currentPushToken = token;
                                        subscribeSearch(searchId, redirect);
                                    }
                                );
                            } else {
                                subscribeSearch(searchId, redirect);
                            }

                            return false;
                        },
                        false
                    );
                }
            }

            function agreeChatPush(onSuccess)
            {
                var callback2 = function () {
                    subscribeChatCall(0, onSuccess)
                }

                var callback1 = function () {
                    setAgreeAction(callback2);
                };

                setCookieCall('push_token', currentPushToken, 1, callback1);
            }

            function chatPushAgreeEvent(onSuccess, onFailure)
            {
                var chatPushAgree = document.getElementById('chatPushAgree');
                if (chatPushAgree && chatPushAgree.getAttribute('data-push-agree-bound') !== '1') {
                    chatPushAgree.setAttribute('data-push-agree-bound', '1');
                    chatPushAgree.addEventListener(
                        'click',
                        function (e) {
                            e.preventDefault();
                            var chatId = e.target.getAttribute('data-chat');
                            if (isApp) {
                                agreeChatPush(onSuccess);
                            } else {
                                try {
                                    firebase.requestPermissionAndGetToken(
                                        function (token) {
                                            currentPushToken = token;
                                            showChatPopupOnSettings = false;
                                            agreeChatPush(onSuccess);
                                        }
                                    );
                                } catch (e) {
                                    onFailure();
                                }
                            }

                            return false;
                        },
                        false
                    );
                }

                var chatPushPostpone = document.getElementById('chatPushPostpone');
                if (chatPushPostpone && chatPushPostpone.getAttribute('data-push-bound') !== '1') {
                    chatPushPostpone.setAttribute('data-push-bound', '1');
                    chatPushPostpone.addEventListener(
                        'click',
                        function (e) {
                            e.preventDefault();
                            var request = new XMLHttpRequest();
                            request.open('POST', '/popup-action/', true);
                            request.onreadystatechange = function () {
                                if (request.readyState == 4 && request.status == 200) {
                                    showChatPopupOnSettings = false;
                                    var request2 = new XMLHttpRequest();
                                    request2.open('POST', '/turn_off_chat_push_alert/', true);
                                    request2.onreadystatechange = function () {
                                        if (request2.readyState == 4 && request2.status == 200) {
                                            onFailure();
                                        }
                                    }
                                    request2.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
                                    request2.send();
                                    return false;
                                }
                            }
                            request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
                            request.send('action=postpone');
                        },
                        false
                    );
                }

                var chatPushTurnOffNotifications = document.getElementById('chatPushTurnOffNotifications');
                if (chatPushTurnOffNotifications && chatPushTurnOffNotifications.getAttribute('data-push-bound') !== '1') {
                    chatPushTurnOffNotifications.setAttribute('data-push-bound', '1');
                    chatPushTurnOffNotifications.addEventListener(
                        'click',
                        function (e) {
                            e.preventDefault();
                            var request = new XMLHttpRequest();
                            request.open('POST', '/popup-action/', true);
                            request.onreadystatechange = function () {
                                if (request.readyState == 4 && request.status == 200) {
                                    showChatPopupOnSettings = false;
                                    var request2 = new XMLHttpRequest();
                                    request2.open('POST', '/turn_off_chat_push_alert/', true);
                                    request2.onreadystatechange = function () {
                                        if (request2.readyState == 4 && request2.status == 200) {
                                            onFailure();
                                        }
                                    };
                                    request2.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
                                    request2.send();
                                    return false;
                                }
                            };
                            request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
                            request.send('action=reject_forever&token=' + currentPushToken);
                        },
                        false
                    );
                }
            }


            function searchPushClick(e)
            {
                var element = getSearchElementFromEvent(e);
                var searchId = getSearchIdFromElement(element);
                if (element.classList.contains('subscribed')) {
                    unsubscribeSearch(searchId);
                    changePushNotificationButtons(searchId, 0);
                } else {
                    if (!acquireSubscribeLock(searchId)) {
                        return false;
                    }
                    subscribeSearch(searchId, null);
                    changePushNotificationButtons(searchId, 1);
                    if (!element.getAttribute('data-mobile')) {
                        gtag('event', 'ar-saved-search-push', {'event_category': 'saved-search-push', 'event_action': 'Click'});
                    } else {
                        gtag('event', 'ar-saved-search-push', {'event_category': 'saved-search-push-mobile', 'event_action': 'Click'});
                    }
                }
                return false;
            }

            function changePushNotificationButtons(searchId, type)
            {
                if (type == 0) {
                    for (var j = 0; j < pushAction.length; j++) {
                        if (pushAction[j].getAttribute('data-search') == searchId) {
                            pushAction[j].classList.remove('subscribed');
                        }
                    }
                } else {
                    for (var j = 0; j < pushAction.length; j++) {
                        if (pushAction[j].getAttribute('data-search') == searchId) {
                            pushAction[j].classList.add('subscribed');
                        }
                    }
                }
            }

            function checkSubscribeCall(checkSearchIds)
            {
                if (checkSearchIds.length == 0) {
                    return;
                }

                var params = '';
                for (var i = 0; i < checkSearchIds.length; i++) {
                    params = params + '&search[]=' + checkSearchIds[i];
                }

                params = params + '&token=' + currentPushToken;
                var request = new XMLHttpRequest();
                request.open('POST', '/push-check/', true);
                request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
                request.onreadystatechange = function () {
                    if (request.readyState == XMLHttpRequest.DONE) {
                        pushButtonsStatus = JSON.parse(request.responseText);
                        for (var j = 0; j < pushAction.length; j++) {
                            var searchId = pushAction[j].getAttribute('data-search');
                            if (pushButtonsStatus[searchId] == 1) {
                                changePushNotificationButtons(searchId, 1);
                            } else {
                                changePushNotificationButtons(searchId, 0);
                            }
                        }
                    }
                }
                request.send(params);
            }

            function subscribeSearch(searchId, redirect)
            {
                if (searchId) {
                    subscribeCall(searchId);
                } else {
                    console.warn('Token not found.');
                }

                if (redirect) {
                    setTimeout(function () {
                        window.location.href = redirect;
                    }, 300);
                }
            }

            function unsubscribeSearch(searchId)
            {
                if (searchId) {
                    unsubscribeCall(searchId);
                } else {
                    console.warn('Token not found.');
                }
            }

            function subscribeChat(chatId, callback)
            {
                setAgreeAction(callback);
            }

            function subscribeCall(searchId)
            {
                var request = new XMLHttpRequest();
                request.open('POST', '/push-subscribe/', true);
                request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
                request.onreadystatechange = function () {
                    if (request.readyState === 4) {
                        releaseSubscribeLock(searchId);
                    }
                };
                request.send('search=' + searchId + '&token=' + currentPushToken);
            }

            function subscribeChatCall(chatId, callback)
            {
                var request = new XMLHttpRequest();
                if (typeof callback === 'function') {
                    request.addEventListener('load', callback);
                }

                request.open('POST', '/push-subscribe-chat/', true);
                request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
                request.send('token=' + currentPushToken + '&chatId=' + chatId);
            }

            function unsubscribeCall(searchId)
            {
                var request = new XMLHttpRequest();
                request.open('POST', '/push-unsubscribe/', true);
                request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
                request.send('search=' + searchId + '&token=' + currentPushToken);
            }

            function setCookieCall(name, value, days, callback)
            {
                var request = new XMLHttpRequest();
                if (typeof callback === 'function') {
                    request.addEventListener('load', callback);
                }
                request.open('POST', '/cookie/set/', true);
                request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');

                request.send('k=' +  name + '&v=' + value + '&d=' + days);
            }

            function acquireSubscribeLock(searchId)
            {
                var now = Date.now();
                if (!searchId) {
                    return false;
                }
                if (pushSubscribeLock[searchId] && (now - pushSubscribeLock[searchId]) < 5000) {
                    return false;
                }
                pushSubscribeLock[searchId] = now;
                return true;
            }

            function releaseSubscribeLock(searchId)
            {
                if (pushSubscribeLock[searchId]) {
                    delete pushSubscribeLock[searchId];
                }
            }

            function setAgreeAction(callback)
            {
                var request = new XMLHttpRequest();
                if (typeof callback === 'function') {
                    request.addEventListener('load', callback);
                }

                request.open('POST', '/popup-action/', true);
                request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');

                request.send('action=accept&token=' + currentPushToken);
            }

            function unsetCookieCall(name)
            {
                var request = new XMLHttpRequest();
                request.open('POST', '/cookie/unset/', true);
                request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
                request.send('k=' + name);
            }

            function showNotificationHelp(event)
            {
                event.preventDefault();
                event.stopPropagation();

                // Get the template and clone its content
                var template = document.getElementById('notification-help-template');
                if (template !== null) {
                    var templateContent = template.content.cloneNode(true);
                    // Get references to the cloned elements
                    var overlay = templateContent.querySelector('.notification-overlay');
                    var popup = templateContent.querySelector('.notification-help-popup');
                    var closeBtn = templateContent.querySelector('.notification-close-btn');

                    function closePopup()
                    {
                        var existingOverlay = document.querySelector('.notification-overlay');
                        var existingPopup = document.querySelector('.notification-help-popup');

                        if (existingOverlay && document.body.contains(existingOverlay)) {
                            document.body.removeChild(existingOverlay);
                        }
                        if (existingPopup && document.body.contains(existingPopup)) {
                            document.body.removeChild(existingPopup);
                        }
                    }

                    // Set up event listeners
                    closeBtn.onclick = closePopup;
                    overlay.onclick = closePopup;
                    // Append the template content to the body
                    document.body.appendChild(templateContent);
                    function handleEscKey(e)
                    {
                        if (e.key === 'Escape') {
                            closePopup();
                            document.removeEventListener('keydown', handleEscKey);
                        }
                    }

                    document.addEventListener('keydown', handleEscKey);
                }
            }

            function hideSearchPushButtons()
            {
                if (isMobile()) {
                    hideSearchPushButtonsMobile();
                    return;
                }

                var deniedSpan = document.getElementById('push_subscriptions_denied');
                var cb = document.getElementById('cb_push_subscriptions');
                if (deniedSpan) {
                    deniedSpan.classList.remove('hide');
                }

                //remove check in settings
                if (cb && cb.getAttribute('data-disabled') !== '1') {
                    cb.setAttribute('data-disabled', '1');
                    cb.checked = false;
                    cb.addEventListener('click', showNotificationHelp);
                }

                //remove check in searches
                for (var i = 0; i < pushAction.length; i++) {
                    pushAction[i].classList.remove('subscribed');
                }
            }

            function hideSearchPushButtonsMobile()
            {
                // var pushAction = document.querySelectorAll('.pushAction');
                for (var i = 0; i < pushAction.length; i++) {
                    pushAction[i].classList.add('hide');
                }
                var pushSep = document.querySelectorAll('.item-buttons-sep-push');
                for (var i = 0; i < pushSep.length; i++) {
                    pushSep[i].classList.add('hide');
                }
                let dividers = document.querySelectorAll('.push-info-message__divider');
                for (let i = 0; i < dividers.length; i++) {
                    dividers[i].classList.add('hide');
                }
                var deniedSpan = document.getElementById('push_subscriptions_denied');
                var cb = document.getElementById('cb_push_subscriptions');
                if (deniedSpan) {
                    deniedSpan.classList.remove('hide');
                }
                if (cb) {
                    cb.setAttribute('disabled', 'disabled');

                    if (cb.parentElement.querySelector('label a')) {
                        cb.parentElement.querySelector('label a').classList.add('hide');
                    }
                }
            }

            function hideChatPushButtons()
            {
                if (isMobile()) {
                    hideChatPushButtonsMobile();
                    return;
                }

                var deniedSpan = document.getElementById('chat_browser_tokens_denied');
                var cb = document.getElementById('cb_chat_browser_tokens');
                if (deniedSpan) {
                    deniedSpan.classList.remove('hide');
                }
                if (cb && cb.getAttribute('data-disabled') !== '1') {
                    cb.setAttribute('data-disabled', '1');
                    cb.checked = false;
                    cb.addEventListener('click', showNotificationHelp);
                }

                var deniedInput = document.querySelector('[name="push_permission_denied"]');
                if (deniedInput !== null) {
                    deniedInput.disabled = false;
                }
            }

            function hideChatPushButtonsMobile()
            {
                var deniedSpan = document.getElementById('chat_browser_tokens_denied');
                var cb = document.getElementById('cb_chat_browser_tokens');
                if (deniedSpan) {
                    deniedSpan.classList.remove('hide');
                }
                if (cb && cb.getAttribute('data-disabled') !== '1') {
                    cb.setAttribute('data-disabled', '1');
                    cb.checked = false;
                    cb.addEventListener('click', showNotificationHelp);
                }

                var deniedInput = document.querySelector('[name="push_permission_denied"]');
                if (deniedInput !== null) {
                    deniedInput.disabled = false;
                }
            }

            /** check if unblock popup exists. Always exists on full, never on mobile */
            function isMobile()
            {
                if (document.getElementById('notification-help-template') !== null) {
                    return false;
                }

                return true;
            }
        })();

    WebNotification.pushEventsAndChecks();
});
