// DraggableMap class
class DraggableMap {
    constructor(container, img, lat = null, lng = null) {
        this.container = container;
        this.img = img;

        // New properties for click detection
        this.lat = lat;
        this.lng = lng;
        this.clickThreshold = 3;
        this.startX = 0;
        this.startY = 0;

        this.isDragging = false;
        this.hasStarted = false;
        this.lastTouchEndTime = 0;
        this.currentX = 0;
        this.currentY = 0;
        this.initialX = 0;
        this.initialY = 0;
        this.lastTouch = null;
        this.isRetina = true;
        this.startedOnButton = false;
        this.mapScrollDisabled = false;
        this.mapScrollUnlockDelay = 500;
        this.mapScrollUnlockTimer = null;

        // Bind methods
        this.handleStart = this.handleStart.bind(this);
        this.handleMove = this.handleMove.bind(this);
        this.handleEnd = this.handleEnd.bind(this);

        this.setupEvents();
    }

    setupEvents() {
        // Touch events
        this.container.addEventListener('touchstart', this.handleStart, { passive: false });
        window.addEventListener('touchmove', this.handleMove, { passive: false });
        window.addEventListener('touchend', this.handleEnd);
        window.addEventListener('touchcancel', this.handleEnd);

        // Mouse events
        this.container.addEventListener('mousedown', this.handleStart);
        window.addEventListener('mousemove', this.handleMove);
        window.addEventListener('mouseup', this.handleEnd);

        // Image load event
        this.img.addEventListener('load', () => {
            this.setImageSize();
            this.centerImage();
        });

        // Prevent default behaviors
        this.container.addEventListener('dragstart', (e) => e.preventDefault());
        this.img.addEventListener('dragstart', (e) => e.preventDefault());

        window.addEventListener('scroll', () => {
            this.disableMapScroll();
        }, { passive: true });
    }

    disableMapScroll() {
        this.mapScrollDisabled = true;
        this.container.style.touchAction = 'pan-y';
        this.container.classList.add('map-passthrough');
        this.isDragging = false;
        this.hasStarted = false;
        this.lastTouch = null;
        this.container.classList.remove('dragging');

        clearTimeout(this.mapScrollUnlockTimer);
        this.mapScrollUnlockTimer = setTimeout(() => {
            this.mapScrollDisabled = false;
            this.container.style.touchAction = '';
            this.container.classList.remove('map-passthrough');
        }, this.mapScrollUnlockDelay);
    }

    handleStart(e) {
        if (!this.img.src) {
            return;
        }
        if (this.mapScrollDisabled) {
            return;
        }
        if (e.type === 'mousedown' && Date.now() - this.lastTouchEndTime < 500) {
            return;
        }
        this.startedOnButton = !!(e.target && (e.target.closest('button') || e.target.closest('.map-button-container')));
        e.preventDefault();

        this.isDragging = false;
        this.hasStarted = true;
        this.container.classList.add('dragging');

        let clientX, clientY;

        if (e.type === 'touchstart') {
            this.lastTouch = e.touches[0];
            clientX = this.lastTouch.clientX;
            clientY = this.lastTouch.clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }

        // Record the start position for click detection
        this.startX = clientX;
        this.startY = clientY;

        this.initialX = clientX - this.currentX;
        this.initialY = clientY - this.currentY;
    }

    handleMove(e) {
        if (!this.hasStarted) {
            return;
        }

        if (this.mapScrollDisabled) {
            this.isDragging = false;
            this.hasStarted = false;
            this.lastTouch = null;
            this.container.classList.remove('dragging');
            return;
        }

        e.preventDefault();

        let clientX, clientY;

        if (e.type === 'touchmove') {
            this.lastTouch = e.touches[0];
            clientX = this.lastTouch.clientX;
            clientY = this.lastTouch.clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }

        const dx = Math.abs(clientX - this.startX);
        const dy = Math.abs(clientY - this.startY);
        if (!this.isDragging && (dx > this.clickThreshold || dy > this.clickThreshold)) {
            this.isDragging = true;
        }

        if (!this.isDragging) {
            return;
        }

        let newX = clientX - this.initialX;
        let newY = clientY - this.initialY;

        const bounds = this.getBounds();

        newX = Math.min(Math.max(newX, bounds.minX), bounds.maxX);
        newY = Math.min(Math.max(newY, bounds.minY), bounds.maxY);

        this.currentX = newX;
        this.currentY = newY;
        this.updateImagePosition();
    }

