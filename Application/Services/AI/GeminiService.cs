using Application.Configurations;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace Application.Services.AI
{
    public class GeminiService : IGeminiService
    {
        private readonly HttpClient _httpClient;
        private readonly GeminiSettings _settings;

        public GeminiService(HttpClient httpClient, IOptions<GeminiSettings> settings)
        {
            _httpClient = httpClient;
            _settings = settings.Value;
        }

        public async Task<List<GeneratedQuestion>> GenerateAssessmentQuestions(
            string jobTitle,
            string assessmentType,
            int numberOfQuestions,
            string additionalContext = null)
        {
            try
            {
                var prompt = BuildPrompt(jobTitle, assessmentType, numberOfQuestions, additionalContext);
                var requestBody = new
                {
                    contents = new[]
                    {
                        new
                        {
                            parts = new[]
                            {
                                new { text = prompt }
                            }
                        }
                    }
                };

                var json = JsonSerializer.Serialize(requestBody);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                var url = $"{_settings.BaseUrl}/v1beta/models/{_settings.Model}:generateContent?key={_settings.ApiKey}";
                var response = await _httpClient.PostAsync(url, content);

                response.EnsureSuccessStatusCode();

                var responseBody = await response.Content.ReadAsStringAsync();
                var geminiResponse = JsonSerializer.Deserialize<GeminiResponse>(responseBody);

                // Extract the generated text
                var generatedText = geminiResponse?.Candidates?[0]?.Content?.Parts?[0]?.Text;
                if (string.IsNullOrEmpty(generatedText))
                {
                    throw new Exception("No content generated from Gemini API");
                }

                // Parse the JSON array of questions from the text
                // The response should be wrapped in ```json ... ``` tags
                var jsonContent = ExtractJsonFromMarkdown(generatedText);
                var questions = JsonSerializer.Deserialize<List<GeneratedQuestion>>(jsonContent, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                return questions ?? new List<GeneratedQuestion>();
            }
            catch (Exception ex)
            {
                // Log error and return empty list or throw
                Console.WriteLine($"Error generating questions: {ex.Message}");
                throw new Exception($"Failed to generate assessment questions: {ex.Message}", ex);
            }
        }

        public async Task<List<GeneratedInterviewQuestion>> GenerateInterviewQuestionsAsync(string prompt)
        {
            try
            {
                var requestBody = new
                {
                    contents = new[]
                    {
                        new
                        {
                            parts = new[]
                            {
                                new { text = prompt }
                            }
                        }
                    }
                };

                var json = JsonSerializer.Serialize(requestBody);

                var content = new StringContent(json, Encoding.UTF8, "application/json");

                var url = $"{_settings.BaseUrl}/v1beta/models/{_settings.Model}:generateContent?key={_settings.ApiKey}";
                var response = await _httpClient.PostAsync(url, content);

                if (!response.IsSuccessStatusCode)
                {
                    var errorBody = await response.Content.ReadAsStringAsync();
                    throw new Exception($"Gemini API Error: {response.StatusCode}. URL: {url}. Response: {errorBody}");
                }

                var responseBody = await response.Content.ReadAsStringAsync();
                var geminiResponse = JsonSerializer.Deserialize<GeminiResponse>(responseBody);

                // Extract the generated text
                var generatedText = geminiResponse?.Candidates?[0]?.Content?.Parts?[0]?.Text;
                if (string.IsNullOrEmpty(generatedText))
                {
                    throw new Exception("No content generated from Gemini API");
                }

                // Parse the JSON array of questions from the text
                var jsonContent = ExtractJsonFromMarkdown(generatedText);
                var questions = JsonSerializer.Deserialize<List<GeneratedInterviewQuestion>>(jsonContent, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                return questions ?? new List<GeneratedInterviewQuestion>();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error generating interview questions: {ex.Message}");
                throw new Exception($"Failed to generate interview questions: {ex.Message}", ex);
            }
        }

        private string BuildPrompt(string jobTitle, string assessmentType, int numberOfQuestions, string additionalContext)
        {
            var prompt = new StringBuilder();
            prompt.AppendLine($"Generate {numberOfQuestions} assessment questions for a {jobTitle} position.");
            prompt.AppendLine($"Assessment type: {assessmentType}");
            
            if (!string.IsNullOrEmpty(additionalContext))
            {
                prompt.AppendLine($"Additional context: {additionalContext}");
            }

            prompt.AppendLine("\nRequirements:");
            prompt.AppendLine("- Create a mix of question types: MultiChoice (50%), Coding (20%), Text (20%), ScenarioBased (10%)");
            prompt.AppendLine("- Questions should be at a professional difficulty level appropriate for the role");
            prompt.AppendLine("- For MultiChoice questions: provide 4 options and indicate the correct answer index (0-3)");
            prompt.AppendLine("- For Coding questions: specify the programming language and provide starter code if applicable");
            prompt.AppendLine("- Each question should have a points value (typically 5-20 points based on difficulty)");
            prompt.AppendLine("\nFormat the output as a JSON array with this exact structure:");
            prompt.AppendLine("```json");
            prompt.AppendLine("[");
            prompt.AppendLine("  {");
            prompt.AppendLine("    \"type\": \"MultiChoice\",");
            prompt.AppendLine("    \"questionText\": \"What is the primary purpose of...\",");
            prompt.AppendLine("    \"points\": 10,");
            prompt.AppendLine("    \"configurationJson\": \"{\\\"options\\\":[\\\"Option A\\\",\\\"Option B\\\",\\\"Option C\\\",\\\"Option D\\\"],\\\"correctAnswer\\\":0,\\\"multiSelect\\\":false}\"");
            prompt.AppendLine("  },");
            prompt.AppendLine("  {");
            prompt.AppendLine("    \"type\": \"Coding\",");
            prompt.AppendLine("    \"questionText\": \"Write a function that...\",");
            prompt.AppendLine("    \"points\": 20,");
            prompt.AppendLine("    \"configurationJson\": \"{\\\"language\\\":\\\"javascript\\\",\\\"starterCode\\\":\\\"function solution() {\\\\n  // Your code here\\\\n}\\\"}\"");
            prompt.AppendLine("  }");
            prompt.AppendLine("]");
            prompt.AppendLine("```");
            prompt.AppendLine("\nIMPORTANT: Return ONLY the JSON array wrapped in ```json``` tags. Do not include any other text.");

            return prompt.ToString();
        }

        private string ExtractJsonFromMarkdown(string text)
        {
            // Extract JSON from markdown code block
            var startTag = "```json";
            var endTag = "```";
            
            var startIndex = text.IndexOf(startTag);
            if (startIndex == -1)
            {
                // Try without json tag
                startTag = "```";
                startIndex = text.IndexOf(startTag);
            }
            
            if (startIndex != -1)
            {
                startIndex += startTag.Length;
                var endIndex = text.IndexOf(endTag, startIndex);
                if (endIndex != -1)
                {
                    return text.Substring(startIndex, endIndex - startIndex).Trim();
                }
            }

            // If no markdown tags found, assume the entire text is JSON
            return text.Trim();
        }

        // Gemini API response models
        private class GeminiResponse
        {
            [JsonPropertyName("candidates")]
            public List<Candidate> Candidates { get; set; }
        }

        private class Candidate
        {
            [JsonPropertyName("content")]
            public Content Content { get; set; }
        }

        private class Content
        {
            [JsonPropertyName("parts")]
            public List<Part> Parts { get; set; }
        }

        private class Part
        {
            [JsonPropertyName("text")]
            public string Text { get; set; }
        }
    }
}
