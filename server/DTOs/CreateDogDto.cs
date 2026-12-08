using mancs_radar_server.Models;
using System.ComponentModel.DataAnnotations;

namespace mancs_radar_server.DTOs
{
    public class CreateDogDto
    {
        [MaxLength(100, ErrorMessage = "A név legfeljebb 100 karakter lehet!")]
        public string? Name { get; set; }
        public BreedType BreedType { get; set; } = BreedType.Unknown;
        public int? BreedId { get; set; }
        public DogSex Sex { get; set; } = DogSex.Unknown;

        [Required(ErrorMessage = "A méret megadása kötelező!")]
        public DogSize? Size { get; set; }
        public ICollection<string> Color { get; set; } = [];
        public string? Description { get; set; }

        [MaxLength(15, ErrorMessage = "A chipszám legfeljebb 15 karakter lehet!")]
        public string? ChipNumber { get; set; }

        [Required(ErrorMessage = "A bejelentés típusa kötelező!")]
        public ReportType? ReportType { get; set; }

        [Range(-90, 90, ErrorMessage = "Érvénytelen szélességi fok!")]
        public double? Latitude { get; set; }

        [Range(-180, 180, ErrorMessage = "Érvénytelen hosszúsági fok!")]
        public double? Longitude { get; set; }
        public int? AddressId { get; set; }

        [MaxLength(100, ErrorMessage = "A város neve legfeljebb 100 karakter lehet!")]
        public string? City { get; set; }

        [MaxLength(100, ErrorMessage = "A kerület neve legfeljebb 100 karakter lehet!")]
        public string? District { get; set; }
        public string? PostalCode { get; set; }
        public string? Street { get; set; }
        public string? HouseNumber { get; set; }

        public DateTime LastSeenAt { get; set; }

        [MaxLength(200, ErrorMessage = "Az elérhetőség legfeljebb 200 karakter lehet!")]
        public string? ContactInfo { get; set; }
    }
}
