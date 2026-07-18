using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace RingStore.DTO
{
    public class ItemCreateDto
    {
        [Required]
        [MaxLength(200, ErrorMessage = "Item name cannot exceed 200 characters")]
        public string Name { get; set; } = string.Empty;

        [Required]
        [MaxLength(1000, ErrorMessage = "Description cannot exceed 1000 characters")]
        public string Description { get; set; } = string.Empty;

        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Price must be greater than zero")]
        public decimal Price { get; set; }

        [Required]
        public int CategoryId { get; set; }

        // Needs to hold 5 image files
        [Required(ErrorMessage = "Please upload 5 images")]
        public List<IFormFile> Images { get; set; } = new();
    }

    public class ItemUpdateDto
    {
        [Required]
        [MaxLength(200, ErrorMessage = "Item name cannot exceed 200 characters")]
        public string Name { get; set; } = string.Empty;

        [Required]
        [MaxLength(1000, ErrorMessage = "Description cannot exceed 1000 characters")]
        public string Description { get; set; } = string.Empty;

        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Price must be greater than zero")]
        public decimal Price { get; set; }

        [Required]
        public int CategoryId { get; set; }

        // Optional new image uploads. If provided, replaces existing images.
        public List<IFormFile>? Images { get; set; }
    }

    public class ItemResponseDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public List<string> ImageUrls { get; set; } = new();
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
    }
}
