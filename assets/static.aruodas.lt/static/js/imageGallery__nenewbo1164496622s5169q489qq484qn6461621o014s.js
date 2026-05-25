var firstGalleryLoad = true;
var galleryLoaded = false;
var galleryDraged = false;
var galleryImageScale = 0;
var galleryZoomedIn = false;
var thumbsOpen = true;
var currentImg = '';

/* next prev timer and counters */
var nextTimer;
var nextCounter = 0;
var prevTimer;
var prevCounter = 0;

/* gallery drags */
var dragoffset = 0;
var dragZoomOffset = {
    x: 0,
    y: 0
};
var dragZoomPos = {
    x: 0,
    y: 0
};
var galleryZoomDragStart = false;
var galleryZoomDraged = false;
var zoomDragedImage;
var posXMax = {
    left: 0,
    right: 0
};
var posYMax = {
    top: 0,
    bottom: 0
};

/* elements */
var galleryContainer = document.querySelector('.image-gallery-container');
var pageContainer = document.querySelector('.obj-photos, .new-project-images__grid');
var popup = document.querySelector('.img-popup');
var galleryThumbRow = galleryContainer.querySelector('.thumb-row');
var pageThumbRow = pageContainer.querySelector('.thumb-row');
var pageNext = pageContainer.querySelector('.img-next-arrow');
var pagePrev = pageContainer.querySelector('.img-back-arrow');
var galleryNext = galleryContainer.querySelector('.img-next');
var galleryPrev = galleryContainer.querySelector('.img-back');
var pageImgs = pageContainer.querySelectorAll('.link-obj-thumb, .link-obj-thumb-big');
var galleryImgs = galleryContainer.querySelectorAll('.link-obj-thumb');
var pageImgContainer = pageContainer.querySelector('.obj-img');
var galleryImgContainer = galleryContainer.querySelector('.obj-img');
var iframeBuffer = galleryContainer.querySelector('#iframeBuffer');
var thumbContainer = document.querySelector('.thumb-row-wrapper');
var hiddenCounter = document.querySelector('.count');
var onlyImages = galleryContainer.querySelectorAll('.link-obj-thumb[rel=obj-gallery]');
var allImgs = [];
var viewHash;
var objTypeId;

