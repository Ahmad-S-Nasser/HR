using Application.Utilities.Models;
using Domain.Models;
using Infrastructure;
using MediatR;
using System;
using System.Collections.Generic;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading;
using System.Threading.Tasks;
using System.Net.Http.Json;
using Microsoft.Extensions.Configuration;

namespace Application.AI.Commands.GenerateJobDescription
{
    public record GenerateJobDescriptionCommandResult : BaseCommandResult
    {
        public JobDescriptionResponse? Result { get; set; }
    }

    public record JobDescriptionResponse
    {
        [JsonPropertyName("job")]
        public JobDescriptionContent Job { get; set; }
    }

    public record JobDescriptionContent
    {
        [JsonPropertyName("About this Job")]
        public string AboutThisJob { get; set; }

        [JsonPropertyName("Responsibilities")]
        public List<string> Responsibilities { get; set; }

        [JsonPropertyName("Qualifications")]
        public List<string> Qualifications { get; set; }
    }

    public record JobDescriptionInput
    {
        [JsonPropertyName("job_title")]
        public string JobTitle { get; set; }

        [JsonPropertyName("years_of_experience_from")]
        public string YearsOfExperienceFrom { get; set; } = "None";

        [JsonPropertyName("years_of_experience_to")]
        public string YearsOfExperienceTo { get; set; } = "None";

        [JsonPropertyName("job_application_start_date")]
        public string? JobApplicationStartDate { get; set; } = "None";

        [JsonPropertyName("job_application_end_date")]
        public string? JobApplicationEndDate { get; set; } = "None";

        [JsonPropertyName("department")]
        public string? Department { get; set; } = "None";

        [JsonPropertyName("email")]
        public string? Email { get; set; } = "None";

        [JsonPropertyName("reporting_line")]
        public string? ReportingLine { get; set; } = "None";

        [JsonPropertyName("language")]
        public string Language { get; set; } = "None";

        [JsonPropertyName("extra_information")]
        public string? ExtraInformation { get; set; } = "None";

        [JsonPropertyName("email_subject")]
        public string? EmailSubject { get; set; } = "None";
    }

    public record GenerateJobDescriptionCommand : IRequest<GenerateJobDescriptionCommandResult>
    {
        public JobDescriptionInput JdInput { get; init; }
    }

    public class GenerateJobDescriptionCommandHandler : IRequestHandler<GenerateJobDescriptionCommand, GenerateJobDescriptionCommandResult>
    {
        private readonly HttpClient _httpClient;
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public GenerateJobDescriptionCommandHandler(HttpClient httpClient, ApplicationDbContext context, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _context = context;
            _configuration = configuration;
            
            var baseUrl = _configuration["AIService:JobDescriptionBaseUrl"] ?? "http://localhost:8000";
            _httpClient.BaseAddress = new Uri(baseUrl);
        }

        public async Task<GenerateJobDescriptionCommandResult> Handle(GenerateJobDescriptionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                request.JdInput.Email = "t-hajar.alshafai@zewailcity.edu.eg";
                //request.JdInput.Email = "hr@hxl.global";
                var payload = new { jd_input = request.JdInput };
                var response = await _httpClient.PostAsJsonAsync("/jd-only", payload, cancellationToken);

                response.EnsureSuccessStatusCode();

                var result = await response.Content.ReadFromJsonAsync<JobDescriptionResponse>(new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }, cancellationToken);

                return new GenerateJobDescriptionCommandResult
                {
                    IsSuccess = true,
                    Result = result
                };
            }
            catch (Exception ex)
            {
                return new GenerateJobDescriptionCommandResult
                {
                    IsSuccess = false,
                    Errors = { ex.Message }
                };
            }
        }
    }
}