    handleEnd(e) {
        if (!this.hasStarted) {
            return;
        }

        // Check if the click originated from a button or interactive element
        // to prevent the map container from hijacking the click
        if (e && e.target && e.target.closest('button, .distance-item, a')) {
            this.hasStarted = false;
            this.isDragging = false;
            this.container.classList.remove('dragging');
            return;
        }

        this.isDragging = false;
        this.container.classList.remove('dragging');
        this.lastTouch = null;
        this.hasStarted = false;
        if (e && (e.type === 'touchend' || e.type === 'touchcancel')) {
            this.lastTouchEndTime = Date.now();
        }

        let endX = this.startX;
        let endY = this.startY;

        if (e && e.type === 'mouseup') {
            endX = e.clientX;
            endY = e.clientY;
        } else if (e && e.type === 'touchend' && e.changedTouches && e.changedTouches.length > 0) {
            endX = e.changedTouches[0].clientX;
            endY = e.changedTouches[0].clientY;
        }

        const deltaX = Math.abs(endX - this.startX);
        const deltaY = Math.abs(endY - this.startY);

        if (deltaX < this.clickThreshold && deltaY < this.clickThreshold && !this.startedOnButton) {
            // This was a click/tap on the map (not on a button)
            if (this.lat !== null && this.lng !== null) {
                const link = document.createElement('a');
                link.href = `https://www.google.com/maps/search/?api=1&query=${this.lat},${this.lng}`;
                link.target = '_blank';
                link.click();
            }
        }
    }

    getBounds() {
        const containerRect = this.container.getBoundingClientRect();
        const displayWidth = this.isRetina ? this.img.naturalWidth / 2 : this.img.naturalWidth;
        const displayHeight = this.isRetina ? this.img.naturalHeight / 2 : this.img.naturalHeight;

        return {
            minX: containerRect.width - displayWidth,
            maxX: 0,
            minY: containerRect.height - displayHeight,
            maxY: 0
        };
    }

    setImageSize() {
        if (this.isRetina) {
            this.img.style.width = `${this.img.naturalWidth / 2}px`;
            this.img.style.height = `${this.img.naturalHeight / 2}px`;
        } else {
            this.img.style.width = `${this.img.naturalWidth}px`;
            this.img.style.height = `${this.img.naturalHeight}px`;
        }
    }

    updateImagePosition() {
        this.img.style.transform = `translate3d(${this.currentX}px, ${this.currentY}px, 0)`;
    }

    centerImage() {
        const containerRect = this.container.getBoundingClientRect();
        const displayWidth = this.isRetina ? this.img.naturalWidth / 2 : this.img.naturalWidth;
        const displayHeight = this.isRetina ? this.img.naturalHeight / 2 : this.img.naturalHeight;

        this.currentX = (containerRect.width - displayWidth) / 2;
        this.currentY = (containerRect.height - displayHeight) / 2;

        this.updateImagePosition();
    }

    updateImage(src, isRetina = false) {
        this.isRetina = isRetina;
        this.img.src = src;
    }

    updateContainerSize(width, height) {
        this.container.style.width = `${width}px`;
        this.container.style.height = `${height}px`;
        if (this.img.src) {
            this.centerImage();
        }
    }
}

class MapKitScrollLock {
    constructor(container) {
        this.container = container;
        this.mapScrollUnlockDelay = 500;
        this.mapScrollUnlockTimer = null;
        this.onScroll = this.onScroll.bind(this);
        window.addEventListener('scroll', this.onScroll, { passive: true });
    }

    onScroll() {
        this.disableMapScroll();
    }

