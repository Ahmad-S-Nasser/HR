using System.Collections.Generic;

namespace Application.Utilities.Models
{
    public record BaseQueryResult<T> : BaseCommandResult
    {
        public T Data { get; set; }
    }
}
