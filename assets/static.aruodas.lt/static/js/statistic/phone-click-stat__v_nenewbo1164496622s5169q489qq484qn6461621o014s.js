var phone1 = document.querySelectorAll('.phone_item_0');
var phone2 = document.querySelectorAll('.phone_item_1');

for (var i = 0; i < phone1.length; i++) {
    phone1[i].addEventListener('click', function() {
        logPhoneClick(this);
    });
}
for (var i = 0; i < phone2.length; i++) {
    phone2[i].addEventListener('click', function () {
        logPhoneClick(this);
    });
}

function logPhoneClick(item) {
    var uniqueId = item.getAttribute('data-id');
    var dataView = item.getAttribute('data-view');
    var bodyData = 'id=' + uniqueId;
    if (dataView) {
        bodyData += '&view=' + dataView;
    }

    fetch('/ajax/phone_click_stat_log/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: bodyData,
    });
}