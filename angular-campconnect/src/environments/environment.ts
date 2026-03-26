export const environment = {
    production: false,
    apiUrl: 'http://localhost:8080/api'
};

export const API_CONFIG = {
    baseUrl: environment.apiUrl,
    endpoints: {
        auth: '/auth',
        campsites: '/campsites',
        trips: '/trips',
        gear: '/gear',
        community: '/community',
        seasons: '/seasons'
    }
};
