using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Common.Interfaces
{
    public interface IEmailService
    {
        Task SendCVAnalysisReadyEmailAsync(string toEmail, string candidateName, string jobTitle, string matchScore, int rating, string analysisLink);
        Task SendInvitationEmailAsync(string toEmail, string userName, string companyName, string role, string invitationLink);
    }
}
