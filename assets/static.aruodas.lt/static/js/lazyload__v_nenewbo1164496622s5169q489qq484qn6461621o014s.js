var noJsElements = document.querySelectorAll('.no-js');
noJsElements.forEach(function(noJsElement) {
    noJsElement.classList.remove('no-js');
});

function loadLazyImages() {
    var lazyImages = [].slice.call(document.querySelectorAll("img.lazyload"));
    if ("IntersectionObserver" in window) {
        let lazyImageObserver = new IntersectionObserver(function(entries, observer) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting || entry.isVisible) {
                    let lazyImage = entry.target;
                    lazyImage.src = lazyImage.dataset.src;
                    if (lazyImage.dataset.srcset) {
                        lazyImage.srcset = lazyImage.dataset.srcset;
                    }
                    lazyImage.classList.remove("lazyload");
                    lazyImageObserver.unobserve(lazyImage);
                    if (lazyImage.classList.contains('impression-log-class')) {
                        let objId = lazyImage.dataset.objid;
                        let advId = lazyImage.dataset.id;
                        if (typeof logImpressionViewInList === 'function') {
                            logImpressionViewInList(objId, advId, 0);
                        }
                    }
                }
            });
        },
            {rootMargin: '300px'}
        );

        lazyImages.forEach(function(lazyImage) {
            lazyImageObserver.observe(lazyImage);
        });
    } else {
        let active = false;
        const lazyLoad = function() {
            if (active === false) {
                active = true;

                setTimeout(function() {
                    lazyImages.forEach(function(lazyImage) {
                        if ((lazyImage.getBoundingClientRect().top <= window.innerHeight && lazyImage.getBoundingClientRect().bottom >= 0) && getComputedStyle(lazyImage).display !== "none") {
                            lazyImage.src = lazyImage.dataset.src;
                            if (lazyImage.dataset.srcset) {
                                lazyImage.srcset = lazyImage.dataset.srcset;
                            }
                            lazyImage.classList.remove("lazyload");

                            lazyImages = lazyImages.filter(function(image) {
                                return image !== lazyImage;
                            });

                            if (lazyImages.length === 0) {
                                document.removeEventListener("scroll", lazyLoad);
                                window.removeEventListener("resize", lazyLoad);
                                window.removeEventListener("orientationchange", lazyLoad);
                            }

                            if (lazyImage.classList.contains('impression-log-class')) {
                                let objId = lazyImage.dataset.objid;
                                let advId = lazyImage.dataset.id;
                                if (typeof logImpressionViewInList === 'function') {
                                    logImpressionViewInList(objId, advId, 0);
                                }
                            }
                        }
                    });

                    active = false;
                }, 200);
            }
        };

        document.addEventListener("scroll", lazyLoad);
        window.addEventListener("resize", lazyLoad);
        window.addEventListener("orientationchange", lazyLoad);
        lazyLoad();
    }
}
document.addEventListener("DOMContentLoaded", function() {
    loadLazyImages();
});
