using Domain.Common;
using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class DataExportService : IDataExportService
    {
        public DataExportService()
        {
            // QuestPDF License setup
            QuestPDF.Settings.License = LicenseType.Community;
        }

        public async Task<byte[]> GeneratePdfAsync(UserDataExportDto data)
        {
            return await Task.Run(() =>
            {
                var document = QuestPDF.Fluent.Document.Create(container =>
                {
                    container.Page(page =>
                    {
                        page.Size(PageSizes.A4);
                        page.Margin(1, Unit.Centimetre);
                        page.PageColor(Colors.White);
                        page.DefaultTextStyle(x => x.FontSize(11).FontFamily(QuestPDF.Helpers.Fonts.Verdana));

                        page.Header().Row(row =>
                        {
                            row.RelativeItem().Column(col =>
                            {
                                col.Item().Text($"{data.FirstName} {data.LastName}").FontSize(24).ExtraBold().FontColor("#4F46E5");
                                col.Item().Text($"{data.Title}").FontSize(14).Italic();
                            });

                            row.RelativeItem().AlignRight().Column(col =>
                            {
                                col.Item().Text(data.Email);
                                col.Item().Text(data.Phone);
                                col.Item().Text(data.Location);
                            });
                        });

                        page.Content().PaddingVertical(10).Column(column =>
                        {
                            column.Spacing(15);

                            // Summary
                            if (!string.IsNullOrEmpty(data.ProfessionalSummary))
                            {
                                column.Item().Column(c => {
                                    c.Item().Text("Professional Summary").FontSize(16).SemiBold().Underline();
                                    c.Item().PaddingTop(5).Text(data.ProfessionalSummary);
                                });
                            }

                            // Experience
                            if (data.WorkExperience.Any())
                            {
                                column.Item().Column(c => {
                                    c.Item().Text("Work Experience").FontSize(16).SemiBold().Underline();
                                    foreach (var exp in data.WorkExperience)
                                    {
                                        c.Item().PaddingTop(10).Column(ec => {
                                            ec.Item().Row(r => {
                                                r.RelativeItem().Text($"{exp.Position} at {exp.Company}").Bold();
                                                r.RelativeItem().AlignRight().Text($"{exp.StartDate} - {exp.EndDate}");
                                            });
                                            ec.Item().Text(exp.Location).Italic().FontSize(10);
                                            ec.Item().PaddingTop(2).Text(exp.Description);
                                        });
                                    }
                                });
                            }

                            // Education
                            if (data.Education.Any())
                            {
                                column.Item().Column(c => {
                                    c.Item().Text("Education").FontSize(16).SemiBold().Underline();
                                    foreach (var edu in data.Education)
                                    {
                                        c.Item().PaddingTop(10).Column(edc => {
                                            edc.Item().Row(r => {
                                                r.RelativeItem().Text($"{edu.Degree}").Bold();
                                                r.RelativeItem().AlignRight().Text($"{edu.StartDate} - {edu.EndDate}");
                                            });
                                            edc.Item().Text(edu.Institution).Italic();
                                            edc.Item().Text(edu.Location).FontSize(10);
                                        });
                                    }
                                });
                            }

                            // Skills
                            if (data.Skills.Any())
                            {
                                column.Item().Column(c => {
                                    c.Item().Text("Skills").FontSize(16).SemiBold().Underline();
                                    c.Item().PaddingTop(5).Text(string.Join(", ", data.Skills.Select(s => s.Name)));
                                });
                            }

                            // Certificates
                            if (data.Certificates.Any())
                            {
                                column.Item().Column(c => {
                                    c.Item().Text("Certificates").FontSize(16).SemiBold().Underline();
                                    foreach (var cert in data.Certificates)
                                    {
                                        c.Item().PaddingTop(5).Row(r => {
                                            r.RelativeItem().Text($"{cert.Name} by {cert.Issuer}").Bold();
                                            r.RelativeItem().AlignRight().Text(cert.Date);
                                        });
                                    }
                                });
                            }
                        });

                        page.Footer().AlignCenter().Text(x =>
                        {
                            x.Span("Page ");
                            x.CurrentPageNumber();
                        });
                    });
                });

                return document.GeneratePdf();
            });
        }

        public async Task<byte[]> GenerateDocsAsync(UserDataExportDto data)
        {
            return await Task.Run(() =>
            {
                using (var memStream = new MemoryStream())
                {
                    using (var wordDocument = WordprocessingDocument.Create(memStream, WordprocessingDocumentType.Document))
                    {
                        var mainPart = wordDocument.AddMainDocumentPart();
                        mainPart.Document = new DocumentFormat.OpenXml.Wordprocessing.Document();
                        var body = mainPart.Document.AppendChild(new Body());

                        // Header / Name
                        AddHeading(body, $"{data.FirstName} {data.LastName}", 1);
                        AddParagraph(body, $"{data.Title}", true);
                        AddParagraph(body, $"{data.Email} | {data.Phone} | {data.Location}");

                        // Summary
                        if (!string.IsNullOrEmpty(data.ProfessionalSummary))
                        {
                            AddHeading(body, "Professional Summary", 2);
                            AddParagraph(body, data.ProfessionalSummary);
                        }

                        // Experience
                        if (data.WorkExperience.Any())
                        {
                            AddHeading(body, "Work Experience", 2);
                            foreach (var exp in data.WorkExperience)
                            {
                                AddParagraph(body, $"{exp.Position} at {exp.Company} ({exp.StartDate} - {exp.EndDate})", true);
                                AddParagraph(body, exp.Description);
                                AddParagraph(body, "");
                            }
                        }

                        // Education
                        if (data.Education.Any())
                        {
                            AddHeading(body, "Education", 2);
                            foreach (var edu in data.Education)
                            {
                                AddParagraph(body, $"{edu.Degree}, {edu.Institution} ({edu.StartDate} - {edu.EndDate})", true);
                                AddParagraph(body, edu.Location);
                                AddParagraph(body, "");
                            }
                        }

                        // Skills
                        if (data.Skills.Any())
                        {
                            AddHeading(body, "Skills", 2);
                            AddParagraph(body, string.Join(", ", data.Skills.Select(s => s.Name)));
                        }

                        // Certificates
                        if (data.Certificates.Any())
                        {
                            AddHeading(body, "Certificates", 2);
                            foreach (var cert in data.Certificates)
                            {
                                AddParagraph(body, $"{cert.Name} - {cert.Issuer} ({cert.Date})", true);
                            }
                        }

                        mainPart.Document.Save();
                    }
                    return memStream.ToArray();
                }
            });
        }

        private void AddHeading(Body body, string text, int level)
        {
            var p = body.AppendChild(new Paragraph());
            var pPr = p.AppendChild(new ParagraphProperties());
            pPr.AppendChild(new ParagraphStyleId() { Val = $"Heading{level}" });
            var run = p.AppendChild(new Run());
            run.AppendChild(new Text(text));
        }

        private void AddParagraph(Body body, string text, bool bold = false)
        {
            var p = body.AppendChild(new Paragraph());
            var run = p.AppendChild(new Run());
            if (bold)
            {
                run.AppendChild(new RunProperties(new Bold()));
            }
            run.AppendChild(new Text(text));
        }
    }
}
