using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace Application.Services.AI
{
    public class AssessmentGeneratorService : IAssessmentGeneratorService
    {
        private readonly HttpClient _httpClient;
        private const string _baseUrl = "http://127.0.0.1:8000"; // Assuming local Python API

        public AssessmentGeneratorService(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        public async Task<AssessmentResponseDto> GenerateAssessmentAsync(
            string jobTitle,
            string[] allowedQuestionTypes,
            int numQuestions,
            string description = null)
        {
            try
            {
                var requestPayload = new
                {
                    job_description = !string.IsNullOrEmpty(description) ? description : jobTitle, // Using description or title as fallback
                    allowed_question_types = allowedQuestionTypes,
                    num_questions = numQuestions
                };

                var json = JsonSerializer.Serialize(requestPayload);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                var response = await _httpClient.PostAsync($"{_baseUrl}/generate-assessment", content);
                response.EnsureSuccessStatusCode();

                var responseBody = await response.Content.ReadAsStringAsync();
                
                var options = new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                };

                var assessmentData = JsonSerializer.Deserialize<AssessmentResponseDto>(responseBody, options);
                return assessmentData;
            }
            catch (Exception ex)
            {
                // In a real app, log the exception
                throw new Exception($"Failed to generate assessment: {ex.Message}", ex);
            }
        }
    }
}
