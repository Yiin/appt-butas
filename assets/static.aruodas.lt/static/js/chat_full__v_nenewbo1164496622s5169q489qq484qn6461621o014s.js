var chatButtons = document.querySelectorAll('.start-chat-link');
for (var i = 0; i < chatButtons.length; i++) {
    chatButtons[i].addEventListener('click', startChat);
}
var advertUniqueId = null;
function startChat(e) {
    advertUniqueId = this.getAttribute('data-advert');
    var owner = this.getAttribute('data-owner');
    var snap = this.getAttribute('data-snap');
    e.preventDefault();

    if (owner == 0) {
        $.get('/ajax/checkUserLoggedIn/', function (data) {
            if (data == 1) {
                if (typeof Messenger == 'object') {
                    Messenger.initChat(advertUniqueId);
                } else if (typeof parent.Messenger == 'object') {
                    parent.Messenger.initChat(advertUniqueId);
                } else {
                    return false;
                }
            } else {
                openV3Popup('/prisijungti/popup/', '#openChat');
                // openRegistrationFancybox('#openChat', 'chatAdvert');
            }
        });
    } else {
        alert(ownerAlert);
    }
}

if (location.hash == '#openChat') {
    if (chatButtons.length > 0) {
        chatButtons[0].click();
        // location.hash = '';
    }
}
