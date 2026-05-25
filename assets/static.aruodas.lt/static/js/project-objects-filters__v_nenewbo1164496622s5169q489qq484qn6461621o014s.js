(function () {
    if (window.projectObjectsFiltersLoaded) {
        return;
    }
    window.projectObjectsFiltersLoaded = true;

    function toggleMoreLink(wrapper, filterActive) {
        var container = wrapper.closest('.advert-projects-container') || wrapper.closest('.project-chosen');
        if (!container) {
            return;
        }
        var moreLink = container.querySelector('.adverts-projects-more');
        if (!moreLink) {
            return;
        }

        if (filterActive) {
            if (!moreLink.dataset.preFilterHidden) {
                moreLink.dataset.preFilterHidden = moreLink.classList.contains('hide') ? '1' : '0';
            }
            moreLink.classList.add('hide');
        } else if (typeof moreLink.dataset.preFilterHidden !== 'undefined') {
            if (moreLink.dataset.preFilterHidden === '1') {
                moreLink.classList.add('hide');
            } else {
                moreLink.classList.remove('hide');
            }
            delete moreLink.dataset.preFilterHidden;
        }
    }

    function applyFilters(wrapper) {
        var targetId = wrapper.getAttribute('data-target');
        if (!targetId) {
            return;
        }

        var table = document.getElementById(targetId);
        if (!table) {
            return;
        }

        var activeFilters = {};
        wrapper.querySelectorAll('[data-filter-group]').forEach(function (group) {
            var field = group.getAttribute('data-filter-field');
            var activeButton = group.querySelector('.project-objects-segment-btn.project-objects-active');
            if (!field || !activeButton) {
                return;
            }
            var value = activeButton.getAttribute('data-filter-value') || '';
            if (value !== '') {
                activeFilters[field] = value;
            }
        });

        var filterActive = Object.keys(activeFilters).length > 0;
        var isTable = table.tagName === 'TABLE';
        var rows = isTable ? table.querySelectorAll('tbody tr') : table.querySelectorAll('.object-list-control-card');
        var displayValue = isTable ? 'table-row' : 'flex';

        rows.forEach(function (row) {
            var visible = true;
            if (filterActive) {
                for (var field in activeFilters) {
                    if (!Object.prototype.hasOwnProperty.call(activeFilters, field)) {
                        continue;
                    }
                    var rowValue = row.getAttribute('data-filter-' + field) || '';
                    if (rowValue.toString() !== activeFilters[field].toString()) {
                        visible = false;
                        break;
                    }
                }
            }
            row.style.display = filterActive ? (visible ? displayValue : 'none') : '';
        });

        toggleMoreLink(wrapper, filterActive);
    }

    function projectObjectsFilterClick(btn) {
        var group = btn.closest('[data-filter-group]');
        if (!group) {
            return;
        }
        var wrapper = group.closest('.project-objects-filter-bar');
        if (!wrapper) {
            return;
        }

        group.querySelectorAll('.project-objects-segment-btn').forEach(function (b) {
            b.classList.remove('project-objects-active');
        });
        btn.classList.add('project-objects-active');
        applyFilters(wrapper);
    }

    function initProjectAdvertFilters() {
        document.querySelectorAll('.project-objects-filter-bar').forEach(function (wrapper) {
            applyFilters(wrapper);
        });
    }

    window.projectObjectsFilterClick = projectObjectsFilterClick;
    window.initProjectAdvertFilters = initProjectAdvertFilters;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initProjectAdvertFilters);
    } else {
        initProjectAdvertFilters();
    }
})();