    disableMapScroll() {
        clearTimeout(this.mapScrollUnlockTimer);
        this.container.classList.add('map-passthrough');
        this.container.style.touchAction = 'pan-y';
        this.mapScrollUnlockTimer = setTimeout(() => {
            this.container.classList.remove('map-passthrough');
            this.container.style.touchAction = '';
        }, this.mapScrollUnlockDelay);
    }
}

// MapDisplay class
const SELECTED_CATEGORY_KEY = 'selectedDistanceCategory';
class MapDisplay {
    constructor(rootElement, staticMapSrc, labels, objTypeId, advId, mobile, lat, lng, onDistancesLoaded, onHideAll) {
        this.rootElement = rootElement;
        this.staticMapSrc = staticMapSrc;
        this.labels = labels;
        this.objTypeId = objTypeId;
        this.advId = advId;
        this.mobile = mobile;
        this.lat = lat;
        this.lng = lng;
        this.onDistancesLoaded = onDistancesLoaded;
        this.onHideAll = onHideAll;

        this.mapContainer = rootElement.querySelector('#mapContainer');
        this.mapImage = rootElement.querySelector('#mapImage');

        this.isRetina = true;
        this.categoriesData = {};

        this.distancesGrid = this.rootElement.querySelector('.distances-grid');
        this.locationsList = this.rootElement.querySelector('.locations-list');

        // Initialize DraggableMap only when we have both container and static image (non-MapKit mode)
        if (this.mapContainer && this.mapImage) {
            this.draggableMap = new DraggableMap(this.mapContainer, this.mapImage, this.lat, this.lng);
        }

        // Directions and Street View buttons open Google Maps links; attach whenever map container exists (MapKit and static)
        // Use only 'click' so one tap does not fire both touchend and click (which would open two links on touch devices)
        if (this.mapContainer) {
            this.directionsBtn = rootElement.querySelector('#directionsBtn');
            if (this.directionsBtn) {
                this.directionsBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    if (this.draggableMap && this.draggableMap.isDragging) {
                        return;
                    }
                    this.openDirections(this.lat, this.lng);
                });
            }

