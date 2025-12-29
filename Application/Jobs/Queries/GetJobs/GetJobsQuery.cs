using Application.Utilities.Extensions;
using Application.Utilities.Filter;
using Application.Utilities.Models;
using Application.Utilities.Sort;
using Domain.Models;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace Application.Jobs.Queries.GetJobs
{
    public record GetJobsQuery : BasePaginatedQuery, IRequest<BaseQueryResult<BasePaginatedList<JobListVM>>>
    {
    }

    public record JobListVM
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        public double StartExperienceRange { get; set; }
        public double EndExperienceRange { get; set; }
        public string ExperienceRange => EndExperienceRange >= 100 
            ? $"{StartExperienceRange}+" 
            : $"{StartExperienceRange}-{EndExperienceRange}";
        public string? Email { get; set; }
        public string? Director { get; set; }
        public string? Department { get; set; }
        public string? AdditionalInfo { get; set; }
        public decimal? Price { get; set; }
        public JobStatus Status { get; set; }
        public DateTime? StatusChangedDate { get; set; }
        public DateTime? CreatedDate { get; set; }

        // Structured Job Description
        public string? AboutThisJob { get; set; }
        public List<string>? Responsibilities { get; set; }
        public List<string>? Qualifications { get; set; }
    }

    // Internal DTO for database query
    internal record JobListDbDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        public double StartExperienceRange { get; set; }
        public double EndExperienceRange { get; set; }
        public string? Email { get; set; }
        public string? Director { get; set; }
        public string? Department { get; set; }
        public string? AdditionalInfo { get; set; }
        public decimal? Price { get; set; }
        public JobStatus Status { get; set; }
        public DateTime? StatusChangedDate { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string? AboutThisJob { get; set; }
        public string? ResponsibilitiesJson { get; set; }
        public string? QualificationsJson { get; set; }
    }

    public class GetJobsQueryHandler : IRequestHandler<GetJobsQuery, BaseQueryResult<BasePaginatedList<JobListVM>>>
    {
        private readonly ApplicationDbContext _context;

        public GetJobsQueryHandler(ApplicationDbContext context)
        {
            this._context = context;
        }

        public async Task<BaseQueryResult<BasePaginatedList<JobListVM>>> Handle(GetJobsQuery request, CancellationToken cancellationToken)
        {
            try
            {
                // First get the paginated data from DB
                var dbJobs = await _context.Job
                    .Search(request.SearchTerm)
                    .Select(j => new JobListDbDto
                    {
                        AdditionalInfo = j.AdditionalInfo,
                        Department = j.Department,
                        Director = j.Director,
                        Email = j.Email,
                        EndExperienceRange = j.EndExperienceRange,
                        Id = j.Id,
                        Price = j.Price,
                        StartExperienceRange = j.StartExperienceRange,
                        Title = j.Title,
                        Status = j.Status,
                        StatusChangedDate = j.StatusChangedDate,
                        CreatedDate = j.CreatedDate,
                        AboutThisJob = j.AboutThisJob,
                        ResponsibilitiesJson = j.Responsibilities,
                        QualificationsJson = j.Qualifications
                    })
                    .Filter(request.Filters)
                    .Sort(request.Sorts)
                    .ToPaginatedListAsync(request.PageNumber, request.PageSize);

                // Map to JobListVM with JSON deserialization
                var mappedItems = dbJobs.Items.Select(dbJob => new JobListVM
                {
                    Id = dbJob.Id,
                    Title = dbJob.Title,
                    StartExperienceRange = dbJob.StartExperienceRange,
                    EndExperienceRange = dbJob.EndExperienceRange,
                    Email = dbJob.Email,
                    Director = dbJob.Director,
                    Department = dbJob.Department,
                    AdditionalInfo = dbJob.AdditionalInfo,
                    Price = dbJob.Price,
                    Status = dbJob.Status,
                    StatusChangedDate = dbJob.StatusChangedDate,
                    CreatedDate = dbJob.CreatedDate,
                    AboutThisJob = dbJob.AboutThisJob,
                    Responsibilities = TryDeserializeJsonArray(dbJob.ResponsibilitiesJson),
                    Qualifications = TryDeserializeJsonArray(dbJob.QualificationsJson)
                }).ToList();

                var jobs = new BasePaginatedList<JobListVM>(
                    mappedItems, 
                    dbJobs.TotalCount, 
                    dbJobs.PageNumber, 
                    request.PageSize);
              
                return new BaseQueryResult<BasePaginatedList<JobListVM>>
                {
                    IsSuccess = true,
                    Data = jobs,
                };
            }
            catch (Exception ex)
            {
                return new BaseQueryResult<BasePaginatedList<JobListVM>>
                {
                    IsSuccess = false,
                    ErrorCode = Domain.Common.ErrorCode.Error,
                    Errors = { ex.Message }
                };
            }
        }

        // Helper method to safely deserialize JSON arrays, handling non-JSON text
        private static List<string>? TryDeserializeJsonArray(string? json)
        {
            if (string.IsNullOrEmpty(json))
                return null;

            // Check if it looks like a JSON array
            var trimmed = json.Trim();
            if (!trimmed.StartsWith("["))
            {
                // Not JSON - return as single item list if it has content
                return new List<string> { json };
            }

            try
            {
                return JsonSerializer.Deserialize<List<string>>(json);
            }
            catch
            {
                // If deserialization fails, return as single item
                return new List<string> { json };
            }
        }
    }
}
