using Microsoft.AspNetCore.SignalR;
using System.Threading.Tasks;

namespace API.Hubs
{
    public class InterviewAnalyticsHub : Hub
    {
        public async Task JoinInterview(string interviewId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"Interview_{interviewId}");
        }

        public async Task LeaveInterview(string interviewId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"Interview_{interviewId}");
        }
    }
}
