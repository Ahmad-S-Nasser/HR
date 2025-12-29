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
                using var scope = _serviceProvider.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                var mediator = scope.ServiceProvider.GetRequiredService<IMediator>();
                var pending = await db.RankProcesses
                    .Where(rp => rp.Status != "completed" && rp.Status != "failed")
                    .ToListAsync(stoppingToken);

                //foreach (var process in pending)
                //{
                //    var result = await mediator.Send(new GetRankStatusQuery(process.JobId), stoppingToken);

                //    if (result.Result?.Status == "completed")
                //        await mediator.Send(new DownloadRankResultCommand { JobId = process.JobId }, stoppingToken);
                //    if(result.Result?.Status == "failed")
                //    {
                //        process.Status = "failed";
                //        process.CompletedAt = DateTime.UtcNow;
                //        db.RankProcesses.Update(process);
                //        await db.SaveChangesAsync(stoppingToken);
                //    }
                //    if(result.Result?.Status.ToLower() == "noData".ToLower())
                //    {
                //        process.Status = "noData";
                //        process.CompletedAt = DateTime.UtcNow;
                //        db.RankProcesses.Update(process);
                //        await db.SaveChangesAsync(stoppingToken);
                //    }
                //}

                await Task.Delay(TimeSpan.FromMinutes(3), stoppingToken);
            }
        }
    }

}
