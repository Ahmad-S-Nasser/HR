(function () {
    const defaultToken = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbiIsImp0aSI6IjY2NTExMmI1LWY4YmYtNGEwZi1iY2Y0LTMxN2E0NjdmMjMxYyIsImVtYWlsIjoiYWRtaW5AbG9jYWxob3N0IiwibmFtZSI6IkFkbWluIiwidXNzIjoiNEZGTjRVN1pJUlpPWldOT0RHNzNOVUxPSEU3TDRHM08iLCJyb2xlcyI6IkFkbWluIiwiZXhwIjoxNzgzNTM4Nzk3LCJpc3MiOiJodHRwczovL2xvY2FsaG9zdCIsImF1ZCI6Imh0dHBzOi8vbG9jYWxob3N0In0.AjOWKCLiOxUboheVYYhgsxrZPMeuEWYENoe32xST-Yw";

    // Create a style element to make the default token description more prominent
    const style = document.createElement('style');
    style.innerHTML = `
        .swagger-ui .auth-container .description {
            background: #f0f0f0;
            padding: 10px;
            border-radius: 4px;
            border-left: 5px solid #4990e2;
            margin-bottom: 15px;
        }
    `;
    document.head.appendChild(style);

    const interval = setInterval(function () {
        if (window.ui) {
            window.ui.preauthorizeApiKey("Bearer", defaultToken);
            console.log("Swagger UI: Default token pre-authorized.");
            clearInterval(interval);
        }
    }, 100);
})();