            this.streetViewBtn = rootElement.querySelector('#streetViewBtn');
            if (this.streetViewBtn) {
                this.streetViewBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    if (this.draggableMap && this.draggableMap.isDragging) {
                        return;
                    }
                    this.openStreetView(this.lat, this.lng);
                });
            }
        }

        this.initialize();
    }

    async initialize() {
        this.hideDistancesGrid();

        // Fetch categories data via AJAX
        try {
            this.categoriesData = await this.fetchCategoriesData(this.objTypeId, this.advId);
            this.updateDistancesGrid();
        } catch (error) {
            console.error('Error loading categories data:', error);
        }

        // Add this block to remove the container if no distances and no static map
        if (Object.keys(this.categoriesData).length === 0 && !this.staticMapSrc) {
            const container = this.rootElement.querySelector('.static-map-distances-container');
            if (container) {
                container.remove();
                if (typeof this.onHideAll === 'function') {
                    this.onHideAll();
                }
            }
            return;
        } else if (Object.keys(this.categoriesData).length === 0) {
            if (this.locationsList) {
                this.locationsList.remove();
            }
            if (this.distancesGrid) {
                this.distancesGrid.remove();
            }
            return;
        }

        this.showDistancesGrid();
    }

    hideDistancesGrid() {
        this.distancesGrid.style.display = 'none';
    }

    showDistancesGrid() {
        this.distancesGrid.style.display = 'flex';
    }

    async fetchCategoriesData(objTypeId, advertId) {
        const response = await fetch(`/ajax/getAdvertStatistics/?objTypeId=${objTypeId}&advertId=${advertId}&type=json`);
        if (!response.ok) {
            throw new Error('Failed to fetch categories data');
        }
        return response.json();
    }

    updateDistancesGrid() {
        this.distancesGrid.innerHTML = '';

        // Create scroll structure: [back-btn] [tabs-wrapper] [next-btn]
        var backBtn = document.createElement('button');
        backBtn.className = 'distances-scroll-btn distances-scroll-btn--back';
        backBtn.innerHTML = '<img src="/static/svg/object/arrow_next.svg" alt="">';
        backBtn.type = 'button';
        backBtn.setAttribute('aria-label', 'Scroll left');

        var tabsWrapper = document.createElement('div');
        tabsWrapper.className = 'distances-tabs-wrapper';

        var nextBtn = document.createElement('button');
        nextBtn.className = 'distances-scroll-btn distances-scroll-btn--next';
        nextBtn.innerHTML = '<img src="/static/svg/object/arrow_next.svg" alt="">';
        nextBtn.type = 'button';
        nextBtn.setAttribute('aria-label', 'Scroll right');

        this.distancesGrid.appendChild(backBtn);
        this.distancesGrid.appendChild(tabsWrapper);
        this.distancesGrid.appendChild(nextBtn);

        let firstCategory = null;
        let savedCategory = localStorage.getItem(SELECTED_CATEGORY_KEY);
        let categoryToActivate = null;

        if (savedCategory && this.categoriesData[savedCategory]) {
            categoryToActivate = savedCategory;
        }

        Object.entries(this.categoriesData).forEach(([category, locations], index) => {
            if (locations.length > 0) {
                if (firstCategory === null) {
                    firstCategory = category;
                }

                const closest = locations.reduce((min, loc) => {
                    const distance = parseInt(loc.distance.replace(' m', ''), 10);
                    return distance < min ? distance : min;
                }, Infinity);

                const isActive = category === categoryToActivate || (categoryToActivate === null && index === 0);

                const tab = document.createElement('div');
                tab.className = `distance-item${isActive ? ' active' : ''}`;
                tab.setAttribute('data-category', category);
                tab.innerHTML = `
                    <div class="distance-icon"></div>
                    <div class="distance-info">
                        <div class="distance-label">${this.getCategoryLabel(category)}</div>
                        <div class="distance-value">~ ${this.convertDistance(`${closest} m`)}</div>
                    </div>
                `;

                tabsWrapper.appendChild(tab);
            }
        });

        if (categoryToActivate === null) {
            categoryToActivate = firstCategory;
        }

        if (categoryToActivate) {
            this.updateLocationsList(categoryToActivate);
            if (typeof window.updateMapAnnotations === 'function') {
                Object.entries(this.categoriesData).forEach(([cat, locs]) => {
                    if (locs && locs.length > 0) {
                        window.updateMapAnnotations(cat, locs);
                    }
                });
                window.updateMapAnnotations(categoryToActivate, this.categoriesData[categoryToActivate] || []);
            }
        }

        this.setupEventListeners();

        // Setup scroll arrows
        this.setupScrollArrows(tabsWrapper, backBtn, nextBtn);
    }


    convertDistance(distance) {
        const meters = parseInt(distance.replace(' m', ''), 10); // Extract numeric value
        if (meters > 999) {
            const kilometers = (meters / 1000).toFixed(1); // Convert to km with one decimal place
            return `${kilometers} km`;
        }
        return `${meters} m`;
    }


    setupEventListeners() {
        const distanceItems = this.rootElement.querySelectorAll('.static-map-distances-container .distance-item');
        if (distanceItems && distanceItems.length > 0) {
            distanceItems.forEach(item => {
                item.addEventListener('click', (e) => {
                    distanceItems.forEach(el => {
                        el.classList.remove('active');
                    });
                    item.classList.add('active');
                    const category = item.getAttribute('data-category');
                    this.updateLocationsList(category);

                    // Save the selected category to localStorage
                    localStorage.setItem(SELECTED_CATEGORY_KEY, category);

                    if (typeof window.updateMapAnnotations === 'function') {
                        window.updateMapAnnotations(category, this.categoriesData[category] || []);
                    }
                });
            });
        }
    }

    setupScrollArrows(wrapper, backBtn, nextBtn) {
        var updateArrows = function() {
            var scrollLeft = wrapper.scrollLeft;
            var maxScroll = wrapper.scrollWidth - wrapper.clientWidth;
            if (maxScroll <= 0) {
                backBtn.classList.remove('visible');
                nextBtn.classList.remove('visible');
            } else {
                backBtn.classList.toggle('visible', scrollLeft > 1);
                nextBtn.classList.toggle('visible', scrollLeft < maxScroll - 1);
            }
        };

        var scrollByTab = function(direction) {
            var firstTab = wrapper.querySelector('.distance-item');
            var scrollAmount = firstTab ? firstTab.offsetWidth : 100;
            wrapper.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
        };

        nextBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            scrollByTab(1);
        });

        backBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            scrollByTab(-1);
        });

        wrapper.addEventListener('scroll', updateArrows);

        // Check on next frame after layout
        requestAnimationFrame(function() {
            updateArrows();
        });

        // Also check on resize
        if (typeof ResizeObserver !== 'undefined') {
            new ResizeObserver(function() { updateArrows(); }).observe(wrapper);
        }
    }

    updateLocationsList(category) {
        this.locationsList.innerHTML = '';

        const locations = this.categoriesData[category];
        if (locations && locations.length > 0) {
            locations.forEach(location => {
                const div = document.createElement('div');
                div.className = 'location-item';

                let htmlContent = `
                <span class="location-distance">~${this.convertDistance(location.distance)}</span>
            `;

                // If external_id is present, create a clickable link
                if (location.external_id && !location.private || location.website) {
                    if (location.website) {
                        htmlContent += `
                        <a target="_blank" href="${location.website}" class="cell-small-info">
                            <span>${location.name}</span>
                        </a>
                        `;
                    } else {
                        htmlContent += `
                        <a target="_blank" href="http://www.aikos.smm.lt/aikos/institucijos_registr.htm?m=institution&a=displayItem&id=${location.external_id}" class="cell-small-info">
                            <span>${location.name}</span>
                        </a>
                        `;
                    }
                } else {
                    // Otherwise, just display the name as text
                    htmlContent += `
                    <span class="location-name">${location.name}</span>
                `;
                }

                // Add routes if this is a "stoteles" category
                if (category === 'stoteles' && location.routes) {
                    htmlContent += '<span class="routes-container">';

                    // Sort routes object keys
                    const sortedRouteTypes = Object.keys(location.routes).sort();
                    sortedRouteTypes.forEach(routeType => {
                        const routes = location.routes[routeType];
                        // Sort route numbers
                        const sortedRouteNumbers = Object.keys(routes).sort();
                        sortedRouteNumbers.forEach(routeNr => {
                            const routeInfo = routes[routeNr];
                            htmlContent += `
                            <span class="route-number route-type-${routeType}">
                                ${routeNr.replace('G', '<sup>G</sup>')}
                                <span class="route-title">
                                    ${Array.isArray(routeInfo) ? routeInfo.join('<br/>') : routeInfo}
                                </span>
                            </span>
                        `;
                        });
                    });

                    htmlContent += '</span>';
                } else if (category === 'darzeliai' && location.private) {
                    htmlContent += '<span class="routes-container">';

                    htmlContent += `
                            <span class="route-number route-type-private">
                                ${location.private}
                            </span>
                        `;

                    htmlContent += '</span>';
                }

                div.innerHTML = htmlContent;
                this.locationsList.appendChild(div);
            });

            if (category === 'stoteles') {
                if (typeof this.onDistancesLoaded === 'function') {
                    this.onDistancesLoaded();
                }
            }
        }
    }


    getCategoryLabel(category) {
        return this.labels[category] || category;
    }

    updateImage(src, isRetina = false) {
        this.isRetina = isRetina;
        this.draggableMap.updateImage(src, isRetina);
    }

    openDirections(lat, lng) {
        const link = document.createElement('a');
        link.href = `https://www.google.com/maps/dir//${lat},${lng}`;
        link.target = '_blank';
        link.click();
    }

    openStreetView(lat, lng) {
        const link = document.createElement('a');
        link.href = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}&pitch=10&fov=100`;
        link.target = '_blank';
        link.click();
    }
}
