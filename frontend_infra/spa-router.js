function handler(event) {
    var request = event.request;
    var uri = request.uri;

    // Handle App 1 routes
    if (uri === '/arboreta-in-the-parks' || uri.startsWith('/arboreta-in-the-parks/')) {
        // request.uri = '/arboreta-in-the-parks/index.html';
        if (!uri.includes('.')) {
            request.uri = '/arboreta-in-the-parks/index.html';
        }
    }
    // Handle App 2 routes
    else if (uri === '/trees-and-weather-stations' || uri.startsWith('/trees-and-weather-stations/')) {
        // request.uri = '/trees-and-weather-stations/index.html';
        if (!uri.includes('.')) {
            request.uri = '/trees-and-weather-stations/index.html';
        }
    }
    // Optional: Handle root domain requests
    else if (uri === '/') {
        request.uri = '/index.html';
    }

    return request;
}
