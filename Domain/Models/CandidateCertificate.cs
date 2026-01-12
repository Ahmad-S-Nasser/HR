using Domain.Models.Contractors;
using System;

namespace Domain.Models
{
    public class CandidateCertificate : ModelBase<Guid>
    {
        public string Name { get; set; }
        public string Issuer { get; set; }
        public string Date { get; set; }
        public string? CredentialId { get; set; }
        public string? Url { get; set; }

        public Guid CandidateId { get; set; }
        public virtual Candidate Candidate { get; set; }
    }
}
