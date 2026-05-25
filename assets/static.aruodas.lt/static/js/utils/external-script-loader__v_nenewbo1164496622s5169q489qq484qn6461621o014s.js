function loadExternalScript(src) {
    return new Promise((resolve, reject) => {
        const scripts = document.getElementsByTagName('script');
        let isLoaded = false;

        for (let i = 0; i < scripts.length; i++) {
            if (scripts[i].src && scripts[i].src.startsWith(src)) {
                isLoaded = true;
                break;
            }
        }
        if (isLoaded) {
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}