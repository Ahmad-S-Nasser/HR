using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;


namespace Application.AI.Commands.StartRankProcess
{
    public record StartRankProcessCommandResult : BaseCommandResult
    {
        public AiResponse? Result { get; set; }
    }
    public record AiResponse
    {
        [JsonPropertyName("status")]
        public string Status { get; set; }

        [JsonPropertyName("job_id")]
        public string JobId { get; set; }

        [JsonPropertyName("started_at")]
        public string StartedAt { get; set; }
    }
    public record StartRankProcessCommand : IRequest<StartRankProcessCommandResult>
    {
    }
    public class StartRankProcessCommandHandler : IRequestHandler<StartRankProcessCommand, StartRankProcessCommandResult>
    {
        private readonly HttpClient _httpClient;
        private readonly ApplicationDbContext _context;

        public StartRankProcessCommandHandler(HttpClient httpClient,ApplicationDbContext context)
        {
            this._httpClient = httpClient;
            this._context = context;
            _httpClient.BaseAddress = new Uri("http://localhost:8000");

        }

        public async Task<StartRankProcessCommandResult> Handle(StartRankProcessCommand request, CancellationToken cancellationToken)
        {
            try
            {


                var response = await _httpClient.PostAsJsonAsync("/rank/processAll",new { });

                response.EnsureSuccessStatusCode(); // throws if not 2xx

                var result = await response.Content.ReadFromJsonAsync<AiResponse>(new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                var rankProcess = new RankProcess
                {
                    JobId = result.JobId,
                    Status = result.Status,
                    StartedAt = DateTime.UtcNow
                };

                _context.RankProcesses.Add(rankProcess);
                await _context.SaveChangesAsync(cancellationToken);

                return new StartRankProcessCommandResult
                {
                    IsSuccess = true,
                    Result = result
                };
            }
            catch (Exception ex)
            {
                return new StartRankProcessCommandResult
                {
                    IsSuccess = false,
                    Errors = { ex.Message }
                };
            }


        }
    }
}
