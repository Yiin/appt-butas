var showMenu = false;

$(function () {

    $('.link-remember-pass').click(function() {
        $('.dropdown-user-menu').removeClass('personal-menu-item-a-hover');
    });

    // personalization menius

    const userMenuTrigger = document.querySelector('.user-menu-trigger');
    const dropdownMenu = document.querySelector('.dropdown-user-menu');

    if (userMenuTrigger && dropdownMenu) {
        // Toggle dropdown menu on click
        userMenuTrigger.addEventListener('click', function () {
            dropdownMenu.classList.toggle('hide');
        });

        // Detect hover out to hide the menu
        userMenuTrigger.addEventListener('mouseleave', function () {
            if (!dropdownMenu.classList.contains('hide')) {
                dropdownMenu.classList.add('hide');
            }
        });
    }

    $('.personal-menu-item-a-lang').mouseenter(function () {
        $(this).addClass('personal-menu-item-a-lang-hover');
    });
    $('.personal-menu-item-a-lang').mouseleave(function () {
        $(this).removeClass('personal-menu-item-a-active').removeClass('personal-menu-item-a-lang-hover');
    });
    $('.personal-menu-item-a-lang').click(function () {
        $(this).toggleClass('personal-menu-item-a-active');
    });

    $('.user-menu-trigger-login').click(function(){//reg-menu-div-4
        const loginVersion = 3;
        if (loginVersion === 3) {
            openV3Popup('/prisijungti/popup/');
        } else {
            loginClickV2();
        }
    });

    function loginClickV2() {
        if (typeof loadDokobitDynamically === "function") {
            loadDokobitDynamically();
        }
        showMenu = true;
        if (typeof selectPrivate === "function") {
            selectPrivate();
        }
        hideAllHeadersAndContainers();
        let tabs = document.querySelectorAll('.popup__right__tabs__tab');
        for (let j = 0; j < tabs.length; j++) {
            tabs[j].classList.remove('active');
            if (tabs[j].getAttribute('data-id') === 'popup__right__login__container') {
                tabs[j].classList.add('active');
            }
        }

        document.getElementById('loginNormalHeader').classList.remove('hide');
        document.querySelector('.popup__right__login__container').classList.remove('hide');
        document.querySelector('.popup__left__buttons').classList.remove('hide');
        document.querySelector('.popup__right__tabs').classList.remove('hide');
        document.querySelector('.popup__right__tabs__tab[data-id=popup__right__edit__container]').classList.remove('hide');
        $.fancybox({
            href:'#loginFormHidden',
            'padding': 0,
            type:'inline',
            width:890,
            height:550,
            autoDimensions:false,
            scrolling:'no',
            'showCloseButton': false,
        });
    }

    $(document).click(function(){
        if (!showMenu) {
            $('.personal-menu-item-a-hover').removeClass('personal-menu-item-a-active-only').removeClass('personal-menu-item-a-hover');
        }
    });


    if ($.fancybox) {
        $('.fancybox-link').fancybox({'padding': 0,  'showCloseButton': false,});
        $('.fancybox-link-text').fancybox();
        $('.fancybox-link-iframe').fancybox(
            {
                'type':'iframe',
                'padding':0,
                'width':520,
                'titleShow': false,
                'onStart': function (selectedArray, selectedIndex, selectedOpts) {
                    if (selectedArray.length > 0) {
                        var count = selectedArray[0].getAttribute('data-count');
                        if (!count) {
                            count = parseInt(selectedArray[0].innerHTML);
                        }

                        if (count > 10) {
                            count = 10;
                        }
                        selectedOpts.height = 231 + 46 + 58 * count;
                    }
                },
            }
        );
    }

    $('.bt-list-menu, .bt-list-menu-active, .action-link, .bt-list-menu-green, .bt-list-menu-onmap, .advert-controls, .advert-controls-subscribe, .action-button-js-hook, .push-info-message .subscribe, .obj-contacts-buttons .fancybox-link, .object-contacts-contact-actions .fancybox-link, .obj-contacts-buttons .before-fancybox-link, .object-contacts-contact-actions .before-fancybox-link, .saved-settings-link').click(menuButtonActions);

        window.addEventListener('load', function() {
            var gaElements = document.querySelectorAll('[data-ga]');
            gaElements.forEach(function(el) {
                var gaAction = el.getAttribute('data-ga-action');
                if (gaAction === 'Change') {
                    el.addEventListener('change', function(e) {
                        var el = e.currentTarget;
                        var type = el.getAttribute('data-ga');
                        if (typeof gtag === 'function') {
                            gtag('event', type, {'event_category': 'full', 'event_action': 'Change'});
                        }
                    });
                } else {
                    el.addEventListener('click', function(e) {
                        var el = e.currentTarget;
                        var type = el.getAttribute('data-ga');
                        if (typeof gtag === 'function') {
                            gtag('event', type, {'event_category': 'full', 'event_action': 'Click'});
                        }
                    });
                }
            });
        });
    $('.bt-list-menu, .bt-list-menu-active').mouseenter(function(){

        var pos = $(this).position(),
            width = $(this).outerWidth(true),
            height = $(this).outerHeight(true),
            text = $(this).data('tooltip');

        if (!text) {
            return;
        }

        //$('.tooltip-simple').removeClass('hide');

        var tooltip = $('.tooltip-simple').text(text);
        tooltip.removeClass('hide');
        var tt_width = tooltip.outerWidth(true),
            tt_height = tooltip.outerHeight(true);
        tooltip.addClass('hide');

        var left = pos.left-(tt_width/2)+(width/2),
            top = pos.top+5 +height+5;

        tooltip.css('left',left).css('top',top).removeClass('hide');
    });

    $('.bt-list-menu, .bt-list-menu-active').mouseleave(function(){
        $('.tooltip-simple').addClass('hide');
    });


    setTimeout(function(){$('.new-item').removeClass('new-item')}, 2000);

    $('.user-menu .sel').prev().find('a').css('border-right', 'none');

    function onVisibilityChange(el, callback) {
        var loaded;
        return function () {
            var visible = isElementInViewport(el);
            if (visible && !loaded) {
                loaded = true;
                if (typeof callback == 'function') {
                    callback();
                }
            }
        };
    }

    var handler = onVisibilityChange($('#boxSearches'), function() {
        if (typeof reloadSavedAdverts === "function") {
            reloadSavedAdverts();
        }

        if (typeof loadRecommendations === "function") {
            loadRecommendations();
        }
    });

    function isElementInViewport (el) {
        // special bonus for those using jQuery
        if (typeof jQuery === "function" && el instanceof jQuery) {
            el = el[0];
        }

        if (el && el.length) {
            var rect = el.getBoundingClientRect();
            return (
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) && /*or $(window).height() */
                rect.right <= (window.innerWidth || document.documentElement.clientWidth) /*or $(window).width() */
            );
        }
    }

    //jQuery
    $(window).on('DOMContentLoaded load resize scroll', handler);

    loadMyPersonalMenu();
    showMessage();
    setTimeout(checkAskAllowContactUrl, 100);
    //checkAskAllowContactUrl();
});

