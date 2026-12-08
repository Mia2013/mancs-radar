using mancs_radar_server.Data;
using mancs_radar_server.DTOs;
using mancs_radar_server.Mappings;
using mancs_radar_server.Models;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;

namespace mancs_radar_server.Services
{
    public class DogService : IDogService
    {
        private readonly MancsRadarDbContext _context;

        public DogService(MancsRadarDbContext context)
        {
            _context = context;
        }

        public async Task<ServiceResult> GetAllAsync(double? north, double? south, double? east, double? west, ReportType? reportType, ReportStatus? status, int? breedId, List<DogSize>? sizes, List<string>? colors, List<DogSex>? sexes, int? days, string? name, string? chipNumber)
        {
            try
            {
                var query = _context.Dogs
                    .Include(d => d.Breed)
                    .AsQueryable();

                if (reportType.HasValue)
                    query = query.Where(d => d.ReportType == reportType.Value);

                if (status.HasValue)
                    query = query.Where(d => d.Status == status.Value);

                if (breedId.HasValue)
                    query = query.Where(d => d.BreedId == breedId.Value);

                if (sizes != null && sizes.Count > 0)
                    query = query.Where(d => sizes.Contains(d.Size));

                if (colors != null && colors.Count > 0)
                    query = query.Where(d => d.Color.Any(c => colors.Contains(c)));

                if (sexes != null && sexes.Count > 0)
                    query = query.Where(d => sexes.Contains(d.Sex));

                if (days.HasValue)
                {
                    var from = DateTime.UtcNow.Date.AddDays(-days.Value);
                    query = query.Where(d => d.LastSeenAt >= from);
                }

                if (!string.IsNullOrWhiteSpace(name))
                    query = query.Where(d => d.Name != null && d.Name.Contains(name));

                if (!string.IsNullOrWhiteSpace(chipNumber))
                    query = query.Where(d => d.ChipNumber != null && d.ChipNumber.Contains(chipNumber));

                if (north.HasValue && south.HasValue && east.HasValue && west.HasValue)
                {
                    query = query.Where(d => d.LastSeenLocation != null
                        && d.LastSeenLocation.Y >= south.Value && d.LastSeenLocation.Y <= north.Value
                        && d.LastSeenLocation.X >= west.Value && d.LastSeenLocation.X <= east.Value);
                }

                var dogs = await query
                    .OrderByDescending(d => d.CreatedAt)
                    .ToListAsync();

                var dtos = dogs.Select(d => d.ToDto()).ToList();

                return ServiceResult.Ok("Kutyák sikeresen lekérdezve!", dtos);
            }
            catch (Exception ex)
            {
                return ServiceResult.Fail(500, $"Hiba a kutyák lekérdezésekor: {ex.Message}");
            }
        }

        public async Task<ServiceResult> CreateAsync(CreateDogDto dto, int? userId)
        {
            try
            {
                var dog = dto.ToEntity();
                dog.Status = ReportStatus.Active;
                dog.CreatedAt = DateTime.UtcNow;

                if (userId.HasValue)
                {
                    dog.ReporterUserId = userId.Value;
                }
                else
                {
                    dog.EditPinCode = GeneratePinCode();
                }

                if (dto.AddressId.HasValue)
                {
                    var address = await _context.Addresses.FindAsync(dto.AddressId.Value);
                    if (address == null)
                    {
                        return ServiceResult.Fail(404, "A megadott cím nem található!");
                    }

                    dog.LastSeenAddressId = address.Id;
                    dog.LastSeenLocation = address.Location;
                    dog.City = address.City;
                    dog.District = address.District;
                }
                else if (dto.Latitude.HasValue && dto.Longitude.HasValue)
                {
                    dog.LastSeenLocation = GeoHelper.CreatePoint(dto.Latitude.Value, dto.Longitude.Value);
                    dog.City = dto.City;
                    dog.District = dto.District;

                    if (!string.IsNullOrWhiteSpace(dto.City) && !string.IsNullOrWhiteSpace(dto.Street))
                    {
                        var street = dto.Street.Trim();
                        var lastSpace = street.LastIndexOf(' ');
                        dog.LastSeenAddress = new Address
                        {
                            PostalCode = dto.PostalCode ?? string.Empty,
                            City = dto.City,
                            District = dto.District,
                            StreetName = lastSpace > 0 ? street[..lastSpace] : street,
                            StreetType = lastSpace > 0 ? street[(lastSpace + 1)..] : string.Empty,
                            HouseNumber = dto.HouseNumber ?? string.Empty,
                            Location = dog.LastSeenLocation,
                            Label = $"{dto.PostalCode} {dto.City}, {dto.Street} {dto.HouseNumber}".Trim()
                        };
                    }
                }
                else
                {
                    return ServiceResult.Fail(400, "Szükséges a cím vagy a koordináták megadása!");
                }

                _context.Dogs.Add(dog);
                await _context.SaveChangesAsync();

                var response = dog.ToDto(includePin: !userId.HasValue);
                return ServiceResult.Ok("Kutya sikeresen rögzítve!", response);
            }
            catch (Exception ex)
            {
                return ServiceResult.Fail(500, $"Hiba a kutya rögzítésekor: {ex.Message}");
            }
        }

        private static string GeneratePinCode()
        {
            return RandomNumberGenerator.GetInt32(0, 1_000_000).ToString("D6");
        }
    }
}