var lastThumbId = 0;
var originalUrl = location.href.replace(/#(\S*)/g, '');
// var originalUrl = location.href;

var bigBankLastGallery = document.getElementById('bigBankLastGallery');

function applyDualPhotoLayout(container, layoutClass) {
    if (!container) {
        return;
    }

    container.classList.remove('obj-photos--layout-h');
    container.classList.remove('obj-photos--layout-vh');
    container.classList.remove('obj-photos--layout-vv');
    container.classList.remove('obj-photos--layout-pending');

    if (layoutClass) {
        container.classList.add(layoutClass);
    }
}

function loadOrientationImage(imgElement, callback) {
    if (!imgElement) {
        callback(null);
        return;
    }

    if (imgElement.naturalWidth && imgElement.naturalHeight) {
        callback({
            width: imgElement.naturalWidth,
            height: imgElement.naturalHeight
        });
        return;
    }

    var src = imgElement.getAttribute('data-orientation-src') || imgElement.getAttribute('data-middle');
    if (!src) {
        src = imgElement.currentSrc || imgElement.getAttribute('src');
    }

    if (!src) {
        callback(null);
        return;
    }

    var probe = new Image();
    probe.onload = function () {
        callback({
            width: probe.naturalWidth || probe.width,
            height: probe.naturalHeight || probe.height
        });
    };
    probe.onerror = function () {
        callback(null);
    };
    probe.src = src;
}

function initDualPhotoLayout(container) {
    if (!container || !container.classList.contains('obj-photos--dual')) {
        return;
    }

    var firstImage = container.querySelector('.obj-photos__main--first img');
    var secondImage = container.querySelector('.obj-photos__main--second img');

    if (!firstImage || !secondImage) {
        return;
    }

    var remaining = 2;
    var metrics = [null, null];
    var failed = false;

    function finalize() {
        remaining--;
        if (remaining > 0) {
            return;
        }

        var layoutClass = 'obj-photos--layout-h';

        if (!failed && metrics[0] && metrics[1]) {
            var firstVertical = metrics[0].height > metrics[0].width;
            var secondVertical = metrics[1].height > metrics[1].width;

            if (!firstVertical) {
                layoutClass = 'obj-photos--layout-h';
            } else if (secondVertical) {
                layoutClass = 'obj-photos--layout-vv';
            } else {
                layoutClass = 'obj-photos--layout-vh';
            }
        }

        applyDualPhotoLayout(container, layoutClass);
    }

    loadOrientationImage(firstImage, function (data) {
        metrics[0] = data;
        if (!data) {
            failed = true;
        }
        finalize();
    });

    loadOrientationImage(secondImage, function (data) {
        metrics[1] = data;
        if (!data) {
            failed = true;
        }
        finalize();
    });
}

function initImageGallery(staticUrl, _viewHash, _objTypeId) {
    viewHash = _viewHash;
    objTypeId = _objTypeId;
    initDualPhotoLayout(pageContainer);
    if (popup) {
        allImgs.push.apply(allImgs, pageImgs);
    }

    allImgs.push.apply(allImgs, galleryImgs);
    var id = allImgs[0].getAttribute('data-id');
    currentImg = id;
    var dualLayoutActive = pageContainer && pageContainer.classList && pageContainer.classList.contains('obj-photos--dual');

    if (popup && id != 'thumbvideo' && id != 'thumb3d' && id != 'googlemap') {
        popup.classList.remove('hide');
        popup.setAttribute('data-current', id);
        popup.addEventListener('click', showImageGallery);
    }

    var closeContainer = galleryContainer.querySelector('.container-close');
    closeContainer.addEventListener(
        'click',
        function (e) {
            e.stopPropagation();
            e.stopImmediatePropagation();
            history.back();

            //if tour3d is still active after backing
            if (document.querySelectorAll('.image-gallery-container.tour3d') !== null) {
                closeGallery('fromPopState');
            }
        },
        true
    );
    var toggleThumbsElement = galleryContainer.querySelector('.hide-thumbs-row');
    toggleThumbsElement.addEventListener('click', toggleThumbs);
    if (pageNext) {
        pageNext.addEventListener('click', function () {
            showNextImg();
        });
    }

    if (pagePrev ) {
        pagePrev.addEventListener('click', function () {
            showPrevImg();
        });
    }

    if (galleryNext) {
        galleryNext.addEventListener('click', function () {
            showNextImg();
        });
    }

    if (galleryPrev) {
        galleryPrev.addEventListener('click', function () {
            showPrevImg();
        });
    }

    for (var i = 0; i < allImgs.length; i++) {
        if (
            allImgs[i].getAttribute('data-id') !== 'googlemap' &&
            allImgs[i].getAttribute('data-id') !== 'googlemapstreet' &&
            allImgs[i].getAttribute('data-type') !== 'directions'
        ) {
            allImgs[i].addEventListener('click', function (e) {
                var e = arguments[0] || window.event;
                var skipGalleryOpen = dualLayoutActive && !pageImgContainer;
                if (e.clientX) {
                    showImageLarge(this, e, staticUrl);
                    if (!skipGalleryOpen && this.getAttribute('data-type') != 'directions') {
                        showImageGallery(e, this.getAttribute('data-id'));
                    }
                } else {
                    showImageLarge(this, e, staticUrl);
                }
            });
        }
        if (allImgs[i].getAttribute('data-type') == 'last_thumb') {
            lastThumbId = i;
        }
    }

    if (!popup) {
        for (var i = 0; i < pageImgs.length; i++) {
            if (
                pageImgs[i].getAttribute('data-id') !== 'googlemap' &&
                pageImgs[i].getAttribute('data-id') !== 'googlemapstreet' &&
                pageImgs[i].getAttribute('data-type') !== 'directions'
            ) {
                pageImgs[i].addEventListener('click', function (Event) {
                    Event.preventDefault();
                    if (Event.clientX) {
                        Event.stopImmediatePropagation();
                        Event.stopPropagation();
                        Event.preventDefault();
                        showImageGallery(arguments[0] || window.event, this.getAttribute('data-id'));
                    }
                });
            }
        }
    }

    var galleryTargets = document.querySelectorAll('[data-gallery-target]');
    for (var i = 0; i < galleryTargets.length; i++) {
        galleryTargets[i].addEventListener('click', function (e) {
            showImageGallery(e, this.getAttribute('data-gallery-target'));
        });
    }

    if (galleryNext && galleryPrev) {
        document.addEventListener("keydown", function() {
            listenKeyboard(arguments[0] || window.event);
        }, false);
    }

    if (location.hash.search('gallery-thumb') !== -1) {
        if (popup) {
            popup.setAttribute('data-current', location.hash.replace('#gallery-', ''));
        }

        currentImg = location.hash.replace('#gallery-', '');
        showImageGallery(null, currentImg);
    } else {
        if (
            allImgs[0].getAttribute('data-type') != 'map' &&
            allImgs[0].getAttribute('data-type') != 'streetview' &&
            allImgs[0].getAttribute('data-type') != 'directions'
        ) {
            showImageLarge(allImgs[0], false, staticUrl);
        }
    }
}

var gallerySlotView = 0;
function showImageGallery(event, currentId) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    var isInit = !galleryLoaded;

    galleryLoaded = true;
    document.documentElement.classList.add('noScroll');
    galleryContainer.classList.remove('hide');
    document.querySelector('.main').classList.add('hide2');

    if (isInit && viewHash && typeof navigator.sendBeacon === 'function') {
        const url = `/ajax/gallery_open/?obj_type_id=${objTypeId}&view=${viewHash}`;
        navigator.sendBeacon(url);
    }

    var footer = document.querySelector('.footer-strip');
    if (footer != undefined) {
        footer.classList.add('hide2');
    }

    setThumbRowScroll();

    if (currentId != 'thumbmap' && currentId != 'thumbvideo' && currentId != 'thumb3d') {
        if (popup) {
            currentId = popup.getAttribute('data-current');
        }
        if (!currentId && allImgs.length) {
            currentId = allImgs[0].getAttribute('data-id');
        }
    }

    for (var i = 0; i < galleryImgs.length; i++) {
        if (currentId == galleryImgs[i].getAttribute('data-id')) {
            galleryImgs[i].click();
        }
    }

    if (!isInit) {
        return;
    }

    var advertParentIframe = parent.document.getElementById('advertMapWrapper');
    if (advertParentIframe != undefined) {
        advertParentIframe.style.width = '100%';
        advertParentIframe.style.marginLeft = '0px';

        //Prevent back button
        history.pushState(null, null, window.location.href);
        window.addEventListener('popstate', function (e) {
            e.stopPropagation();
            e.stopImmediatePropagation();
            //history.go(1);
            closeGallery('fromPopState');
        });
    } else {
        //Prevent back button
        history.pushState(null, null, window.location.href);
        window.addEventListener('popstate', function (e) {
            //history.go(1);
            e.stopPropagation();
            e.stopImmediatePropagation();
            closeGallery('fromPopState');
        });
    }

    if (galleryNext && galleryPrev) {
        // IE9, Chrome, Safari, Opera
        galleryContainer.addEventListener("mousewheel", listenWheelScroll, false);
        // Firefox
        galleryContainer.addEventListener("DOMMouseScroll", listenWheelScroll, false);
    }

    galleryThumbRow.addEventListener('mousedown', startGalleryDrag, false);
    galleryThumbRow.addEventListener('mouseup', endGalleryDrag, false);
    galleryThumbRow.addEventListener('mousemove', executeGalleryDrag, false);
    galleryThumbRow.addEventListener('mouseleave', endGalleryDrag, false);
    // galleryImgContainer.addEventListener('click', zoomGallery, false);
    // galleryImgContainer.addEventListener('mousedown', startZoomDrag, false);
    // galleryImgContainer.addEventListener('mouseup', endZoomDrag, false);
    // galleryImgContainer.addEventListener('mousemove', executeZoomDrag, false);
    // galleryImgContainer.addEventListener('mouseleave', endZoomDrag, false);
    window.addEventListener('resize', resizeGallery);
}