function checkAskAllowContactUrl() {
    if (window.top.location.href.indexOf('askAllowContactUniqueId') !== -1) {
        var matches = window.top.location.href.match(/askAllowContactUniqueId=(\d+-\d+)/);
        if (matches && matches[1]) {
            try {
                showPopupAskAllowContact(matches[1], function () {
                    window.top.location.href = window.top.location.href.replace('askAllowContactUniqueId=' + matches[1], '');
                });
            } catch (e) {
                setTimeout(checkAskAllowContactUrl, 100);
            }
        } else {
            window.top.location.href = window.top.location.href.replace('askAllowContactUniqueId=' + matches[1], '');
        }
    }
}


function menuButtonActions(event) {
    var action = this.getAttribute('data-action');
    var id = 0;
    switch (action) {
        case 'admin_edit':
            var url = '/valdymo-panele/abuse/?uniqueId=' + $(this).data('type') + '-' + $(this).data('advert');
            var win = window.open(url, '_blank');
            win.focus();
            break;
        case 'admin_block':
            if ($(this).data('status')) {
                if (!$(this).data('aruodas')) {
                    document.location.href = '/valdymo-panele/abuse/?uniqueId=' + $(this).data('type') + '-' + $(this).data('advert') + '#block';
                } else {
                    $.post('/?act=popupAdminBlock', {advert: $(this).data('advert'), type: $(this).data('type'), reason: '', comment: '', owner: $(this).data('owner')}, function () {
                        location.reload();
                    });
                }
            } else {
                $.post('/?act=popupAdminBlock', {
                    advert: $(this).data('advert'),
                    type: $(this).data('type'),
                    owner: $(this).data('owner')
                }, function () {
                    location.reload();
                });
            }
            break;
        case 'admin_abuse':
            $.fancybox({'href':'/valdymo-panele/report-abuse/?uniqueId=' + $(this).data('type') + '-' + $(this).data('advert'), 'type':'ajax', 'padding' : 0});
            break;
        case 'save_search':
            var searchId = $(this).data('id');
            $.fancybox({'href':'/save-search/?searchId='+searchId, 'type':'ajax', 'padding' : 0, 'transitionOut':'none', 'easingOut':'none'});
            gtag('event', 'ar-search-save-button', {'event_category': 'full', 'event_action': 'Click'});
            break;
        case 'show_favorite':
            $.get('/ajax/checkUserLoggedIn/',function(data){
                if (data == 1) {
                    document.location.href = '/isiminti-skelbimai/';
                } else {
                    openV3Popup('/prisijungti/popup/', '/isiminti-skelbimai/');
                    // openRegistrationFancybox('/isiminti-skelbimai/');
                }
            });
            break;
        case 'save_obj':
            rememberAdvert(this);
            break;
        case 'un_save_obj':
           forgetAdvert(this);

            break;
        case 'copy_link':
            break;
        case 'un_save_all':
            if (confirm(forgetAllText)) {
                $.post('/forget-all-saved-adverts/',
                    function () {
                        document.location.reload();
                    }
                );
            }

            gtag('event', 'ar-unsave-advert', {'event_category': 'full', 'event_action': 'Click'});
            break;
        case 'un_save_all_inactive':
            if (confirm(forgetAllInactiveText)) {
                $.post('/forget-all-saved-inactive-adverts/',
                    function () {
                        document.location.reload();
                    }
                );
            }

            gtag('event', 'ar-unsave-inactive-advert', {'event_category': 'full', 'event_action': 'Click'});
            break;
        case 'go_to':
            var url = $(this).data('url');
            document.location.href = url;
            break;
        case 'go_to_map':
            var url = $(this).data('url');

            gtag('event', 'map-show', {'event_category': 'from-list-full', 'event_action': 'Click'});
            document.location.href = url;
            break;
        case 'go_back':
            window.location.href = '/';

            break;
        case 'go_back_history':
            var url = $(this).data('url');
            if (history.length > 1) {
                history.go(-1);
            } else if (url) {
                document.location.href = url;
            } else {
                location.href = '/';
            }
            break;
        case 'subscribe_search':
            $.get('/ajax/checkUserLoggedIn/',function(data){
                var id = $(this).data('id');
                if (data == 1) {
                    //check mail is validated
                    $.get('/ajax/checkEmailValidated/',function(data){
                        if (data === '1') {
                            $.fancybox({
                                'href':'/subscribe-search/?id=' + id ,
                                'type':'ajax',
                                'padding' : 0,
                                width:890,
                                height:550,
                                'showCloseButton': false,
                            });
                            gtag('event', 'ar-search-subscribe-button', {'event_category': 'full', 'event_action': 'Click'});
                        } else {
                            console.log('mail not validated');
                        }
                    });
                } else {
                    openV3Popup('/prisijungti/popup/', '#subscribe' + id);
                    // openRegistrationFancybox('#subscribe' + id, 'subscribeSearch');
                }
            });
            break;
        case 'block_obj':
            var id = $(this).data('id');
            var obj = $(this).data('obj');
            var inmap = $(this).data('inmap');
            $.fancybox({
                'href':'/badadvert/?inmap=' + inmap + '&uniqueId=' + obj + '-' + id,
                'type':'ajax',
                'padding' : 0,
                width:890,
                height:622,
                autoDimensions:false,
                scrolling:'no',
                'showCloseButton': false,
            });
            break;
        case 'send_friend':
            var id = $(this).data('id');
            var obj = $(this).data('obj');
            $.fancybox({'href':'/sendfriend/?uniqueId=' + obj + '-' + id, 'type':'ajax', 'padding' : 0});
            gtag('event', 'ar-ad-send-friend', {'event_category': 'full', 'event_action': 'Click'});
            break;
        case 'send_ad_offer':
            var id = $(this).data('id');
            var obj = $(this).data('obj');
            $.fancybox({'href':'/sendfriend/?uniqueId=' + obj + '-' + id + '&type=ad_offer', 'type':'ajax', 'padding' : 0});
            gtag('event', 'ar-ad-send-ad-offer', {'event_category': 'full', 'event_action': 'Click'});
            break;
        case 'send_friend_project':
            var id = $(this).data('id');
            $.fancybox({'href':'/sendfriend/?uniqueId=101-' + id, 'type':'ajax', 'padding' : 0});
            break;
        case 'send_friend_foreign':
            var id = $(this).data('obj');
            $.fancybox({'href':'/sendfriend/?uniqueId=102-' + id, 'type':'ajax', 'padding' : 0});
            break;
        case 'send_friend_list':
            $.fancybox({'href':'/sendfriend/?uniqueId=saved-' + obj + '&type=saved', 'type':'ajax', 'padding' : 0});
            break;
        case 'send_friend_interior':
            var category = $(this).data('category');
            var photo = $(this).data('photo');
            $('#fancybox-outer .img-header-float').addClass('hide');
            $.fancybox({'href':'/sendfriend/?uniqueId=interior-' + category + '-' + photo + '&type=interior', 'type':'ajax', 'padding' : 0});
            break;
        case 'print_obj':
            var form = $(this).find('form');
            var supportsClass = true;
            try { eval('"use strict"; class TestClassMisc {}'); } catch (e) { supportsClass = false; }

            if ($(form).length > 0 && supportsClass) {
                gtag('event', 'ar-print-pdf', {'event_category': 'full', 'event_action': 'Click'});
                $(form).submit();
                break;
            }

            gtag('event', 'ar-print', {'event_category': 'full', 'event_action': 'Click'});
            window.print();
            break;
        case 'link':
            return true;
        case 'send-friend-article':
            var id = $(this).data('id');
            var obj = $(this).data('obj');
            $.fancybox({'href':'/sendfriend/?uniqueId=article-' + id + '&type=article', 'type':'ajax', 'padding' : 0});
            break;
        case 'contact_seller':
            if (typeof ga === 'function') {
                gtag('event', 'contact_seller', {'event_category': 'full', 'event_action': 'Click'});
            }
        break;
        case 'contact_seller_advert':
            var popupUrl = $(this).attr('href');

            //prevent navigation
            event.preventDefault();
            event.stopPropagation();

            $.get('/ajax/checkUserLoggedIn', function (data) {
                if (data != 1) {
                    // openRegistrationFancybox('#sendMessage', 'loginSendMessageAdvertHeader');
                    openV3Popup('/prisijungti/popup/', '#sendMessage');
                } else {
                    $.fancybox({
                        'href': popupUrl,
                        'type':'ajax',
                        'padding' : 0,
                        'showCloseButton': false,
                        'transitionOut':'none',
                        'easingOut':'none',
                        'onClosed' : function() {}
                    });
                }
            });

            if (typeof gtag === 'function') {
                gtag('event', 'contact_seller', {'event_category': 'full', 'event_action': 'Click'});
            }

            return false;
            break;
        default:
            break;
    }

    return false;
}

