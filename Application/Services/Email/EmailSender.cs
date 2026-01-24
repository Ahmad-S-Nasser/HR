using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;
using Application.Utilities.Contractors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Mail;
using System.Text;
using System.Threading.Tasks;

namespace Application.Services.Email
{
    public sealed class EmailSender : INotificationSender
    {
        private readonly IConfiguration _configuration;

        public EmailSender(IConfiguration configuration) {
            _configuration = configuration;
        }
        public async Task SendAsync(string To, string Title, string Body, Dictionary<string, string> Data = null)
        {
            SmtpClient smtpClient = new SmtpClient
            {
                Port = int.Parse(_configuration["MailSettings:Port"]),
                Host = _configuration["MailSettings:Host"],
                EnableSsl = false,
                //UseDefaultCredentials = false,
                //Credentials = new NetworkCredential(_configuration["MailSettings:Mail"], _configuration["MailSettings:Password"])
            };

            string senderEmail = _configuration["MailSettings:Mail"];
            string senderDisplayName = _configuration["MailSettings:DisplayName"];

            MailAddress senderAddress = new MailAddress(senderEmail, senderDisplayName);
            MailAddress toAddress = new MailAddress(To);
            MailMessage mailMessage = new MailMessage(senderAddress, toAddress)
            {
                Subject = Title,
                Body = Body,
                IsBodyHtml = true
            };

            try
            {
                await smtpClient.SendMailAsync(mailMessage);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
            }
        }
        public async Task SendEmailWithAttachmentAsync(string to, string title, string bodyHtml, string attachmentPath, string plainTextBody)
        {
            SmtpClient smtpClient = new SmtpClient
            {
                Port = int.Parse(_configuration["MailSettings:Port"]),
                Host = _configuration["MailSettings:Host"],
                EnableSsl = true,
                Credentials = new NetworkCredential(
                    _configuration["MailSettings:Mail"],
                    _configuration["MailSettings:Password"])
            };

            string senderEmail = _configuration["MailSettings:Mail"];
            string senderDisplayName = _configuration["MailSettings:DisplayName"];

            using (MailMessage mailMessage = new MailMessage(
                new MailAddress(senderEmail, senderDisplayName),
                new MailAddress(to)))
            {
                mailMessage.Subject = title;
                mailMessage.Body = bodyHtml;
                mailMessage.IsBodyHtml = true;
                mailMessage.AlternateViews.Add(AlternateView.CreateAlternateViewFromString(plainTextBody, null, "text/plain"));
                mailMessage.AlternateViews.Add(AlternateView.CreateAlternateViewFromString(bodyHtml, null, "text/html"));
                mailMessage.Headers.Add("X-Priority", "1"); // High priority
                mailMessage.ReplyToList.Add(new MailAddress("amirghanem34@gmail.com"));


                if (!string.IsNullOrEmpty(attachmentPath) && System.IO.File.Exists(attachmentPath))
                {
                    mailMessage.Attachments.Add(new Attachment(attachmentPath));
                }

                try
                {
                    await smtpClient.SendMailAsync(mailMessage);
                }
                catch (Exception ex)
                {
                    Console.WriteLine(ex.Message);
                }
            }
        }

    }
}