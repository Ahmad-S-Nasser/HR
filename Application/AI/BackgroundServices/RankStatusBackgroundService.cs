using Application.AI.Commands.DownloadRankResult;
using Application.AI.Queries.GetRankStatus;
using Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.AI.BackgroundServices
{
    public class RankStatusBackgroundService : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;

        public RankStatusBackgroundService(IServiceProvider serviceProvider)
        {
            _serviceProvider = serviceProvider;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            Console.WriteLine("................................................................................BackGround Service Started");
            while (!stoppingToken.IsCancellationRequested)
            {
                try 
                {
                    using var scope = _serviceProvider.CreateScope();
                    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                    var mediator = scope.ServiceProvider.GetRequiredService<IMediator>();
                    var pending = await db.RankProcesses
                        .Where(rp => rp.Status != "completed" && rp.Status != "failed")
                        .ToListAsync(stoppingToken);

                    // Logic currently commented out in source
                }
                catch (Exception ex)
                {
                    // Fail silently or log to console/logger if available
                    Console.WriteLine($"Error in RankStatusBackgroundService: {ex.Message}");
                }

                await Task.Delay(TimeSpan.FromMinutes(3), stoppingToken);
            }
        }
    }

}
