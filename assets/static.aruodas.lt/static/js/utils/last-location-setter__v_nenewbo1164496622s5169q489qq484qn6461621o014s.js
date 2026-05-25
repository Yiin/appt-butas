async function setLastLocation(newLocation) {
    let lastLocation = createNewLocationUrl(newLocation);

    await fetch('/ajax/setLastLocation/', {
        method: "POST",
        body:
            new URLSearchParams(
                {
                    last_location : lastLocation,
                }
            ),
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
    });
}

async function clearLastLocation() {
    await fetch('/ajax/setLastLocation/', {
        method: "POST",
        body:
            new URLSearchParams(
                {
                    last_location : '',
                }
            ),
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
    });
}

function createNewLocationUrl(param) {
    const url = new URL(window.location.href);

    if (!param) {
        return url.toString();
    }

    // original hash
    const originalHash = url.hash;

    if (param.startsWith("/")) {
        if (param.includes("?")) {
            const [path, query] = param.split("?");
            url.pathname = path || "/";
            url.search = query ? "?" + query : "";
        } else {
            url.pathname = param;
            url.search = "";
        }

        return url.toString();
    }

    if (param.startsWith("?")) {
        const newParams = new URLSearchParams(param.substring(1));
        newParams.forEach((value, key) => {
            url.searchParams.set(key, value);
        });

        // restore hash after modifying search
        url.hash = originalHash;
        return url.toString();
    }

    if (param.startsWith("#")) {
        url.hash = param;
        return url.toString();
    }

    return url.toString();
}