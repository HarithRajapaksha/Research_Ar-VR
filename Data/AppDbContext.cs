using Microsoft.EntityFrameworkCore;
using RingStore.Model;
using System.Text.Json;

namespace RingStore.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; } = null!;
        public DbSet<Category> Categories { get; set; } = null!;
        public DbSet<Item> Items { get; set; } = null!;
        public DbSet<CartItem> CartItems { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User configuration
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Username)
                .IsUnique();

            // Item configuration: convert List<string> to JSON string for SQLite storage
            modelBuilder.Entity<Item>()
                .Property(i => i.ImageUrls)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, JsonSerializerOptions.Default),
                    v => JsonSerializer.Deserialize<List<string>>(v, JsonSerializerOptions.Default) ?? new List<string>()
                );

            // Seed initial admin user: admin / AdminPassword123!
            var adminUser = new User
            {
                Id = 1,
                Username = "admin",
                PasswordHash = "$2a$11$eK7VZGV72JnwQ7B8bUQ9ouwBburuyFOiitulsDugh7XmqgezpBTGa", // Hash of "AdminPassword123!"
                Role = UserRole.Admin,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            };

            modelBuilder.Entity<User>().HasData(adminUser);
        }
    }
}
