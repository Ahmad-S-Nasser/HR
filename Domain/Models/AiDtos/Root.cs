public record Root
{
    public string emailSubject { get; set; }
    public Summary summary { get; set; }
    public List<AllCv> AllCvs { get; set; }
    public string generated_at { get; set; }
}
