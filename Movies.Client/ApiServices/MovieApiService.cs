using Duende.IdentityModel.Client;
using Movies.Client.Models;
using System.Text.Json;

namespace Movies.Client.ApiServices;

public class MovieApiService : IMovieApiService
{
    private readonly IHttpClientFactory _httpClientFactory;

    public MovieApiService(IHttpClientFactory httpClientFactory)
    {
        _httpClientFactory = httpClientFactory;    
    }

    public async Task<IEnumerable<Movie>> GetMovies()
    {
        // WAY 1

        var apiClient = _httpClientFactory.CreateClient("MovieAPIClient");
        using var response = await apiClient.GetAsync("/api/movies");
        response.EnsureSuccessStatusCode();

        var content = await response.Content.ReadAsStringAsync();

        List<Movie> movieList = JsonSerializer.Deserialize<List<Movie>>(content, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        }) ?? new List<Movie>();
        return movieList;

        //// WAY 2

        //// 1. get token from identity server
        //// 2. send request with bearer token to the api

        //var apiClientCredentials = new ClientCredentialsTokenRequest
        //{
        //    Address = "https://localhost:5005/connect/token",

        //    ClientId = "movieClient",
        //    ClientSecret = "secret",

        //    Scope = "movieAPI"
        //};

        //var client = new HttpClient();

        //var disco = await client.GetDiscoveryDocumentAsync("https://localhost:5005");
        //if (disco.IsError)
        //{
        //    return null;
        //}

        //var tokenResponse = await client.RequestClientCredentialsTokenAsync(apiClientCredentials);
        //if (tokenResponse.IsError)
        //{
        //    return null;
        //}

        //var apiClient = new HttpClient();

        //apiClient.SetBearerToken(tokenResponse.AccessToken);

        //var response = await apiClient.GetAsync("https://localhost:5001/api/movies");
        //response.EnsureSuccessStatusCode();

        //var content = await response.Content.ReadAsStringAsync();

        //List<Movie> movieList = JsonSerializer.Deserialize<List<Movie>>(content, new JsonSerializerOptions
        //{
        //    PropertyNameCaseInsensitive = true
        //}) ?? new List<Movie>();
        //return movieList;
    }

    public async Task<Movie> CreateMovie(Movie movie)
    {
        var apiClient = _httpClientFactory.CreateClient("MovieAPIClient");
        using var response = await apiClient.PostAsJsonAsync("/api/movies", movie);
        response.EnsureSuccessStatusCode();

        return movie;
    }

    public async Task DeleteMovie(int id)
    {
        var apiClient = _httpClientFactory.CreateClient("MovieAPIClient");
        string requestUri = $"/api/movies/{id}";
        using var response = await apiClient.DeleteAsync(requestUri);
        response.EnsureSuccessStatusCode();

        return;
    }

    public async Task<Movie?> GetMovie(int id)
    {
        // WAY 2
        // See this if the refactored code seems tough
        var creds = new ClientCredentialsTokenRequest
        {
            Address = "https://localhost:5005/connect/token",

            ClientId = "movieClient",
            ClientSecret = "secret",

            Scope = "movieAPI"
        };

        var client = new HttpClient();

        var disco = await client.GetDiscoveryDocumentAsync("https://localhost:5005");
        if (disco.IsError)
        {
            return null;
        }

        var tokenResponse = await client.RequestClientCredentialsTokenAsync(creds);
        if (tokenResponse.IsError)
        {
            return null;
        }

        var apiClient = new HttpClient();
        apiClient.SetBearerToken(tokenResponse.AccessToken);

        var response = await apiClient.GetAsync($"https://localhost:5001/api/movies/{id}");
        response.EnsureSuccessStatusCode();

        var content = await response.Content.ReadAsStringAsync();
        var movie = JsonSerializer.Deserialize<Movie>(content, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        });

        return movie;
    }


    public async Task<Movie> UpdateMovie(Movie movie)
    {
        var apiClient = _httpClientFactory.CreateClient("MovieAPIClient");
        var requestUri = $"/api/movies/{movie.Id}";
        using var response = await apiClient.PutAsJsonAsync(requestUri, movie);
        response.EnsureSuccessStatusCode();

        return movie;
    }
}
