using IdentityServer;

var builder = WebApplication.CreateBuilder(args);

// Add Razor Pages
builder.Services.AddRazorPages();

builder.Services
    .AddIdentityServer()
    .AddInMemoryIdentityResources(Config.IdentityResources)
    .AddInMemoryApiResources(Config.ApiResources)
    .AddInMemoryApiScopes(Config.ApiScopes)
    .AddInMemoryClients(Config.Clients)
    .AddTestUsers(Config.TestUsers)
    .AddDeveloperSigningCredential();

var app = builder.Build();

// Add static files middleware
app.UseStaticFiles();

// Add routing
app.UseRouting();

app.UseIdentityServer();

// Add authorization
app.UseAuthorization();

// Map Razor Pages
app.MapRazorPages();

app.Run();
