if (document.getElementById('collapsedText')) {
    var collapsedTextBlock = document.getElementById('collapsedTextBlock');
    var collapsedText = document.getElementById('collapsedText');
    var collapseHeight = collapsedTextBlock.clientHeight;
    var collapsedTextBlockLineHeight = getStyle('collapsedTextBlock', 'line-height');
    var needleRows = collapsedText.getAttribute('data-rows');
    var expandText = collapsedText.getAttribute('data-expand');
    var needleHeight = parseInt(collapsedTextBlockLineHeight) * needleRows;
    var computedStyle = getComputedStyle(collapsedTextBlock);
    collapseHeight -= parseFloat(computedStyle.paddingTop) + parseFloat(computedStyle.paddingBottom);

    if (collapseHeight > needleHeight) {
        collapsedText.style.overflow = 'hidden';
        collapsedText.style.height = needleHeight + 'px';
        //collapsedText.style.transition = 'height 1s linear';

        var expander = document.createElement('div');
        expander.innerHTML = '<div id="expander" class="expander"><span onclick="expand()" class="expand-link">' + expandText + '</span></div>';

        collapsedTextBlock.appendChild(expander.firstChild);
    }
}

function getStyle(el,styleProp)
{
    var x = document.getElementById(el);
    if (x.currentStyle)
        var y = x.currentStyle[styleProp];
    else if (window.getComputedStyle)
        var y = document.defaultView.getComputedStyle(x,null).getPropertyValue(styleProp);
    return y;
}

function expand() {
    document.getElementById('expander').style.display = 'none';
    var sectionHeight = collapsedText.scrollHeight;
    collapsedText.style.height = sectionHeight + 'px';
    collapsedText.addEventListener('transitionend', function(e) {
        collapsedText.removeEventListener('transitionend', arguments.callee);
        collapsedText.style.height = null;
    });
    gtag('event', 'description-expand', {'event_category': 'full', 'event_action': 'Click'});

    if (typeof initStickyBanner === 'function') {
        setTimeout("initStickyBanner()", 1000);
    }
}
