public record Top3
    {
        public string name { get; set; }
        public int rating { get; set; }
        public string match { get; set; }
        public List<string> strengths { get; set; }
        public List<string> weaknesses { get; set; }
    }
