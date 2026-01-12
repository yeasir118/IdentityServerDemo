# Movies.Angular - OIDC with PKCE Demo

This Angular application demonstrates **OpenID Connect Authorization Code flow with PKCE (Proof Key for Code Exchange)** for secure authentication.

## Overview

This project is part of a microservices learning environment that includes:
- **IdentityServer** - Authentication server (Duende IdentityServer)
- **Movies.API** - REST API for movie data
- **Movies.Angular** - Angular SPA client (this project)

## Features

- Authorization Code flow with PKCE
- Secure token-based authentication
- JWT Bearer token API calls
- Role-based access control
- Clean, educational UI

## Prerequisites

Before running the Angular app, ensure the following services are running:

1. **IdentityServer** - `https://localhost:5005`
2. **Movies.API** - `https://localhost:5001`

## How to Run

### 1. Start IdentityServer
```bash
cd ../IdentityServer
dotnet run
```

### 2. Start Movies.API
```bash
cd ../Movies.API
dotnet run
```

### 3. Start Angular Application
```bash
cd Movies.Angular
npm install
npm start
```

The Angular app will be available at: `http://localhost:4200`

## Authentication Flow

### Authorization Code with PKCE

1. **User clicks "Login"**
   - App generates code verifier and challenge
   - Redirects to IdentityServer with code challenge

2. **User authenticates at IdentityServer**
   - Enters credentials (alice/alice or bob/bob)
   - IdentityServer validates credentials

3. **Authorization code returned**
   - IdentityServer redirects back with authorization code
   - App sends code + code verifier to token endpoint

4. **Access token received**
   - App stores tokens
   - Uses access token for API calls

5. **API requests**
   - App includes Bearer token in Authorization header
   - Movies.API validates token and returns data

## Test Users

| Username | Password | Role  |
|----------|----------|-------|
| alice    | alice    | user  |
| bob      | bob      | admin |

## Configuration Details

### IdentityServer Client Configuration

```csharp
ClientId: "movie_angular_client"
AllowedGrantTypes: Code
RequirePkce: true
RequireClientSecret: false  // Public client (SPA)
RedirectUri: "http://localhost:4200/callback"
PostLogoutRedirectUri: "http://localhost:4200"
AllowedScopes: openid, profile, email, roles, movieAPI
```

### Key PKCE Parameters

- **Code Challenge Method**: SHA256
- **Code Verifier**: Random string (43-128 characters)
- **Code Challenge**: Base64-URL encoded SHA256 hash of verifier

## Project Structure

```
Movies.Angular/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── home/           # Landing page with login
│   │   │   ├── movies/         # Movies list (protected)
│   │   │   └── callback/       # OAuth callback handler
│   │   ├── services/
│   │   │   ├── auth.service.ts    # OIDC authentication with PKCE
│   │   │   └── movie.service.ts   # Movies API client
│   │   └── models/
│   │       └── movie.model.ts     # Movie data model
│   └── public/
│       └── silent-refresh.html    # Silent token refresh
```

## Learning Resources

### What is PKCE?

PKCE (Proof Key for Code Exchange) adds security to OAuth 2.0 Authorization Code flow by:

1. Preventing authorization code interception attacks
2. Eliminating need for client secrets in public clients (SPAs, mobile apps)
3. Using cryptographic code verifier/challenge mechanism

### Why PKCE for SPAs?

- SPAs cannot securely store client secrets
- PKCE mitigates risk of authorization code theft
- Industry best practice for public clients

## API Endpoints

### Movies.API (https://localhost:5001)

- `GET /api/movies` - Get all movies
- `GET /api/movies/{id}` - Get movie by ID
- `POST /api/movies` - Create movie
- `PUT /api/movies/{id}` - Update movie
- `DELETE /api/movies/{id}` - Delete movie

All endpoints require valid Bearer token with `movieAPI` scope.

## Troubleshooting

### CORS Issues
Ensure Movies.API CORS policy includes `http://localhost:4200`

### SSL Certificate Errors
IdentityServer and Movies.API must use trusted HTTPS certificates for production. For development, you may need to trust dev certificates:
```bash
dotnet dev-certs https --trust
```

### Token Validation Errors
Check that IdentityServer is running and accessible at `https://localhost:5005`

### Discovery Document Errors
Verify IdentityServer URL is correct and returns discovery document at:
`https://localhost:5005/.well-known/openid-configuration`

## Key Dependencies

- **Angular 21** - Latest Angular framework
- **angular-oauth2-oidc** - OAuth 2.0 and OpenID Connect library
- **RxJS** - Reactive extensions for asynchronous programming

## Security Notes

- This is a **learning project** - not production-ready
- Uses HTTP for Angular app (should be HTTPS in production)
- IdentityServer uses in-memory storage (use persistent storage in production)
- Test users with simple passwords (use strong passwords in production)

## Next Steps

To enhance this project:
1. Add CRUD operations for movies
2. Implement admin-only features based on roles
3. Add error handling and loading states
4. Implement token refresh logic
5. Add unit and integration tests

## License

This is an educational project for learning OIDC and PKCE concepts.