function setThumbRowScroll() {
    var thumbRowWidth;
    if (bigBankLastGallery) {
        thumbRowWidth = (galleryImgs.length - 1) * 84;
    } else {
        thumbRowWidth = galleryImgs.length * 84;
    }

    var thumbStickyRow = document.getElementById('thumbStickyRow');
    if (thumbStickyRow) {
        thumbRowWidth -= thumbStickyRow.clientWidth;
    }

    galleryThumbRow.setAttribute('style', 'width: ' + thumbRowWidth + 'px');
}

function closeGallery(ev) {
    mapViewTracker.closeGallery();
    galleryLoaded = false;

    if (popup) {
        if (popup.getAttribute('data-current') == 'thumbmap') {
            next(1);
        }

        if (popup.getAttribute('data-type') == 'hidden') {
            if (!pageImgContainer) {
                var firstId = allImgs.length > 0 ? allImgs[0].getAttribute('data-id') : null;
                if (firstId) {
                    currentImg = firstId;
                    popup.setAttribute('data-current', firstId);
                    popup.setAttribute('data-type', 'visible');
                }
            } else {
                goToFirst();
            }
        }
    }

    if (bigBankLastGallery) {
        goToFirst();
    }

    var mainElement = document.querySelector('.main');
    if (mainElement) {
        mainElement.classList.remove('hide2');
    }

    var footer = document.querySelector('.footer-strip');
    if (footer != undefined) {
        footer.classList.remove('hide2');
    }

    document.documentElement.classList.remove('noScroll');
    galleryContainer.classList.add('hide');

    var advertParentIframe = parent.document.getElementById('advertMapWrapper');
    if (advertParentIframe != undefined) {
        advertParentIframe.style.width = '';
        parent.fixAdvertBoxPosition();
        //history.go(-(window.history.length-1));
    }

    galleryZoomedIn = true;
    galleryImgContainer.click();

    // location.hash = '';
    history.replaceState('', document.title, originalUrl);

    if (galleryNext && galleryPrev) {
        // IE9, Chrome, Safari, Opera
        document.removeEventListener("mousewheel", listenWheelScroll);
        // Firefox
        document.removeEventListener("DOMMouseScroll", listenWheelScroll);
    }

    galleryImgContainer.innerHTML = '';

    window.addEventListener('resize', resizeGallery);

    loadSmallGalleryImage();
    if (ev !== 'fromPopState') {
        var advertParentIframe = parent.document.getElementById('advertMapWrapper');
        if (advertParentIframe != undefined) {
            history.back();
        }
    }

    if (typeof drawCrimeBackgroundColor === 'function') {
        drawCrimeBackgroundColor();
    }
    if (typeof drawHeatingBackgroundColor === 'function') {
        drawHeatingBackgroundColor();
    }
}

function toggleThumbs() {
    var closeThumbs = this.querySelector('.hide-thumbs');
    var openThumbs = this.querySelector('.show-thumbs');
    var thumbStickyRow = document.getElementById('thumbStickyRow');
    var photosWrapper = document.querySelector('.image-gallery-container .obj-photos');

    thumbContainer.classList.toggle('hidden');
    closeThumbs.classList.toggle('hide');
    openThumbs.classList.toggle('hide');
    if (thumbStickyRow) {
        thumbStickyRow.classList.toggle('hidden');
    }

    if (thumbContainer.classList.contains('hidden')) {
        photosWrapper.style.bottom = 0;
        photosWrapper.style.top = 0;
        thumbsOpen = false;
    } else {
        photosWrapper.style.top = '45px';
        photosWrapper.style.bottom = '84px';
        thumbsOpen = true;
    }

    if (galleryZoomedIn) {
        setGalleryImageScale();
        setZoomMaxDragValues();
        setZoomDrag();
    }
}

function showNextImg() {
    nextCounter++;

    if (nextTimer != null) {
        clearTimeout(nextTimer);
    }
    nextTimer = setTimeout(function () {
        next(nextCounter);
    }, 100);
}

