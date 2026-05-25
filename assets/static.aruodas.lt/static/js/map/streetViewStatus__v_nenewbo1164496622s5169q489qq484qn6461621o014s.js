function checkStreetView(currentCoords, streetViewJson, uniqueId, element) {
    currentCoords = currentCoords.split(',');
    var streetViewCoords = JSON.parse(streetViewJson);
    if (streetViewCoords.coordinates) {
        streetViewCoords.coordinates = streetViewCoords.coordinates.split(',');
    }
    // console.log(currentCoords);
    // console.log(streetViewCoords);
    // return;

    if ((!streetViewCoords.status) || (currentCoords[0] !== streetViewCoords.coordinates[0] || currentCoords[1] !== streetViewCoords.coordinates[1])) {
        var service = new google.maps.StreetViewService;
        service.getPanorama({location: {lat: parseFloat(currentCoords[0]), lng: parseFloat(currentCoords[1])}, radius: 50}, function (panoData) {
            if (panoData != null) {
                revealStreetViewButtons(element);
                saveStreetViewStatus(uniqueId, currentCoords, 'yes');
            } else {
                hideStreetViewButtons(element);
                saveStreetViewStatus(uniqueId, currentCoords, 'no');
            }

        });
    } else if (streetViewCoords.status === 'yes') {
        revealStreetViewButtons(element);
    } else {
        hideStreetViewButtons(element);
    }
}

function revealStreetViewButtons(element) {
    if (element) {
        var streetViewButtons = element.querySelectorAll('.street-view-button');
    } else {
        var streetViewButtons = document.querySelectorAll('.street-view-button');
    }
    for (var i = 0; i < streetViewButtons.length; i++) {
        streetViewButtons[i].classList.remove('hide');
    }
}

function hideStreetViewButtons(element) {
    if (element) {
        var streetViewButtons = element.querySelectorAll('.street-view-button');
    } else {
        var streetViewButtons = document.querySelectorAll('.street-view-button');
    }
    for (var i = 0; i < streetViewButtons.length; i++) {
        streetViewButtons[i].classList.add('hide');
    }
}

function saveStreetViewStatus(uniqueId, currentCoords, status) {
    var request = new XMLHttpRequest();
    request.open('POST', '/ajax/saveStreetViewStatus/', true);
    request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
    request.send('uniqueId=' + uniqueId + '&streetViewStatus=' + status + '&coordinates=' + currentCoords.join(','));
}