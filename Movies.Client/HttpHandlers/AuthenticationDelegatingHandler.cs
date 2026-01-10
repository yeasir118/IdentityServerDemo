using Duende.IdentityModel.Client;

namespace Movies.Client.HttpHandlers;

public class AuthenticationDelegatingHandler : DelegatingHandler
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ClientCredentialsTokenRequest _credentialsTokenRequest;

    public AuthenticationDelegatingHandler(
        IHttpClientFactory httpClientFactory, 
        ClientCredentialsTokenRequest credentialsTokenRequest)
    {
        _httpClientFactory = httpClientFactory;
        _credentialsTokenRequest = credentialsTokenRequest;
    }

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var httpClient = _httpClientFactory.CreateClient("IDPClient");

        var tokenResponse = await httpClient.RequestClientCredentialsTokenAsync(_credentialsTokenRequest);
        if (tokenResponse.IsError)
        {
            throw new HttpRequestException("Error fetching token");
        }

        request.SetBearerToken(tokenResponse.AccessToken);

        return await base.SendAsync(request, cancellationToken);
    }
}