function next(counter) {
    if (counter > 1) {
        counter = 1;
    }
    var id = currentImg;

    if (galleryLoaded) {
        var imgs = galleryImgs;
    } else {
        var imgs = pageImgs;
    }
    var nextElem;
    for (var i = 0; i < imgs.length; i++) {
        if (imgs[i].getAttribute('data-id') == id) {
            var pos = i + counter;
            if (pos > (imgs.length - 1)) {
                pos = 0 + (pos - imgs.length);
            }

            nextElem = imgs[pos];
            while (nextElem.getAttribute('data-type') === 'map'
                || nextElem.getAttribute('data-type') === 'directions'
                || nextElem.getAttribute('data-type') === 'streetview'
                || nextElem.getAttribute('data-type') === 'last_thumb'
            ) {
                // skip map when not in gallery mode
                pos++;
                if (pos > (imgs.length - 1)) {
                    pos = 0 + (pos - imgs.length);
                }
                nextElem = imgs[pos];
                if (!nextElem) {
                    return;
                }
            }
        }
    }
    nextCounter = 0;
    if (nextElem != undefined && nextElem.getAttribute('data-type') != 'directions') {
        nextElem.click();
    }
}

function goToLast() {
    if (galleryLoaded) {
        var imgs = galleryImgs;
    } else {
        var imgs = pageImgs;
    }

    var indexLast = hiddenCounter.getAttribute('data-hidden');

    nextElem = imgs[indexLast - 1];

    if (nextElem != undefined) {
        nextElem.click();
    }
}

function goToFirst() {
    if (galleryLoaded) {
        var imgs = galleryImgs;
    } else {
        var imgs = pageImgs;
    }

    nextElem = imgs[0];

    if (nextElem != undefined) {
        nextElem.click();
    }
}

function showPrevImg() {
    prevCounter++;

    if (prevTimer != null) {
        clearTimeout(prevTimer);
    }
    prevTimer = setTimeout(function () {
        prev(prevCounter);
    }, 100);
}

function prev(counter) {
    if (counter > 1) {
        counter = 1;
    }
    var id = currentImg;

    if (galleryLoaded) {
        var imgs = galleryImgs;
    } else {
        var imgs = pageImgs;
    }

    var prevElem;
    for (var i = 0; i < imgs.length; i++) {
        if (imgs[i].getAttribute('data-id') == id) {
            var pos = i - counter;
            if (pos < 0) {
                pos = imgs.length + pos;
            }
            prevElem = imgs[pos];

            // skip map when not in gallery mode, skip directions
            while (prevElem.getAttribute('data-type') === 'map'
                || prevElem.getAttribute('data-type') === 'directions'
                || prevElem.getAttribute('data-type') === 'streetview'
                || prevElem.getAttribute('data-type') === 'last_thumb'
            ) {
                pos--;
                if (pos < 0) {
                    pos = imgs.length + pos;
                }
                prevElem = imgs[pos];
            }
        }
    }
    prevCounter = 0;
    if (prevElem != undefined && prevElem.getAttribute('data-type') != 'directions') {
        prevElem.click();
    }
}

