using System.ComponentModel.DataAnnotations;

namespace RingStore.Model
{
    public enum UserRole
    {
        Admin,
        User
    }

    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Username { get; set; } = string.Empty;

        // Nullable because Google-registered users won't have a local password
        public string? PasswordHash { get; set; }

        [Required]
        public UserRole Role { get; set; } = UserRole.User;

        [MaxLength(150)]
        public string? Email { get; set; }

        [MaxLength(100)]
        public string? GoogleId { get; set; }

        public DateTime CreatedAt { get; set; } = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc);
    }
}
