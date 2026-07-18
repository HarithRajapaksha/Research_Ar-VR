using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace RingStore.Model
{
    public class Category
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;

        [Required]
        public string ImageUrl { get; set; } = string.Empty;

        [JsonIgnore]
        public List<Item> Items { get; set; } = new();
    }
}