var mapIframe = null;
function showImageLarge(element, event, staticUrl) {
    if (element.id == 'thumbdirections') {
        return true;
    }

    if (event) {
        event.preventDefault();
    }

    if (element.getAttribute('data-id') == 'thumb3d') {
        galleryContainer.classList.add('tour3d');
    } else {
        galleryContainer.classList.remove('tour3d');
    }

    // var pageImgElement = pageContainer.querySelectorAll('.obj-photo-big, .obj-photo-big-map-static');
    var galleryImgElement = galleryContainer.querySelectorAll('.obj-photo-big, .obj-photo-big-map-static');
    var thumb = element.querySelector('.obj-thumb');
    if (!thumb) {
        var thumb = element.querySelector('.project-thumb');
    }
    var type = thumb.getAttribute('data-type');
    var elementId = element.getAttribute('data-id');
    var countTotal = document.getElementById('count-total');
    var countFrom = document.getElementById('count-from');
    var countShowNormal = document.getElementById('img-number-counter--count');
    var imgLarge = thumb.getAttribute('data-url');
    // var srcset = thumb.getAttribute('data-srcset');
    var imgMiddle = thumb.getAttribute('data-middle');

    if (window.devicePixelRatio < 1.5 && !type && imgMiddle) {
        imgLarge = imgMiddle;
    }

    if (event && type == 'map-static' && !galleryLoaded) {
        showImageGallery(event, 'thumbmap');
    }

    if (popup) {
        popup.setAttribute('data-current', elementId);
    }
    currentImg = elementId;

    if (galleryLoaded) {
        if (!gallerySlotView && document.querySelector('.gallery-banner__300-600')) {
            gallerySlotView = 5;
            var key = 'div-gpt-ad-1680693038182-0';
            googletag.cmd.push(function() {
                let slot = googletag.pubads().getSlots().filter(slot => slot.getSlotElementId() === key);
                if (slot.length === 0) {
                    googletag.defineSlot(
                        lazyZones[key]['unit'],
                        lazyZones[key]['sizes'],
                        key
                    ).addService(googletag.pubads());
                }
                googletag.display(key);
                slot = googletag.pubads().getSlots().filter(slot => slot.getSlotElementId() === key);
                googletag.pubads().refresh(slot);
            });

        }

        // gallerySlotView--; išjungas perkrovimas po 5 nuotraukos
        if (!type) {
            var imgGallery = element.getAttribute('href');
            var fullImageUrl = element.querySelector('.obj-thumb').getAttribute('data-full');
        } else if (type == 'map-static') {
            var imgGallery = element.getAttribute('data-href');
        } else {
            var imgGallery = element.querySelector('.obj-thumb').getAttribute('data-url');
        }

        if (bigBankLastGallery) {
            countTotal.innerHTML = onlyImages.length - 1;
        } else {
            countTotal.innerHTML = onlyImages.length;
        }
    }

    for (var i = 0; i < allImgs.length; i++) {
        if (allImgs[i].getAttribute('data-id') === elementId) {
            allImgs[i].classList.add('current');
        } else {
            allImgs[i].classList.remove('current');
        }
    }

    if (lastThumbId > 0) {
        for (var i = 0; i < pageImgs.length; i++) {
            if (pageImgs[i].getAttribute('data-id') === elementId) {
                if (i > lastThumbId && elementId != 'thumbvideo' && elementId != 'thumb3d') {
                    pageImgs[lastThumbId].classList.add('current');
                } else {
                    pageImgs[lastThumbId].classList.remove('current');
                }
            }
        }
    }

    var elemIndex = 0;
    for (var i = 0; i < galleryImgs.length; i++) {
        if (galleryImgs[i].getAttribute('data-id') == elementId) {
            elemIndex = i;
            if (bigBankLastGallery) {
                if (i + 1 == galleryImgs.length) {
                    countFrom.innerHTML = i;
                } else {
                    countFrom.innerHTML = i + 1;
                }
            } else {
                countFrom.innerHTML = i + 1;
            }

            if (countShowNormal) {
                countShowNormal.innerHTML = countFrom.innerHTML;
            }

            if (popup) {
                if (hiddenCounter && (i + 1) > hiddenCounter.getAttribute('data-hidden')) {
                    popup.setAttribute('data-type', 'hidden');
                } else {
                    popup.setAttribute('data-type', 'visible');
                }
            }
        }
    }

    if (galleryNext) {
        galleryNext.classList.remove('half');
    }

    if (galleryPrev) {
        galleryPrev.classList.remove('half');
    }

    if (!type || (type == 'map-static' && !galleryLoaded)) {
        if (!type) {
            type = '';
        } else {
            type = '-' + type;
        }

        if (pageImgContainer != undefined) {
            if (!galleryLoaded) {
                loadSmallGalleryImage();
                // if (pageImgElement.length == 0) {
                //     pageImgContainer.innerHTML = '<img class="obj-photo-big' + type + '" src="'
                //         + staticUrl + '/static/img/indicator.gif"/>';
                // } else {
                //     pageImgElement[0].setAttribute('src', staticUrl + '/static/img/indicator.gif');
                //     pageImgElement[0].className = 'obj-photo-big' + type;
                // }
                //
                // var img = new Image();
                //
                // if (type === '-map-static') {
                //     mapViewTracker.loadMap();
                // } else {
                //     mapViewTracker.loadOther();
                // }
                //
                // img.onload = function () {
                //     if (pageImgElement.length == 0) {
                //         pageImgContainer.innerHTML = '<img class="obj-photo-big' + type + '" src="' + imgLarge + '"/>';
                //     } else {
                //         pageImgElement[0].setAttribute('src', imgLarge);
                //         pageImgElement[0].className = 'obj-photo-big' + type;
                //         if (srcset) {
                //             // pageImgElement[0].setAttribute('srcset', srcset);
                //         }
                //     }
                // };
                // img.src = imgLarge;
            }
        } else {
            if (!galleryLoaded && event) {
                showImageGallery(event);
            }
        }

        if (galleryLoaded) {
            var img = new Image();

            img.onload = function () {
                if (galleryImgElement.length == 0) {
                    saveMapIframe();
                    galleryImgContainer.innerHTML = '<img class="obj-photo-big' + type + '" src="' + imgGallery + '"/>';
                } else {
                    galleryImgElement[0].setAttribute('src', imgGallery);
                    galleryImgElement[0].className = 'obj-photo-big' + type;
                }
                if (galleryImgElement.length == 0) {
                    var image = galleryImgContainer.querySelector('.obj-photo-big');
                } else {
                    var image = galleryImgElement[0];
                }
                image.setAttribute('data-height', this.height);
                image.setAttribute('data-width', this.width);
                if (fullImageUrl) {
                    image.setAttribute('data-full', fullImageUrl);
                }

                galleryImgContainer.classList.add('animate');
                image.addEventListener('click', zoomGallery, false);
                image.addEventListener('mousedown', startZoomDrag, false);
                image.addEventListener('mouseup', endZoomDrag, false);
                image.addEventListener('mousemove', executeZoomDrag, false);
                image.addEventListener('mouseleave', endZoomDrag, false);
                if (!firstGalleryLoad) {
                    galleryZoomedIn = true;
                }
                image.click();
            };
            img.src = imgGallery;

            if (bigBankLastGallery) {
                if (element.getAttribute('data-id') === 'thumbbigbank') {
                    document.querySelector('.bigbank-last-gallery__opacity').classList.remove('hide');
                    document.querySelector('.bigbank-last-gallery__wrapper').classList.remove('hide');
                    document.querySelector('.bigbank-last-gallery__akcija').classList.remove('hide');
                    document.querySelector('.obj-photos-control').classList.add('bigbank');
                } else {
                    document.querySelector('.bigbank-last-gallery__opacity').classList.add('hide');
                    document.querySelector('.bigbank-last-gallery__wrapper').classList.add('hide');
                    document.querySelector('.bigbank-last-gallery__akcija').classList.add('hide');
                    document.querySelector('.obj-photos-control').classList.remove('bigbank');
                }
            }
        }
    } else if (type == 'map-static' && galleryLoaded) {
        mapViewTracker.loadMapBig();
        if (galleryNext) {
            galleryNext.classList.add('half');
        }

        if (galleryPrev) {
            galleryPrev.classList.add('half');
        }

        if (galleryLoaded) {
            if (mapIframe === null) {
                mapIframe = document.createElement("iframe");
                mapIframe.setAttribute("src", imgGallery);
                iframeBuffer.appendChild(mapIframe);
            }
            galleryImgContainer.innerHTML = '';
            galleryImgContainer.classList.add('hide');
            iframeBuffer.classList.add('obj-img');
            iframeBuffer.classList.remove('hide');
        }
        if (bigBankLastGallery) {
            document.querySelector('.bigbank-last-gallery__opacity').classList.add('hide');
            document.querySelector('.bigbank-last-gallery__wrapper').classList.add('hide');
            document.querySelector('.obj-photos-control').classList.remove('bigbank');
        }
    } else if (type == 'video') {
        mapViewTracker.loadOther();
        if (pageImgContainer) {
            pageImgContainer.classList.remove('obj-img--loading');
            pageImgContainer.innerHTML = imgLarge;
            pageImgContainer.classList.add('iframe-narrow');
        }
        if (galleryLoaded) {
            saveMapIframe();
            galleryImgContainer.innerHTML = imgLarge;
            galleryImgContainer.classList.add('iframe-narrow');
        }
        if (bigBankLastGallery) {
            document.querySelector('.bigbank-last-gallery__opacity').classList.add('hide');
            document.querySelector('.bigbank-last-gallery__wrapper').classList.add('hide');
            document.querySelector('.obj-photos-control').classList.remove('bigbank');
        }
    } else if (type == '3d') {
        mapViewTracker.loadOther();
        if (pageImgContainer) {
            pageImgContainer.classList.remove('obj-img--loading');
            pageImgContainer.innerHTML = imgLarge;
            pageImgContainer.classList.remove('iframe-narrow');
        }
        if (galleryLoaded) {
            saveMapIframe();
            galleryImgContainer.innerHTML = imgLarge;
            galleryImgContainer.classList.remove('iframe-narrow');
        }
        if (bigBankLastGallery) {
            document.querySelector('.bigbank-last-gallery__opacity').classList.add('hide');
            document.querySelector('.bigbank-last-gallery__wrapper').classList.add('hide');
            document.querySelector('.obj-photos-control').classList.remove('bigbank');
        }
    }

    if (galleryLoaded) {

        if (!firstGalleryLoad) {
            galleryZoomedIn = true;
        }
        scrollGallery(elemIndex);

        history.replaceState(undefined, undefined, '#gallery-' + elementId);

        firstGalleryLoad = false;
    }

    return false;
}