function showInfoMessage(message) {
    if ($('#infoMessageSticky').length) {
        $('#infoMessageSticky').html(message).slideDown(500);
        setTimeout(hideInfoMessage, 5000);
    } else if ($('#infoMessage')) {
        $('#infoMessage').html(message).slideDown(500);
        setTimeout(hideInfoMessage, 5000);
    } else {
        $('#infoMessageProject').html(message).slideDown(500);
        setTimeout(hideInfoMessage, 5000);
    }

    if (typeof checkToolbarTop !== 'undefined') {
        checkToolbarTop();
    }

}

function hideInfoMessage() {
    $('#infoMessage').slideUp(500);
    $('#infoMessageSticky').slideUp(500);
    $('#infoMessageProject').slideUp(500);
}

function hideWarningMessage() {
    $('#warningMessage').slideUp(500);
}

Number.prototype.formatMoney = function(decPlaces, thouSeparator, decSeparator) {
    var n = this,
        decPlaces = isNaN(decPlaces = Math.abs(decPlaces)) ? 2 : decPlaces,
        decSeparator = decSeparator == undefined ? "." : decSeparator,
        thouSeparator = thouSeparator == undefined ? "," : thouSeparator,
        sign = n < 0 ? "-" : "",
        i = parseInt(n = Math.abs(+n || 0).toFixed(decPlaces)) + "",
        j = (j = i.length) > 3 ? j % 3 : 0;
    return sign + (j ? i.substr(0, j) + thouSeparator : "") + i.substr(j).replace(/(\d{3})(?=\d)/g, "$1" + thouSeparator) + (decPlaces ? decSeparator + Math.abs(n - i).toFixed(decPlaces).slice(2) : "");
};

function loadMyPersonalMenu() {
    if (document.getElementById('userPersonalMenuHolder') !== null) {
        fetch('/ajax/getMyPersonalMenu/')
            .then(response => response.text())
            .then(data => {
                document.getElementById('userPersonalMenuHolder').innerHTML = data;
                eventSmartLoginLinks();
            })
            .catch(error => console.error('Error fetching the personal menu:', error));
    }
}

function showMessage() {
    if ($('.message-show').length > 0) {
        window.scrollTo(0, 0);
        $('.message-show').click(function(){
            this.className = 'hide';
        });
        $('.message-show').slideDown(500).delay(5000).slideUp(500).removeClass('message-show');
    }
}

