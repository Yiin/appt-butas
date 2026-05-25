class PrintPreload {
    constructor(preloaded, printUrl, preloadUrl) {
        this.preloaded = preloaded;
        this.printUrl = printUrl;
        this.preloadUrl = preloadUrl;
    }

    preloadAndPrint() {
        if (this.preloaded) {
            this.doprint();
        } else {
            this.saveGraphs(this.preloadAndPrint);
        }
    }

    saveGraphs(callback) {
        var statisticsLoaded = this.getAllChartsLoaded();
        if (statisticsLoaded !== false ) {
            this.doSaveGraphs(callback);
        } else {
            var thisFunction = this.saveGraphs.bind(this)
            window.setTimeout(thisFunction, 500, callback);
        }
    }

    doSaveGraphs(callback) {
        var crimeDiv = document.getElementById('chart_div_crime');
        var crimeGraph = '';
        if (crimeDiv) {
            crimeGraph = crimeDiv.outerHTML;
        }

        var heatingDiv = document.getElementById('chart_div_heating');
        var heatingGraph = '';
        if (heatingDiv) {
            heatingGraph = heatingDiv.outerHTML;
        }

        var xmlHttp = new XMLHttpRequest();
        var self = this;

        xmlHttp.customCallback = callback;
        xmlHttp.onload = function()
        {
            if(xmlHttp.readyState == 4 && xmlHttp.status == 200)
            {
                this.preloaded = true;
                xmlHttp.customCallback.bind(this)();
                return;
            }

            console.error('error occured when preloading print')
        }.bind(this)

        xmlHttp.onerror = function()
        {
            console.error('error occured when preloading print')
        }

        var data = JSON.stringify({
            state: {
                crimeGraph,
                heatingGraph
            }
        });
        xmlHttp.open("post", this.preloadUrl, true);
        xmlHttp.setRequestHeader("Content-Type", "application/json");
        xmlHttp.send(data);
    }

    doprint() {
        var printUrl = this.printUrl;
        window.setTimeout(function() {
            window.location.href = printUrl;
        }, 500)
    }

    /** returns true if all existing charts are drawn */
    getAllChartsLoaded() {
        var statisticsLoaded = document.getElementById('statistics_loaded') !== null;
        var crimeLoaded = !(typeof drawCrimeBackgroundColor == 'function') || document.getElementById('crime_chart_loaded') !== null;
        var heatingLoaded = !(typeof drawHeatingBackgroundColor == 'function') || document.getElementById('heating_chart_loaded') !== null;
        var averagePriceLoaded = !(typeof drawPriceAverageBackgroundColor == 'function') || document.getElementById('average_chart_loaded') !== null;

        return statisticsLoaded && crimeLoaded && heatingLoaded && averagePriceLoaded;
    }
}