function loadSmallGalleryImage() {
    var element = null;
    for (var i = 0; i < pageImgs.length; i++) {
        if (pageImgs[i].getAttribute('data-id') === currentImg) {
            element = pageImgs[i];
        }
    }
    var thumb = element.querySelector('.obj-thumb');
    if (!thumb) {
        var thumb = element.querySelector('.project-thumb');
    }
    var type = thumb.getAttribute('data-type');
    var pageImgElement = pageContainer.querySelectorAll('.obj-photo-big, .obj-photo-big-map-static');
    var pageImgNode = pageImgElement.length ? pageImgElement[0] : null;
    var imgLarge = thumb.getAttribute('data-url');
    var imgMiddle = thumb.getAttribute('data-middle');

    if (window.devicePixelRatio < 1.5 && !type && imgMiddle) {
        imgLarge = imgMiddle;
    }
    if (!type) {
        type = '';
    } else {
        type = '-' + type;
    }

    if (pageImgContainer && type === '') {
        pageImgContainer.classList.add('obj-img--loading');
    }

    if (pageImgNode) {
        if (!pageImgNode.getAttribute('src')) {
            pageImgNode.className = 'obj-photo-big' + type + ' obj-photo-big-leader';
        }
    } else if (pageImgContainer) {
        pageImgNode = document.createElement('img');
        pageImgNode.className = 'obj-photo-big' + type + ' obj-photo-big-leader';
        var altText = thumb.getAttribute('alt');
        if (altText) {
            pageImgNode.setAttribute('alt', altText);
        }
        var titleText = thumb.getAttribute('title');
        if (titleText) {
            pageImgNode.setAttribute('title', titleText);
        }
        pageImgContainer.innerHTML = '';
        pageImgContainer.appendChild(pageImgNode);
    }

    var img = new Image();

    if (type === '-map-static') {
        mapViewTracker.loadMap();
    } else {
        mapViewTracker.loadOther();
    }

    if (type === '') {
        img.onload = function () {
            if (pageImgNode) {
                pageImgNode.setAttribute('src', imgLarge);
                pageImgNode.className = 'obj-photo-big' + type;
            }
            if (pageImgContainer) {
                pageImgContainer.classList.remove('obj-img--loading');
            }
        };
        img.onerror = function () {
            if (pageImgContainer) {
                pageImgContainer.classList.remove('obj-img--loading');
            }
        };
        img.src = imgLarge;
    } else {
        if (pageImgContainer) {
            pageImgContainer.classList.remove('obj-img--loading');
            pageImgContainer.innerHTML = imgLarge;
        }
    }
}

