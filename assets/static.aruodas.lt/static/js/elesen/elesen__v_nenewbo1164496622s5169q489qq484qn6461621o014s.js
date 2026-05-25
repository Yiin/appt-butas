/**
 * Elesen banner JavaScript
 * Home appliance calculator with category selection and price updates
 */

function initElesen() {
    const container = document.querySelector('.elesen_container');
    if (!container) {
        console.log('Elesen banner not found');
        return;
    }

    const categories = container.querySelectorAll('.elesen__category');
    const priceValue = container.querySelector('.elesen__price-value');
    const ctaButton = container.querySelector('.elesen__cta');
    const isDebug = container.dataset.elesenGaDebug === '1';
    const isMobile = container.classList.contains('mobile');
    const surface = isMobile ? 'mobile' : 'desktop';
    const eventSuffix = isMobile ? '_mobile' : '';

    // Helper function to track events with optional debug logging
    function elesenGtagEvent(eventName, params) {
        const finalEventName = eventName + eventSuffix;
        if (typeof gtag === 'function') {
            gtag('event', finalEventName, params);
        }
        if (isDebug) {
            console.log('[Elesen GA]', finalEventName, params);
        }
    }

    // Track selected categories
    const selectedCategories = new Set();

    // Initialize from pre-selected categories (those with 'selected' class)
    categories.forEach(category => {
        if (category.classList.contains('selected')) {
            selectedCategories.add(category.dataset.category);
        }
    });

    function updatePrice() {
        let total = 0;
        categories.forEach(category => {
            if (selectedCategories.has(category.dataset.category)) {
                total += parseInt(category.dataset.price || 0, 10);
            }
        });

        if (priceValue) {
            priceValue.textContent = total + ' €';
        }

        return total;
    }

    // Category click handler
    categories.forEach(category => {
        const categoryId = category.dataset.category;

        category.addEventListener('click', function(event) {
            // If click is on a product link (desktop), let the link navigate
            if (event.target.closest('a.elesen__product-link')) {
                return;
            }

            const isSelected = selectedCategories.has(categoryId);

            if (isSelected) {
                selectedCategories.delete(categoryId);
                category.classList.remove('selected');
            } else {
                selectedCategories.add(categoryId);
                category.classList.add('selected');
            }

            updatePrice();

            // Track selection
            elesenGtagEvent('elesen_category_toggle', {
                'event_category': 'elesen',
                'event_label': categoryId,
                'event_action': isSelected ? 'deselect' : 'select',
                'elesen_segment': categoryId
            });
        });
    });

    // CTA click handler
    if (ctaButton) {
        ctaButton.addEventListener('click', function(e) {
            const selectedList = Array.from(selectedCategories).join(',');
            const total = updatePrice();

            // Track CTA click
            elesenGtagEvent('elesen_cta_click', {
                'event_category': 'elesen',
                'event_label': selectedList,
                'event_value': total,
                'elesen_surface': surface
            });

            // URL is in href, so let default behavior happen
            // Just track the event
        });
    }

    // Product link click handler (desktop only)
    const productLinks = container.querySelectorAll('.elesen__product-link');
    productLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const segment = link.dataset.elesenSegment;
            const product = link.dataset.elesenProduct;
            const linkUrl = link.href;

            // Track product click
            elesenGtagEvent('elesen_product_click', {
                'event_category': 'elesen',
                'elesen_segment': segment,
                'elesen_product': product,
                'link_url': linkUrl
            });

            // Let default navigation happen
        });
    });

    // Initial price update
    updatePrice();

    console.log('Elesen banner initialized with', selectedCategories.size, 'categories selected');
}
