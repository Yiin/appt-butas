var socialDisabled = false;
var toolbarTop = 0;
var actionBarTop = 0;

var shareFacebookContainer = $('.share-fb-container');
if (shareFacebookContainer.length) {
    var advertContainer = $('.obj-cont');
    var commentContainer = $('.obj-comment');
    var advertLeftOffset = advertContainer.offset().left;
    var advertWidth = advertContainer.width();
    var facebookShareWidth = shareFacebookContainer.width();
    shareFacebookContainer.css('left', advertLeftOffset + advertWidth - facebookShareWidth + 'px');

    $(function(){
        window.addEventListener('scroll', function() {
            if($(window).scrollTop() + $(window).height() > commentContainer.offset().top) {
                shareFacebookContainer.animate({bottom: 0}, 500);
            }
        });

        $('#fb-share-close-button').click(function() {
            $.post(
                location.href,
                {
                    hideFacebookButton: 'true',
                    object: $(this).data('object'),
                    advert: $(this).data('advert')
                },
                function () {
                    shareFacebookContainer.hide();
                }
            );
        });
    });
}

var original_state = document.location.href;

var hasBanner = false;
var url_change_counter = 0;

var optsd = null;

function checkType(arr, idx, opt) {
    var advertParentIframe = parent.document.getElementById('advertOnMap');
    if (advertParentIframe != undefined) {
        advertParentIframe.style.width = '100%';
        advertParentIframe.style.marginLeft = '0';
    }

    var type = $(arr[idx]).data('type');
    $('#fancybox-outer').css('padding', '');
    $('#litebanner').css('width', 'auto').removeClass('hide');
    socialDisabled = false;
    if (type == 'video') {
        var href = $(arr[idx]).attr('href');
        //href = $(href).attr('src');
        $('#fancybox-outer').css('padding', '0 64px');
        $('#fancybox-left').css('width', '64px');
        $('#fancybox-right').css('width', '64px');
        //$('#litebanner').css('width', $('#fancybox-outer').outerWidth(true)+'px');
        return {type: 'iframe', href: href};
    } else if (type == 'map' || type == '3d') {
        $('#social-float').addClass('hide');
        socialDisabled = true;
        $('#fancybox-outer').css('padding', '0 64px');
        $('#fancybox-left').css('width', '64px');
        $('#fancybox-right').css('width', '64px');

        var width = $('body').outerWidth() - 128 - 128 - 64;

        gtag('event', 'ar-map', {'event_category': 'full', 'event_action': 'Click'});

        return {href: $(arr[idx]).data('href'), type: 'iframe', width: width, height: '100%'};
    } else if (type == 'banner') {
        $('#social-float').addClass('hide');
        socialDisabled = true;
        $('#litebanner').addClass('hide');
        $('#fancybox-left').css('width', '50px');
        $('#fancybox-right').css('width', '70px');
        return {type: 'iframe', href: '', width: 600, height: 400};
    } else {
        $('#fancybox-left').css('width', '35%');
        $('#fancybox-right').css('width', '35%');
    }

    return {type: 'image'};
}

function loadAdvertStatistics(objTypeId, advertId, lang) {
    $.ajax({
        url: '/ajax/getAdvertStatistics/?objTypeId=' + objTypeId + '&advertId=' + advertId
    }).done(function(data) {
        var loaded = document.createElement('div');
        loaded.setAttribute('style', 'display:none;');
        loaded.setAttribute('id', 'statistics_loaded');
        document.body.appendChild(loaded);
        $('#advertStatisticHolder').html(data);
        if (typeof drawCrimeBackgroundColor == 'function') {
            google.load('visualization', '1', { packages: ['corechart', 'line'], 'language': lang, callback: drawCrimeBackgroundColor});
        }

        if (typeof drawHeatingBackgroundColor == 'function') {
            google.load('visualization', '1', { packages: ['corechart', 'line'], 'language': lang, callback: drawHeatingBackgroundColor});
        }

        if (typeof drawPriceAverageBackgroundColor == 'function') {
            google.load('visualization', '1', { packages: ['corechart', 'line'], 'language': lang, callback: drawPriceAverageBackgroundColor});
        }

        if (typeof initInbankCalculator === 'function' && typeof inbankParams !== 'undefined') {
            initInbankCalculator(
                '.inbank-calc',
                inbankParams,
                inbankParams.actionDomain,
                inbankParams.calcKey
            );
        }

    });
}