function saveMapIframe() {
    if (mapIframe === null) {
        return;
    }

    if (galleryImgContainer.classList.contains('hide')) {
        iframeBuffer.classList.add('hide');
        galleryImgContainer.classList.remove('hide');
    }
}

function listenKeyboard(event) {
    if (event.keyCode == 37) {
        galleryPrev.click();
    }
    else if (event.keyCode == 39) {
        galleryNext.click();
    }
    if (galleryLoaded) {
        if (event.keyCode == 27) {
            history.back();
        }
    }
}

function listenWheelScroll(event) {
//            var event = window.event || event; // old IE support
    var scroll = event.wheelDelta;
    if (scroll == undefined) {
        scroll = event.detail;

        if (scroll > 0) {
            galleryNext.click();
        } else {
            galleryPrev.click();
        }
    } else {
        if (scroll < 0) {
            galleryNext.click();
        } else {
            galleryPrev.click();
        }
    }
}

function startGalleryDrag(event) {
    event.stopPropagation();
    event.preventDefault();

    thumbContainer.style.scrollBehavior = 'auto';

    galleryDraged = true;
    dragoffset = event.pageX;
}

function endGalleryDrag(event) {
    event.stopPropagation();
    event.preventDefault();

    thumbContainer.style.scrollBehavior = 'smooth';

    galleryDraged = false;
}

function executeGalleryDrag(event) {
    if (galleryDraged) {
        if (event.pageX > 0) {
            var pos = (event.pageX - dragoffset);
            dragoffset = event.pageX;
            thumbContainer.scrollLeft -= pos*2;
        }
    }
}

function scrollGallery(index) {
    var middleScroll = thumbContainer.clientWidth / 2;
    var pos = index * 80 - middleScroll;
    thumbContainer.scrollLeft = pos;
}

function zoomGallery(event) {
    if (galleryZoomDraged) {
        galleryZoomDraged = false;
        return false;
    }

    // var img = this.querySelector('.obj-photo-big');
    var img = this;
    var normalImg = document.querySelector('.obj-photo-normal');
    if (!normalImg) {
        normalImg = new Image();

        galleryImgContainer.appendChild(normalImg);
        normalImg.src = img.src;
        normalImg.className = 'obj-photo-normal hide';
        normalImg.setAttribute('data-height', img.getAttribute('data-height'));
        normalImg.setAttribute('data-width', img.getAttribute('data-width'));
        normalImg.setAttribute('data-full', img.getAttribute('data-full'));
    } else {
        normalImg.src = img.src;
    }
    let scaledImageCenter =  {
        x: this.clientWidth / 2,
        y: this.clientHeight /2
    };
    var imagePosition = event.target.getBoundingClientRect();
    var imagePositionX = event.clientX - imagePosition.left;
    var imagePositionY = event.clientY - imagePosition.top;

    if (galleryZoomedIn) {
        galleryContainer.classList.remove('zoomin');

        galleryImgContainer.style.transform = 'scale(1)';
        galleryImgContainer.classList.add('animate');

        galleryZoomedIn = false;
        dragZoomPos = {
            x: 0,
            y: 0
        };
    } else {
        var fullImg = new Image();
        fullImg.onload = function () {
            img.setAttribute('data-height', this.height);
            img.setAttribute('data-width', this.width);
            img.setAttribute('data-full', img.getAttribute('data-full'));
            img.src = img.getAttribute('data-full');

            setGalleryImageScale();
            setZoomMaxDragValues();

            dragZoomPos = {
                x: scaledImageCenter.x - imagePositionX,
                y: scaledImageCenter.y - imagePositionY
            };
            if (dragZoomPos.x < posXMax.right) {
                dragZoomPos.x = posXMax.right;
            }
            if (dragZoomPos.x > posXMax.left) {
                dragZoomPos.x = posXMax.left;
            }
            if (dragZoomPos.y < posYMax.bottom) {
                dragZoomPos.y = posYMax.bottom;
            }
            if (dragZoomPos.y > posYMax.top) {
                dragZoomPos.y = posYMax.top;
            }

            if (galleryImageScale > 1) {
                galleryContainer.classList.add('zoomin');
                galleryImgContainer.style.transform = 'scale(' + galleryImageScale + ') translate3d('+ dragZoomPos.x + 'px, ' + dragZoomPos.y + 'px, 0)';

                galleryZoomedIn = true;
            }
        };
        fullImg.src = img.getAttribute('data-full');
    }
}

function setGalleryImageScale() {
    var img = galleryImgContainer.querySelector('.obj-photo-big');
    if (img == undefined) {
        return;
    }
    var width = img.getAttribute('data-width');
    var height = img.getAttribute('data-height');
    var widthRatio = img.clientWidth / width;
    var heightRatio = img.clientHeight / height;

    var galleryImageScaleOld = galleryImageScale;

    if (heightRatio > widthRatio) {
        galleryImageScale = width / img.clientWidth;
    } else {
        galleryImageScale = height / img.clientHeight;
    }

    var scaleDiff = 1;
    if (galleryImageScaleOld != 0) {
        if (galleryImageScaleOld < galleryImageScale) {
            scaleDiff = galleryImageScale / galleryImageScaleOld;
            dragZoomPos.x = dragZoomPos.x / scaleDiff;
        } else {
            scaleDiff = galleryImageScaleOld / galleryImageScale;
            dragZoomPos.x = dragZoomPos.x * scaleDiff;
        }
    }
}

