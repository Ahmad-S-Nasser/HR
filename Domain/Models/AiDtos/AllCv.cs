    public record AllCv
    {
        public string file_name { get; set; }
        public string job_title { get; set; }
        public int rating { get; set; }
        public string name { get; set; }
        public string? email { get; set; }
        public string match { get; set; }
        public List<string> strengths { get; set; }
        public List<string> weaknesses { get; set; }
        public string response { get; set; }
    }
