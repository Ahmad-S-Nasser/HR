namespace Application.Configurations
{
    public class GeminiSettings
    {
        public string ApiKey { get; set; }
        public string Model { get; set; } = "gemini-2.5-flash";
        public string BaseUrl { get; set; } = "https://generativelanguage.googleapis.com/v1beta";
    }
}
