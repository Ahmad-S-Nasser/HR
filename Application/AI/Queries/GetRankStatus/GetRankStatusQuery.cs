using Application.Utilities.Models;
using MediatR;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Application.AI.Queries.GetRankStatus
{
    public record GetRankStatusQueryResult : BaseCommandResult
    {
        public RankStatusResponse? Result { get; set; }
    }

    public record RankStatusResponse
    {
        [JsonPropertyName("job_id")]
        public string JobId { get; set; }

        [JsonPropertyName("status")]
        public string Status { get; set; }

        [JsonPropertyName("started_at")]
        public string StartedAt { get; set; }

        [JsonPropertyName("finished_at")]
        public string? FinishedAt { get; set; }

        [JsonPropertyName("has_file")]
        public bool HasFile { get; set; }

        [JsonPropertyName("output_path")]
        public string? OutputPath { get; set; }

        [JsonPropertyName("error")]
        public string? Error { get; set; }
    }

    public record GetRankStatusQuery(string JobId) : IRequest<GetRankStatusQueryResult>;

    public class GetRankStatusQueryHandler : IRequestHandler<GetRankStatusQuery, GetRankStatusQueryResult>
    {
        private readonly HttpClient _httpClient;

        public GetRankStatusQueryHandler(HttpClient httpClient)
        {
            _httpClient = httpClient;
            _httpClient.BaseAddress = new Uri("http://localhost:8000");
        }

        public async Task<GetRankStatusQueryResult> Handle(GetRankStatusQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var response = await _httpClient.GetAsync($"/rank/statusAll?job_id={request.JobId}", cancellationToken);

                response.EnsureSuccessStatusCode();

                var result = await response.Content.ReadFromJsonAsync<RankStatusResponse>(
                    new JsonSerializerOptions { PropertyNameCaseInsensitive = true },
                    cancellationToken
                );

                return new GetRankStatusQueryResult
                {
                    IsSuccess = true,
                    Result = result
                };
            }
            catch (Exception ex)
            {
                return new GetRankStatusQueryResult
                {
                    IsSuccess = false,
                    Errors = { ex.Message }
                };
            }
        }
    }
}