function resizeGallery() {
    setThumbRowScroll();

    if (galleryZoomedIn) {
        setGalleryImageScale();
        setZoomMaxDragValues();
        setZoomDrag();
    }
}

function startZoomDrag(event) {
    event.stopPropagation();
    event.preventDefault();

    if (!galleryZoomedIn) {
        return false;
    }

    galleryZoomDragStart = true;

    dragZoomOffset.x = event.pageX - dragZoomPos.x;
    dragZoomOffset.y = event.pageY - dragZoomPos.y;

    setZoomMaxDragValues();
    galleryImgContainer.classList.remove('animate');
}

function setZoomMaxDragValues() {
    zoomDragedImage = galleryContainer.querySelector('.obj-photo-big');

    if (zoomDragedImage) {
        var xMax = (parseFloat(zoomDragedImage.getAttribute('data-width')) - (galleryImgContainer.innerWidth || galleryImgContainer.clientWidth)) / 2 / galleryImageScale;
        var yMax = (parseFloat(zoomDragedImage.getAttribute('data-height')) - (galleryImgContainer.innerHeight || galleryImgContainer.clientHeight)) / 2 / galleryImageScale;

        if (xMax > 0) {
            posXMax.left = xMax;
            posXMax.right = -xMax;
        } else {
            posXMax.left = 0;
            posXMax.right = 0;
        }
        if (yMax > 0) {
            posYMax.top = yMax;
            posYMax.bottom = -yMax;
        } else {
            posYMax.top = 0;
            posYMax.bottom = 0;
        }

        if (!thumbsOpen) {
            if (yMax > 0) {
                posYMax.top = posYMax.top + (45 / galleryImageScale);
                posYMax.bottom = posYMax.bottom - (25 / galleryImageScale);
            }
        }
    }
}

function executeZoomDrag(event) {
    if (galleryZoomDragStart) {
        var posX = event.pageX - dragZoomOffset.x;
        var posY = event.pageY - dragZoomOffset.y;

        dragZoomPos.x = posX;
        dragZoomPos.y = posY;

        setZoomDrag();

        galleryZoomDraged = true;
    }
}

function setZoomDrag() {
    if (galleryImageScale > 1) {
        galleryImgContainer.style.transform = 'scale(' + galleryImageScale + ') translate3d(' + dragZoomPos.x + 'px, ' + dragZoomPos.y + 'px, 0)';
    }
}

function endZoomDrag(event) {
    event.stopPropagation();
    event.preventDefault();

    if (galleryZoomDragStart == true) {
        galleryImgContainer.classList.add('animate');

        if (dragZoomPos.x < posXMax.right) {
            dragZoomPos.x = posXMax.right;
        }
        if (dragZoomPos.x > posXMax.left) {
            dragZoomPos.x = posXMax.left;
        }
        if (dragZoomPos.y < posYMax.bottom) {
            dragZoomPos.y = posYMax.bottom;
        }
        if (dragZoomPos.y > posYMax.top) {
            dragZoomPos.y = posYMax.top;
        }

        setZoomDrag();
    }

    galleryZoomDragStart = false;
}

// ie fix
if (!("classList" in document.documentElement) && Object.defineProperty && typeof HTMLElement !== 'undefined') {
    Object.defineProperty(HTMLElement.prototype, 'classList', {
        get: function() {
            var self = this;
            function update(fn) {
                return function(value) {
                    var classes = self.className.split(/\s+/),
                        index = classes.indexOf(value);

                    fn(classes, index, value);
                    self.className = classes.join(" ");
                }
            }

            var ret = {
                add: update(function(classes, index, value) {
                    ~index || classes.push(value);
                }),

                remove: update(function(classes, index) {
                    ~index && classes.splice(index, 1);
                }),

                toggle: update(function(classes, index, value) {
                    ~index ? classes.splice(index, 1) : classes.push(value);
                }),

                contains: function(value) {
                    return !!~self.className.split(/\s+/).indexOf(value);
                },

                item: function(i) {
                    return self.className.split(/\s+/)[i] || null;
                }
            };

            Object.defineProperty(ret, 'length', {
                get: function() {
                    return self.className.split(/\s+/).length;
                }
            });

            return ret;
        }
    });
}

var mapViewTracker = (function () {
    var mapLoaded = false;
    var mapBig = 0;
    var loadStartTime = null;
    var mapClicked = 0;

    window.addEventListener("beforeunload", function (event) {
        mapViewTracker.loadOther();
    });

    function loadMap() {
        mapLoaded = true;
        loadStartTime = Date.now();
    }

    function loadMapBig() {
        if (mapLoaded) {
            mapClicked = 1;
        }

        loadMap();
        mapBig = 1;
    }

    function loadOther() {
        if (!mapLoaded) return;

        var timeDiff = Date.now() - loadStartTime;
        logTimeSpent(timeDiff);

        mapLoaded = false;
        loadStartTime = null;
        mapClicked = 0;
    }

    function closeGallery() {
        loadOther();
        mapBig = 0;
    }

    // private functions

    function logTimeSpent(timeDiff) {
        //jx.load('/static/tmp/log_map_time.php?time='+timeDiff+'&clicked='+mapClicked+'&big='+mapBig);
    }

    return {
        loadMap: loadMap,
        loadMapBig: loadMapBig,
        loadOther: loadOther,
        closeGallery: closeGallery
    };
})();