function openRegistrationFancybox(newLocation, type) {
    if (location.href.search('inMap=1') !== -1) {
        newLocation = newLocation + '&loadAdvert=1';
    }
    if (document.getElementById('popupContainer') != undefined) {
        doc = document;
    } else if (parent.document.getElementById('popupContainer') != undefined) {
        doc = parent.document;
    } else {
        return false;
    }

    let originalType = type;
    if (typeof type === 'undefined') {
        type = 'loginNormalHeader';
    }

    if (type === 'saveAdvertBox') {
        type = 'saveAdvert';
    }

    if (parent) {
        parent.hideAllHeadersAndContainers();
    } else {
        hideAllHeadersAndContainers();
    }

    if (parent) {
        if (typeof parent.selectPrivate === "function") {
            parent.selectPrivate();
        }
    } else {
        if (typeof selectPrivate === "function") {
            selectPrivate();
        }
    }

    doc.querySelector('.popup__right__login__container').classList.remove('hide');
    doc.querySelector('.popup__left__buttons').classList.remove('hide');
    doc.querySelector('.popup__right__tabs__tab[data-id=popup__right__edit__container]').classList.remove('hide');
    let tabs = doc.querySelectorAll('.popup__right__tabs__tab');
    for (let j = 0; j < tabs.length; j++) {
        tabs[j].classList.remove('active');
        if (tabs[j].getAttribute('data-id') === 'popup__right__login__container') {
            tabs[j].classList.add('active');
        }
    }

    if (type == 'loginNormalHeader') {
        if (doc.getElementById('loginNormalHeader') !== null) {
            doc.getElementById('loginNormalHeader').classList.remove('hide');
        }
    }

    if (type == 'saveAdvert') {
        doc.getElementById('loginSaveAdvertHeader').classList.remove('hide');
        doc.querySelector('.popup__right__tabs__tab[data-id=popup__right__edit__container]').classList.add('hide');
        var rightTabs = doc.querySelector('.popup__right__tabs');
        if (rightTabs !== null) {
            rightTabs.classList.remove('hide');
        }
    }

    if (type == 'subscribeSearch') {
        doc.getElementById('loginSubscribeSearchHeader').classList.remove('hide');
        doc.querySelector('.popup__right__tabs__tab[data-id=popup__right__edit__container]').classList.add('hide');
    }

    if (type == 'chatAdvert') {
        doc.getElementById('loginChatAdvertHeader').classList.remove('hide');
    }

    if (type == 'priceStats') {
        doc.getElementById('loginPriceStatsHeader').classList.remove('hide');
        lastLocation = newLocation;
        newLocation = '';
    }

    if (type == 'loginSendMessageAdvertHeader') {
        doc.getElementById('loginSendMessageAdvertHeader').classList.remove('hide');
    }


    //set onclick event for login buttons
    ['loginAruodas', 'loginGoogle', 'loginFacebook', 'loginAruodas1', 'loginGoogle1', 'loginFacebook1'].forEach(id => {
        const element = doc.getElementById(id);
        if (element) {
            element.setAttribute('onclick', "gtag('event', 'ar-save-login', {'event_category': 'full', 'event_action': 'Click'});");
        }
    });

    var lastLocation = '';
    if (newLocation.slice(-1) == '/') {
        lastLocation = doc.location.href + newLocation;
    } else if (newLocation.slice(1) == '#') {
        lastLocation = doc.location.href + newLocation;
    } else {
        if (newLocation != '') {
            var loc = doc.location.href;
            if (location.href.search('#') !== -1) {
                var tags = location.hash.replace(/^#/, '').split('#');
                for (var i = 0; i < tags.length; i++) {
                    loc = loc.replace(tags[i], '');
                    newLocation += '#' + tags[i];
                }
                loc = loc.replace('#', '');
            }

            if (location.href.slice(-1) == '/') {
                lastLocation = loc + '?' + newLocation;
            } else {
                lastLocation = loc + '&' + newLocation;
            }
        }
    }

    $.post('/ajax/setLastLocation/', {
            last_location: lastLocation,
            actionSource: type
        },
        () => {
            var fancyBoxSelector = '#loginFormHidden';
            if (originalType === 'saveAdvertBox') {
                fancyBoxSelector = '#loginFormHiddenBox';
            }

            // so that session state would not be overwritten
            parent.$.fancybox({
                href: fancyBoxSelector,
                padding: 0,
                type:'inline',
                width:890,
                height:550,
                autoDimensions:false,
                scrolling:'no',
                'showCloseButton': false,
                onCleanup: function() {

                    //remove onclick event for login buttons
                    ['loginAruodas', 'loginGoogle', 'loginFacebook', 'loginAruodas1', 'loginGoogle1', 'loginFacebook1'].forEach(id => {
                        const element = doc.getElementById(id);
                        if (element) {
                            element.removeAttribute('onclick');
                        }
                    });

                    $.post('/ajax/setLastLocation/', {
                            last_location: ''
                    });
                },
                onComplete: function() {
                    let fancyOverlay = doc.getElementById('fancybox-overlay');
                    if (fancyOverlay) {
                        fancyOverlay.style.zIndex = 110000;
                    }
                    let fancyWrap = doc.getElementById('fancybox-wrap');
                    if (fancyWrap) {
                        fancyWrap.style.zIndex = 110010;
                    }

                    if (typeof selectPrivate === "function") {
                        selectPrivate();
                    }

                    if (parent !== null && typeof parent.smartLoginOnLoad === 'function') {
                        if (typeof loadDokobitDynamically === "function") {
                            loadDokobitDynamically();
                        }
                    } else if (typeof smartLoginOnLoad === 'function') {
                        reloadDokobitGlobals();
                    }
                },
            });
        }
    );
}

function loadAdvertProjectAdverts(objTypeId, advertId, orderBy, orderDir, projectId, index, projectOwner) {
    var url;
    if (location.href.indexOf('inMap=1') !== -1) {
        url = '/ajax/getProjectAdverts/?inMap=1&obj=' + objTypeId + '&id=' + advertId;
    } else {
        url = '/ajax/getProjectAdverts/?obj=' + objTypeId + '&id=' + advertId;
    }

    if (projectId != undefined) {
        url += '&project_id=' + projectId;
    }

    if (projectOwner != undefined) {
        url += '&project_owner=' + projectOwner;
    }

    if (orderBy != undefined && orderBy != '') {
        url += '&project_order[' + objTypeId + ']=' + orderBy;
    }

    if (orderDir != undefined && orderDir != '') {
        url += '&project_order_dir[' + objTypeId + ']=' + orderDir;
    }

    var more = document.querySelector('#advertProjectHolder' + projectId + ' .adverts-projects-more[data-obj=""');
    if (more != undefined && more.classList.contains('hide')) {
        url += '&show_more=1';
    } else {
        url += '&show_more=0';
    }
    if (index != undefined) {
        url += '&project_index=' + index;
    }
    $.ajax({
        url: url
    }).done(function(data) {
        var container = document.getElementById('advertProjectHolder' + projectId);
        if (!container) {
            return;
        }
        container.innerHTML = data;

        var orderButtons = container.querySelectorAll('.order-project');
        for (var i = 0; i < orderButtons.length; i++) {
            orderButtons[i].addEventListener('click', function() {
                var orderDir = this.getAttribute('data-orderDir');
                var orderBy = this.getAttribute('data-orderBy');
                var project = this.getAttribute('data-project');
                var projectOwner = this.getAttribute('data-projectowner');
                var objTypeId = this.getAttribute('data-objTypeId');
                loadAdvertProjectAdverts(objTypeId, advertId, orderBy, orderDir, project, undefined, projectOwner);
            });
        }

        try {
            var projectmoreopen = sessionStorage.getItem('projectmoreopen');
            if (projectmoreopen) {
                var split = projectmoreopen.split('|');
                showAllProjectItems(split[0], split[1]);
            }
        }catch(e){
        }
        container.classList.add('loaded');
    });
}

var hashLink = window.location.hash;
var openDoor = document.querySelectorAll('.open-door-outer-wrapper .register-link');
for (var i = 0; i < openDoor.length; i++) {
    openDoor[i].addEventListener('click', function(event) {
        event.preventDefault();
        event.stopPropagation();
        var inMap = this.getAttribute('data-inmap');
        if (inMap == null) {
            inMap = 0;
        }
        var id = this.getAttribute('data-id');
        var type = this.getAttribute('data-type');
        var uniqueId = this.getAttribute('data-uniqueid');
        if (uniqueId == null) {
            uniqueId = 0;
        }
        showOpenDoorForm(id, type, uniqueId, inMap);
    });

    if (hashLink == '#openDoorForm' && i == 0 && openDoor[i]) {
        var inMap = openDoor[i].getAttribute('data-inmap');
        if (inMap == null) {
            inMap = 0;
        }
        var id = openDoor[i].getAttribute('data-id');
        var type = openDoor[i].getAttribute('data-type');
        var uniqueId = openDoor[i].getAttribute('data-uniqueid');
        if (uniqueId == null) {
            uniqueId = 0;
        }
        setTimeout(function () {
            showOpenDoorForm(id, type, uniqueId, inMap, true);
        }, 1500);
    }
}

function showOpenDoorForm(id, type, uniqueId, inMap, removeHash) {
    var locationHref = encodeURIComponent(location.href);

    if (!inMap) {
        inMap = 0;
    }

    if (!removeHash) {
        removeHash = false;
    }

    if (removeHash) {
        locationHref = locationHref.replace('openDoorForm', '');
    }

    $.fancybox({
        href: '/open-door-registration/?id=' + id + '&type=' + type + '&inMap=' + inMap + '&uniqueId=' + uniqueId + '&return_url=' + locationHref,
        'padding': 0,
        type: 'ajax',
        autoDimensions: true,
        scrolling: 'no',
    });
}

function showAllProjectItems(projectId, nr) {
    var rows = document.querySelectorAll('.advert-projects-table tr.hide.obj' + nr);
    for (var i = 0; i < rows.length; i++) {
        rows[i].classList.remove('hide');
    }

    try {
        sessionStorage.setItem('projectmoreopen', projectId + '|' +  nr);
    }catch(e){
    }

    document.getElementById('advertProjectHolder' + projectId).querySelector('.adverts-projects-more').classList.add('hide');
}

function rememberForgetAdvert(element) {
    var action = element.getAttribute('data-action');
    var button = document.querySelector('.tollbar-btns .remember');
    if (button == undefined) {
        button = document.querySelector('.project-popup-actions .remember');
    }

    if (!button) {
        button = document.querySelector('.advert-controls.bt-list-menu');
    }

    if (!button) {
        button = document.querySelector('.advert-controls.bt-list-menu-active');
    }

    if (!button) {
        button = element;
    }

    if (action == 'save_obj') {
        rememberAdvert(button);
    } else {
        forgetAdvert(button);
    }
}

function showPopupAskAllowContact(uniqueId, doneCallback) {
    if (document.getElementById('messageContactSavedOwner')) {
        $.fancybox(
            {
                'href': '#messageContactSavedOwner',
                'type': 'inline',
                'padding': '0',
                'hideOnOverlayClick':false,
            }
        );

        var btAgree = document.querySelector('.js-mbad--button-agree');
        btAgree.onclick = function () {
            $.fancybox.close();
            $.get(
                '/ajax/set_contact_saved_notification/?value=1&uniqueId=' + uniqueId,
                function(data){
                    if (doneCallback) {
                        doneCallback();
                    }
                });
        };
        var btDisagree = document.querySelector('.js-mbad--button-disagree');
        btDisagree.onclick = function () {
            $.fancybox.close();
            $.get(
                '/ajax/set_contact_saved_notification/?value=0',
                function(data){
                    if (doneCallback) {
                        doneCallback();
                    }
                });
        };
        var btDontAskAgain = document.querySelector('.js-mbad--button-dont-ask-again');
        btDontAskAgain.onclick = function () {
            $.fancybox.close();
            $.get(
                '/ajax/set_contact_saved_notification/?value=0&dont_ask_again=1',
                function(data){
                    if (doneCallback) {
                        doneCallback();
                    }
                });
        };
    }
}

function rememberAdvert(element) {
    var action = element.getAttribute('data-action');
    var galleryButton = document.querySelector('.image-gallery-container .icon.remember');
    var uniqueId = element.dataset.id;
    var _this = element;

    var dataView = element.getAttribute('data-view');
    var dataSnap = element.getAttribute('data-snap');
    var url = '/ajax/saveAdvert/?uniqueId=' + uniqueId;
    if (dataView) {
        url += '&view=' + dataView;
    } else if (dataSnap) {
        url += '&snap=' + dataSnap;
    }

    fetch(url)
        .then(response => response.json())
        .then(data => {
            if (data && data.error == 0) {
                if (typeof reloadSavedAdverts === "function") {
                    reloadSavedAdverts();
                }

                var id = uniqueId;
                let rememberButtons = document.querySelectorAll(
                    '[data-action="save_obj"][data-id="' + id + '"]' +
                    ',[data-action="un_save_obj"][data-id="' + id + '"]' +
                    ',[data-action="save_obj"][data-id="' + id + '"]' +
                    ',[data-action="un_save_obj"][data-id="' + id + '"]'
                );

                for (let i = 0; i < rememberButtons.length; i++) {
                    rememberButtons[i].setAttribute('data-action', 'un_save_obj');
                    rememberButtons[i].dataset.action = 'un_save_obj';
                    rememberButtons[i].classList.remove('bt-list-menu');
                    rememberButtons[i].classList.add('bt-list-menu-active');
                }

                var savedObjIco = document.querySelector('.saved-obj-ico.icon-u-hart');
                if (savedObjIco) {
                    savedObjIco.classList.add('icon-redhart');
                    savedObjIco.classList.remove('icon-u-hart');
                }

                if (galleryButton) {
                    galleryButton.classList.remove('save_obj');
                    galleryButton.classList.add('un_save_obj');
                    galleryButton.parentNode.setAttribute('data-action', 'un_save_obj');
                    var rememberText = document.querySelector('.image-gallery-container .text.remember');
                    var forgetText = document.querySelector('.image-gallery-container .text.forget');
                    if (rememberText) {
                        rememberText.classList.add('hide');
                    }
                    if (forgetText) {
                        forgetText.classList.remove('hide');
                    }
                }

                if (data.askAllowContact) {
                    showPopupAskAllowContact(uniqueId);
                }

                if (parent.makeSidebarSaved) {
                    parent.makeSidebarSaved(uniqueId);
                }
            } else if (data.toomuch == 1) {
                alert(data.msg);
            } else if (data.register == 1) {
                // var loginUrl = element.getAttribute('data-login');
                // uniqueId = element.getAttribute('data-id');
                // if (loginUrl !== null && uniqueId !== null) {
                //     openRegistrationFancybox('saveAdvert=' + uniqueId, 'saveAdvertBox');
                // } else {
                //     openRegistrationFancybox('saveAdvert=' + uniqueId);
                // }
               if (typeof closeGallery === 'function' && !galleryContainer.classList.contains('hide')) {
                   closeGallery();
               }
               parent.openV3Popup('/prisijungti/popup/', '?saveAdvert=' + uniqueId);
            }
        });

    gtag('event', 'ar-save-advert', { 'event_category': 'full', 'event_action': 'Click' });

    var objSave = element.parentNode.querySelector('.advert-controls__saved__label .obj-save');
    if (objSave) {
        objSave.classList.add('hide');
    }

    var objUnsave = element.parentNode.querySelector('.advert-controls__saved__label .obj-unsave');
    if (objUnsave) {
        objUnsave.classList.remove('hide');
    }

    var objRemembered = document.getElementById('objRemembered');
    if (objRemembered) {
        objRemembered.innerHTML = parseInt(objRemembered.innerHTML) + 1 || '1';
    }

    var objRememberedSticky = document.getElementById('objRememberedSticky');
    if (objRememberedSticky) {
        objRememberedSticky.innerHTML = parseInt(objRememberedSticky.innerHTML) + 1 || '1';
    }

    var objRememberedHeart = document.getElementById('objRememberedHeart');
    if (objRememberedHeart) {
        objRememberedHeart.innerHTML = parseInt(objRememberedHeart.innerHTML) + 1 || '1';
    }
}


function forgetAdvert(element) {
    var action = element.getAttribute('data-action');
    var galleryButton = document.querySelector('.image-gallery-container .icon.remember');
    id = $(element).data('id');
    let rememberButtons = document.querySelectorAll(
        '[data-action="save_obj"][data-id="' + id + '"]'
        + ',[data-action="un_save_obj"][data-id="' + id + '"]'
        + ',[data-action="save_obj"][data-id="' + id + '"]'
        + ',[data-action="un_save_obj"][data-id="' + id + '"]'
    );

    for (let i = 0; i < rememberButtons.length; i++) {
        rememberButtons[i].setAttribute('data-action', 'save_obj');
        $(rememberButtons[i]).data('action', 'save_obj');
        rememberButtons[i].classList.add('bt-list-menu');
        rememberButtons[i].classList.remove('bt-list-menu-active');
    }

    $(element).addClass('bt-list-menu').removeClass('bt-list-menu-active');
    $('.saved-obj-ico.icon-u-hart').removeClass('icon-redhart').addClass('icon-u-hart');

    if (galleryButton != undefined) {
        galleryButton.classList.remove('un_save_obj');
        galleryButton.classList.add('save_obj');
        galleryButton.parentNode.setAttribute('data-action', 'save_obj');
        document.querySelector('.image-gallery-container .text.remember').classList.remove('hide');
        document.querySelector('.image-gallery-container .text.forget').classList.add('hide');
    }
    // $(element).data('action', 'save_obj');
    button = $(element);
    $.post('/ajax/removeAdvert/?uniqueId=' + id, function(data){
        if (typeof reloadSavedAdverts === "function") {
            //index and search
            reloadSavedAdverts();
        }

        if (parent.makeSidebarUnsaved) {
            parent.makeSidebarUnsaved(id);
        }
    });
    if (typeof gtag == 'function') {
        gtag('event', 'ar-unsave-advert', {'event_category': 'full', 'event_action': 'Click'});
    }

    if (element.parentNode.querySelector('.advert-controls__saved__label .obj-save')) {
        element.parentNode.querySelector('.advert-controls__saved__label .obj-save').classList.remove('hide');
        element.parentNode.querySelector('.advert-controls__saved__label .obj-unsave').classList.add('hide');
    }

    var objRemembered = document.getElementById('objRemembered');
    if (objRemembered) {
        objRemembered.innerHTML = parseInt(objRemembered.innerHTML) - 1;
        if (parseInt(objRemembered.innerHTML) <= 0) {
            objRemembered.innerHTML = '0';
        }
    }
    var objRememberedSticky = document.getElementById('objRememberedSticky');
    if (objRememberedSticky) {
        objRememberedSticky.innerHTML = parseInt(objRememberedSticky.innerHTML) - 1;
        if (parseInt(objRememberedSticky.innerHTML) <= 0) {
            objRememberedSticky.innerHTML = '0';
        }
    }

    var objRememberedHeart = document.getElementById('objRememberedHeart');
    if (objRememberedHeart) {
        objRememberedHeart.innerHTML = parseInt(objRememberedHeart.innerHTML) - 1;
        if (parseInt(objRememberedHeart.innerHTML) <= 0) {
            objRememberedHeart.innerHTML = '0';
        }
    }
}

var toolbarTop = 0;
var actionBarTop = 0;
var alwaysStickyBar = null;
var alwaysStickyShadowTicking = false;
$(function(){
    if (document.getElementById('actionBarAdverts')) {
        actionBarTop = $('#objToolbarDummy').offset().top;
        setInterval("actionBarTop = $('#objToolbarDummy').offset().top;", 1000);
        window.addEventListener('scroll', checkToolbarTopa);
        checkToolbarTopa();
    } else if (document.getElementById('objToolbar') != undefined && document.getElementById('objToolbarDummy') != undefined) {
        toolbarTop = $('#objToolbarDummy').offset().top;
        setInterval("toolbarTop = $('#objToolbarDummy').offset().top;", 1000);
        window.onscroll = checkToolbarTopa;
    }

    alwaysStickyBar = document.querySelector('.action-bar-advert-always-sticky');
    if (alwaysStickyBar) {
        window.addEventListener('scroll', scheduleAlwaysStickyShadow);
        window.addEventListener('resize', scheduleAlwaysStickyShadow);
        updateAlwaysStickyShadow();
    }
});

var is_stick = false;
var actionBarAdverts = document.getElementById('actionBarAdverts');
function checkToolbarTopa() {
    var scrollTop = f_scrollTop();
    if (actionBarAdverts) {
        if (actionBarTop < scrollTop+1 && scrollTop+1 > 1) {
            actionBarAdverts.classList.add('action-bar-advert--sticky');
        } else {
            actionBarAdverts.classList.remove('action-bar-advert--sticky');
        }
    } else {
        if (toolbarTop <scrollTop) {
            if (!is_stick) {
                $('#objToolbar').css('top', '').addClass('adv-tb-fixed');//.addClass('adv-tb-fixed-slide');

                $(".list-header").css('top', '0');

                //setTimeout(function() { $('.adv-tb-fixed').addClass('adv-tb-fixed-slide')}, 100);
                setTimeout(function() { $('.adv-tb-fixed').animate({top:0},300)}, 100);
                is_stick = true;
            }
        } else if (is_stick) {
            $('#objToolbar').removeClass('adv-tb-fixed').removeClass('adv-tb-fixed-slide').css('top', '').stop();
            is_stick = false;

            $(".list-header").css('top', '0px');
        }
    }
}

function scheduleAlwaysStickyShadow() {
    if (alwaysStickyShadowTicking) {
        return;
    }
    alwaysStickyShadowTicking = true;
    window.requestAnimationFrame(function() {
        alwaysStickyShadowTicking = false;
        updateAlwaysStickyShadow();
    });
}

function updateAlwaysStickyShadow() {
    if (!alwaysStickyBar) {
        return;
    }
    var stuck = alwaysStickyBar.getBoundingClientRect().top <= 0 && f_scrollTop() > 0;
    if (stuck) {
        alwaysStickyBar.classList.add('action-bar-advert-always-sticky--stuck');
    } else {
        alwaysStickyBar.classList.remove('action-bar-advert-always-sticky--stuck');
    }
}
function f_scrollTop() {
    return f_filterResults (
        window.pageYOffset ? window.pageYOffset : 0,
        document.documentElement ? document.documentElement.scrollTop : 0,
        document.body ? document.body.scrollTop : 0
    );
}

function f_filterResults(n_win, n_docel, n_body) {
    var n_result = n_win ? n_win : 0;
    if (n_docel && (!n_result || (n_result > n_docel)))
        n_result = n_docel;
    return n_body && (!n_result || (n_result > n_body)) ? n_body : n_result;
}

function allowPushAlert(searchId) {
    $.fancybox({'href':'/allow_push_alert/?search=' + searchId , 'type':'ajax', 'padding' : 0});
}

window.addEventListener('load', function() {
    eventSmartLoginLinks();
    eventSmartLoginAssistantLinks();
});

function eventSmartLoginLinks() {
    var confirmIdentityLink = document.querySelectorAll('.identity-unconfirmed__link');
    if (confirmIdentityLink.length) {
        for (var i = 0; i < confirmIdentityLink.length; i++) {
            confirmIdentityLink[i].addEventListener('click', function () {
                loadSmartLoginFancy(0);
            });
        }
    }
}

function eventSmartLoginAssistantLinks() {
    var assistantLink = document.querySelectorAll('.assistant-add__wrapper');
    if (assistantLink.length) {
        for (var i = 0; i < assistantLink.length; i++) {
            if (!assistantLink[i].classList.contains('waiting')) {
                assistantLink[i].addEventListener('click', function () {
                    loadSmartLoginFancy(this.getAttribute('data-id'));
                });
            }
        }
    }
}

function loadSmartLoginFancy(assistant) {
    $.fancybox({
        'href': '/susieti-paskyra-smart/?assistant=' + assistant,
        'type': 'ajax', 'padding': 0, 'width': 512, 'transitionOut': 'none', 'easingOut': 'none',
        onComplete : resizeSmartLoginFancy,
        hideOnOverlayClick: false,
    });
}

function resizeSmartLoginFancy() {
    if (typeof resizeCenterFancyboxLinkSmart === "function") {
        new ResizeObserver(resizeCenterFancyboxLinkSmart).observe(document.getElementById('dokobit-identity-container'));
    }
}

function loadSmartLoginSuccessFancy(assistant) {
    $.fancybox({
        'href': '/susieta-paskyra-smart/?assistant=' + assistant,
        'type': 'ajax', 'padding': 0, 'width': 512, 'transitionOut': 'none', 'easingOut': 'none',
        onClosed: oncloseSmartLoginSuccess
    });
}

function loadSmartLoginFailureFancy(erroCode) {
    $.fancybox({
        'href': '/nesusieta-paskyra-smart/?error_code=' + erroCode,
        'type': 'ajax', 'padding': 0, 'width': 512, 'transitionOut': 'none', 'easingOut': 'none',
        onClosed: oncloseSmartLoginSuccess
    });
}

function oncloseSmartLoginSuccess() {
    if (window.location.href.search('butina-patvirtinti-tapatybe')) {
        window.location.href = '/mano-aruodas/';
    } else {
        parent.location.reload();
    }
}

function loadMultipleAccountFancy() {
    $.fancybox({
        'href': '/prisijungti-rinktis/?popup=1',
        'type': 'ajax', 'padding': 0, 'width': 512, 'transitionOut': 'none', 'easingOut': 'none',
    });
}

function loadRequiredAuthentificationFancy() {
    $.fancybox({
        'href': '/reikia-patvirtinti-tapatybe/',
        'padding': 0,
        type: 'ajax',
        autoDimensions: false,
        width: 780,
        height: 484,
        scrolling: 'no',
        hideOnOverlayClick: false,
        'showCloseButton': false,
        enableEscapeButton: false
    });
}

function loadCancelOpenDoor(url) {
    $.fancybox({
        'href': url,
        'padding': 0,
        type: 'ajax',
        autoDimensions: false,
        width: 890,
        height: 550,
        scrolling: 'no',
        hideOnOverlayClick: true,
        'showCloseButton': false,
        enableEscapeButton: false,
        onComplete: function() {
            if (typeof gtag === 'function') {
                gtag('event', 'cancel_registration_popup', {'event_category': 'full', 'event_action': 'view'});
            }
            var id = document.getElementById('participantId').value;
            var hash = document.getElementById('cancelDoorHash').value;
            var closeEls = document.querySelectorAll('.popup__right__close-icon, .close-popup-el');
            if (closeEls.length > 0) {
                closeEls.forEach(function (el) {
                    el.addEventListener('click', function () {
                        $.fancybox.close();
                        window.location.hash = '';
                    })
                })
            }

            var cancelReservationEl = document.querySelector('.cancelReservation');
            if (cancelReservationEl !== null) {
                cancelReservationEl.addEventListener('click', function (e) {
                    document.querySelector('.cancel-reservation').classList.add('hide');
                    document.querySelector('.reservation-spinner').classList.remove('hide');
                    nanoajax.ajax({
                        url: url,
                        method: 'POST',
                    }, function (code, data) {
                        document.querySelectorAll('.cancel-add-alt').forEach(function(el) {
                            el.classList.add('hide');
                        })

                        if (code == 200) {
                            document.querySelectorAll('.details-description').forEach(function(el) {
                                el.classList.add('hide');
                            })
                            document.querySelector('.success-details-description').classList.remove('hide')
                            document.querySelector('.reservation-cancelled').classList.remove('old-reservation-details');
                            document.querySelector('.reservation-details').classList.add('old-reservation-details');
                            document.querySelector('.reservation-details').classList.remove('active-reservation-details');
                            document.querySelector('.canceled-placeholder').classList.remove('hide');
                            if (typeof gtag === 'function') {
                                gtag('event', 'cancel_registration_popup', {'event_category': 'full', 'event_action': 'click'});
                            }
                        } else {
                            document.querySelector('.reservation-mistake').classList.remove('hide');
                        }
                    });
                });
            }
        }
    });
}

function resizeADDFancybox() {
    // get iframe height and width
    var wrapper = document.querySelector('.open-door-register-wrapper');
    var current_height = wrapper.offsetHeight+1;
    var current_width = wrapper.offsetWidth+1;

    // resize height
    $('#fancybox-content').height(current_height);

    // resize width
    $('#fancybox-wrap').width(current_width);
    $('#fancybox-content').width(current_width);
    $('.fancybox-inner').width(current_width);
}

let vnumTooltips = document.querySelectorAll('.vnum__phone__tip');
for (let i = 0; i < vnumTooltips.length; i++) {
    vnumTooltips[i].addEventListener('click', function(Event) {
        Event.stopPropagation();
        this.querySelector('.vnum__phone__tip__wrapper').classList.remove('hide');
        let rect = this.getBoundingClientRect();
        let pos = 140 - (window.innerHeight - rect.bottom);
        if (pos > 0) {
            if (pos > 95) {
                pos = 95;
            }
            this.querySelector('.vnum__phone__tip__wrapper').style.top = '-' + pos + 'px';
        } else {
            this.querySelector('.vnum__phone__tip__wrapper').style.top = '0';
        }
    });
}

let vnumTooltipsClose = document.querySelectorAll('.vnum__phone__tip__close');
for (let i = 0; i < vnumTooltipsClose.length; i++) {
    vnumTooltipsClose[i].addEventListener('click', function(Event) {
        Event.stopPropagation();
        this.parentElement.classList.add('hide');
    })
}

document.addEventListener('click', function() {
    for (let i = 0; i < vnumTooltipsClose.length; i++) {
        vnumTooltipsClose[i].parentElement.classList.add('hide');
    }
});

window.addEventListener('load', function() {
    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);
    if (urlParams.get('pasirinkti-paskyros-tipa')) {
        nanoajax.ajax({
            url: '/pasirinkti-paskyros-tipa/check/',
            method: 'POST',
        }, function (code, data) {
            data = JSON.parse(data);
            if (data.status === 1) {
                $.fancybox({
                    'href': '/pasirinkti-paskyros-tipa/',
                    'type': 'ajax',
                    'padding': 0,
                    width: 890,
                    height: 550,
                    autoDimensions: true,
                    scrolling: 'no',
                    hideOnOverlayClick: false,
                    'showCloseButton': false,
                });
            }
        });
    }
});

function loadInvoiceRequisites() {
    if (document.getElementById('invoice_name').value !== '') {
        return;
    }
    fetch('/ajax/get_invoice_requisites/')
        .then(response => {
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return response.json(); // or .text(), .blob(), etc.
        })
        .then(data => {
            if (data !== 0) {
                document.getElementById('invoice_name').value = data.name;
                document.getElementById('invoice_code').value = data.code;
                document.getElementById('invoice_email').value = data.email;
                document.getElementById('invoice_comment').value = data.comment;
            }
        })
        .catch(error => {
            console.error('Fetch error:', error);
        });
}

function clearInvoiceRequisites(){
    document.getElementById('invoice_name').value = '';
    document.getElementById('invoice_code').value = '';
    document.getElementById('invoice_email').value = '';
    document.getElementById('invoice_comment').value = '';
}
