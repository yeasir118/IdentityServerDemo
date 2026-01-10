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

    public Task<Movie> CreateMovie(Movie movie)
    {
        throw new NotImplementedException();
    }

    public Task DeleteMovie(int id)
    {
        throw new NotImplementedException();
    }

    public async Task<Movie?> GetMovie(int id)
    {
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


    public Task<Movie> UpdateMovie(Movie movie)
    {
        throw new NotImplementedException();
    }
}
