using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Mail;
using System.Text;
using System.Threading.Tasks;
using Application.Common.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Application.Services.Email
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<EmailService> _logger;
        private readonly string _frontendUrl;

        public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
        {
            _configuration = configuration;
            _logger = logger;
            _frontendUrl = _configuration["FrontendUrl"] ?? "http://localhost:5173";
        }

        public async Task SendCVAnalysisReadyEmailAsync(
            string toEmail, 
            string candidateName, 
            string jobTitle, 
            string matchScore, 
            int rating, 
            string analysisLink)
        {
            try
            {
                var subject = $"Your CV Analysis is Ready - {jobTitle}";
                var body = GenerateEmailBody(candidateName, jobTitle, matchScore, rating, analysisLink);

                // Log the email instead of sending for now (configure SMTP in production)
                _logger.LogInformation(
                    "CV Analysis Email Ready:\nTo: {Email}\nSubject: {Subject}\nMatch: {Match}\nRating: {Rating}\nLink: {Link}",
                    toEmail, subject, matchScore, rating, analysisLink);

                // TODO: Configure SMTP settings in appsettings.json and uncomment below
                /*
                var smtpServer = _configuration["Email:SmtpServer"];
                var smtpPort = int.Parse(_configuration["Email:SmtpPort"] ?? "587");
                var smtpUsername = _configuration["Email:Username"];
                var smtpPassword = _configuration["Email:Password"];
                var fromEmail = _configuration["Email:FromAddress"] ?? "noreply@hyrme.com";

                using var client = new SmtpClient(smtpServer, smtpPort)
                {
                    EnableSsl = true,
                    Credentials = new NetworkCredential(smtpUsername, smtpPassword)
                };

                var message = new MailMessage(fromEmail, toEmail, subject, body)
                {
                    IsBodyHtml = true
                };

                await client.SendMailAsync(message);
                _logger.LogInformation("CV Analysis email sent successfully to {Email}", toEmail);
                */

                await Task.CompletedTask; // Placeholder for async operation
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send CV analysis email to {Email}", toEmail);
                // Don't throw - email failure shouldn't break the flow
            }
        }

        private string GenerateEmailBody(string candidateName, string jobTitle, string matchScore, int rating, string analysisLink)
        {
            var matchValue = double.Parse(matchScore.TrimEnd('%'));
            var matchStatus = matchValue >= 90 ? "Excellent Match" :
                            matchValue >= 75 ? "Good Match" :
                            matchValue >= 60 ? "Fair Match" : "Below Average";

            var matchColor = matchValue >= 90 ? "#10b981" :  // green
                           matchValue >= 75 ? "#3b82f6" :  // blue
                           matchValue >= 60 ? "#f59e0b" : "#ef4444";  // yellow/red

            return $@"
<!DOCTYPE html>
<html>
<head>
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
        .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
        .content {{ background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }}
        .match-card {{ background: white; border-left: 4px solid {matchColor}; padding: 20px; margin: 20px 0; border-radius: 5px; }}
        .match-score {{ font-size: 48px; font-weight: bold; color: {matchColor}; margin: 10px 0; }}
        .rating {{ font-size: 36px; font-weight: bold; color: #667eea; margin: 10px 0; }}
        .btn {{ display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }}
        .footer {{ text-align: center; color: #6b7280; font-size: 12px; margin-top: 30px; }}
    </style>
</head>
<body>
    <div class='container'>
        <div class='header'>
            <h1>🎯 Your CV Analysis is Ready!</h1>
        </div>
        <div class='content'>
            <p>Hi <strong>{candidateName}</strong>,</p>
            
            <p>Great news! We've completed the AI analysis of your CV for the <strong>{jobTitle}</strong> position.</p>
            
            <div class='match-card'>
                <h2>Your Results:</h2>
                <div class='match-score'>{matchScore}</div>
                <p style='color: {matchColor}; font-size: 18px; font-weight: bold;'>{matchStatus}</p>
                <div class='rating'>Rating: {rating}/100</div>
            </div>

            <p><strong>What's Next?</strong></p>
            <ul>
                <li>View your detailed analysis including strengths and areas to improve</li>
                <li>See how your experience aligns with the job requirements</li>
                <li>Get personalized recommendations to improve your profile</li>
            </ul>

            <center>
                <a href='{analysisLink}' class='btn'>View Full Analysis →</a>
            </center>

            <p style='margin-top: 30px; font-size: 14px; color: #6b7280;'>
                This analysis was generated by our AI system. Login to your account to see the complete breakdown of your strengths, weaknesses, and match details.
            </p>
        </div>
        <div class='footer'>
            <p>© 2025 HyrMe - AI-Powered Recruitment Platform</p>
            <p>You received this email because you applied for a position through HyrMe.</p>
        </div>
    </div>
</body>
</html>
";
        }

        public async Task SendInvitationEmailAsync(
            string toEmail,
            string userName,
            string companyName,
            string role,
            string invitationLink)
        {
            try
            {
                var subject = $"You've been invited to join {companyName}";
                var body = GenerateInvitationEmailBody(userName, companyName, role, invitationLink);

                // Log the email instead of sending for now (configure SMTP in production)
                _logger.LogInformation(
                    "Invitation Email Ready:\nTo: {Email}\nSubject: {Subject}\nCompany: {Company}\nRole: {Role}\nLink: {Link}",
                    toEmail, subject, companyName, role, invitationLink);

                // Send email using MailSettings configuration
                var smtpHost = _configuration["MailSettings:Host"];
                var smtpPort = int.Parse(_configuration["MailSettings:Port"] ?? "25");
                var fromEmail = _configuration["MailSettings:Mail"] ?? "noreply@hr.hexl.global";
                var displayName = _configuration["MailSettings:DisplayName"] ?? "HR AI";

                using var client = new SmtpClient(smtpHost, smtpPort)
                {
                    EnableSsl = false,
                    // No credentials needed for local SMTP without authentication
                };

                var senderAddress = new MailAddress(fromEmail, displayName);
                var toAddress = new MailAddress(toEmail);
                var message = new MailMessage(senderAddress, toAddress)
                {
                    Subject = subject,
                    Body = body,
                    IsBodyHtml = true
                };

                await client.SendMailAsync(message);
                _logger.LogInformation("Invitation email sent successfully to {Email}", toEmail);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send invitation email to {Email}", toEmail);
                // Don't throw - email failure shouldn't break the flow
            }
        }

        private string GenerateInvitationEmailBody(string userName, string companyName, string role, string invitationLink)
        {
            return $@"
<!DOCTYPE html>
<html>
<head>
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
        .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
        .content {{ background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }}
        .invite-card {{ background: white; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 5px; }}
        .role {{ font-size: 24px; font-weight: bold; color: #667eea; margin: 10px 0; }}
        .btn {{ display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }}
        .footer {{ text-align: center; color: #6b7280; font-size: 12px; margin-top: 30px; }}
    </style>
</head>
<body>
    <div class='container'>
        <div class='header'>
            <h1>🎉 Welcome to {companyName}!</h1>
        </div>
        <div class='content'>
            <p>Hi <strong>{userName}</strong>,</p>
            
            <p>Great news! You have been invited to join <strong>{companyName}</strong> as a <strong>{role}</strong>.</p>
            
            <div class='invite-card'>
                <h2>Your Invitation Details:</h2>
                <p><strong>Company:</strong> {companyName}</p>
                <div class='role'>{role}</div>
            </div>

            <p><strong>What's Next?</strong></p>
            <ul>
                <li>Click the button below to set your password</li>
                <li>Complete your profile setup</li>
                <li>Start collaborating with your team</li>
            </ul>

            <center>
                <a href='{invitationLink}' class='btn'>Set Your Password →</a>
            </center>

            <p style='margin-top: 30px; font-size: 14px; color: #6b7280;'>
                This invitation link is valid for 15 minutes. If you did not expect this invitation, please ignore this email.
            </p>
        </div>
        <div class='footer'>
            <p>© 2025 HyrMe - AI-Powered Recruitment Platform</p>
            <p>You received this email because you were invited to join {companyName} on HyrMe.</p>
        </div>
    </div>
</body>
</html>
";
        }
    }
}
