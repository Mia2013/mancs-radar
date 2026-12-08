using mancs_radar_server.DTOs;
using mancs_radar_server.Models;

namespace mancs_radar_server.Services
{
    public interface IDogService
    {
        Task<ServiceResult> GetAllAsync(double? north, double? south, double? east, double? west, ReportType? reportType, ReportStatus? status, int? breedId, List<DogSize>? sizes, List<string>? colors, List<DogSex>? sexes, int? days, string? name, string? chipNumber);
        Task<ServiceResult> CreateAsync(CreateDogDto dto, int? userId);
    }
}
