using System.ComponentModel.DataAnnotations;

namespace RingStore.DTO
{
    public class AddToCartDto
    {
        [Required]
        public int ItemId { get; set; }

        [Required]
        [Range(1, int.MaxValue, ErrorMessage = "Quantity must be at least 1")]
        public int Quantity { get; set; } = 1;
    }

    public class UpdateCartItemDto
    {
        [Required]
        [Range(1, int.MaxValue, ErrorMessage = "Quantity must be at least 1")]
        public int Quantity { get; set; }
    }

    public class CartItemResponseDto
    {
        public int CartItemId { get; set; }
        public int ItemId { get; set; }
        public string ItemName { get; set; } = string.Empty;
        public string ItemDescription { get; set; } = string.Empty;
        public decimal ItemPrice { get; set; }
        public List<string> ImageUrls { get; set; } = new();
        public int Quantity { get; set; }
        public decimal TotalPrice => ItemPrice * Quantity;
    }

    public class CartResponseDto
    {
        public List<CartItemResponseDto> Items { get; set; } = new();
        public decimal TotalCartPrice => Items.Sum(item => item.TotalPrice);
    }
}
