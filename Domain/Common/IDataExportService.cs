using System.Threading.Tasks;

namespace Domain.Common
{
    public interface IDataExportService
    {
        Task<byte[]> GeneratePdfAsync(UserDataExportDto data);
        Task<byte[]> GenerateDocsAsync(UserDataExportDto data);
    }
}
