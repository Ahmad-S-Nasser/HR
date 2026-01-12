using MediatR;
using Microsoft.EntityFrameworkCore;
using Domain.Models;
using Infrastructure;
using Application.Utilities.Models;

namespace Application.Configurations.Queries.GetSystemSettings
{
    public record GetSystemSettingsQuery : IRequest<BaseQueryResult<SystemSetting>> { }

    public class GetSystemSettingsHandler : IRequestHandler<GetSystemSettingsQuery, BaseQueryResult<SystemSetting>>
    {
        private readonly ApplicationDbContext _context;

        public GetSystemSettingsHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<BaseQueryResult<SystemSetting>> Handle(GetSystemSettingsQuery request, CancellationToken cancellationToken)
        {
            var settings = await _context.SystemSettings.FirstOrDefaultAsync(cancellationToken);

            if (settings == null)
            {
                // Return default settings if none exist
                settings = new SystemSetting();
            }

            return new BaseQueryResult<SystemSetting>
            {
                IsSuccess = true,
                Data = settings
            };
        }
    }
}
